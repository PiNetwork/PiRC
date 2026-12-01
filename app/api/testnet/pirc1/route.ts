import { NextRequest, NextResponse } from 'next/server';
import {
  Asset,
  BASE_FEE,
  Horizon,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
  rpc,
} from '@stellar/stellar-sdk';

const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org';
const SOROBAN_TESTNET_RPC_URL = 'https://soroban-testnet.stellar.org';
const FRIENDBOT_URL = 'https://friendbot.stellar.org';

interface TestnetWalletSession {
  userSecret: string;
  issuerSecret: string;
  destSecret: string;
  userPub: string;
  issuerPub: string;
  destPub: string;
}

const globalSessions = globalThis as unknown as {
  __pirc1TestnetSessions?: Map<string, TestnetWalletSession>;
};

function getSessionStore(): Map<string, TestnetWalletSession> {
  if (!globalSessions.__pirc1TestnetSessions) {
    globalSessions.__pirc1TestnetSessions = new Map<string, TestnetWalletSession>();
  }
  return globalSessions.__pirc1TestnetSessions;
}

async function fundWithFriendbot(publicKey: string): Promise<void> {
  const res = await fetch(`${FRIENDBOT_URL}/?addr=${encodeURIComponent(publicKey)}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Friendbot funding failed (${res.status}): ${text}`);
  }
}

async function readBalances(horizon: Horizon.Server, userPub: string, issuerPub: string) {
  const account = await horizon.loadAccount(userPub);
  let testnetPiBalance = 0;
  let pirc1Balance = 0;
  let hasTrustline = false;

  for (const b of account.balances) {
    if (b.asset_type === 'native') {
      testnetPiBalance = Number(b.balance);
    } else if (
      (b.asset_type === 'credit_alphanum4' || b.asset_type === 'credit_alphanum12') &&
      b.asset_code === 'PiRC1' &&
      b.asset_issuer === issuerPub
    ) {
      hasTrustline = true;
      pirc1Balance = Number(b.balance);
    }
  }

  return { account, testnetPiBalance, pirc1Balance, hasTrustline };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const action = typeof body?.action === 'string' ? body.action : 'connect';
    const requestedWallet = typeof body?.walletAddress === 'string' ? body.walletAddress.trim() : '';

    const horizon = new Horizon.Server(HORIZON_TESTNET_URL);
    const soroban = new rpc.Server(SOROBAN_TESTNET_RPC_URL);
    const store = getSessionStore();

    const health = await soroban.getHealth();
    const latestLedger = health.latestLedger ?? 0;

    if (action === 'connect') {
      let session = requestedWallet ? store.get(requestedWallet) : undefined;

      if (!session) {
        const userKp = Keypair.random();
        const issuerKp = Keypair.random();
        const destKp = Keypair.random();

        await Promise.all([
          fundWithFriendbot(userKp.publicKey()),
          fundWithFriendbot(issuerKp.publicKey()),
          fundWithFriendbot(destKp.publicKey()),
        ]);

        session = {
          userSecret: userKp.secret(),
          issuerSecret: issuerKp.secret(),
          destSecret: destKp.secret(),
          userPub: userKp.publicKey(),
          issuerPub: issuerKp.publicKey(),
          destPub: destKp.publicKey(),
        };
        store.set(session.userPub, session);
      }

      const { testnetPiBalance, pirc1Balance } = await readBalances(
        horizon,
        session.userPub,
        session.issuerPub
      );

      return NextResponse.json({
        ok: true,
        network: 'Pi Testnet',
        stellarNetwork: 'Stellar Soroban Testnet',
        sorobanRpc: SOROBAN_TESTNET_RPC_URL,
        latestLedger,
        walletAddress: session.userPub,
        issuerAddress: session.issuerPub,
        testDestinationAddress: session.destPub,
        testnetPiBalance,
        pirc1Balance,
      });
    }

    const session = requestedWallet ? store.get(requestedWallet) : undefined;
    if (!session) {
      return NextResponse.json(
        { error: 'Please click "Connect Pi Testnet Wallet" first.' },
        { status: 400 }
      );
    }

    const userKp = Keypair.fromSecret(session.userSecret);
    const issuerKp = Keypair.fromSecret(session.issuerSecret);
    const destKp = Keypair.fromSecret(session.destSecret);
    const pirc1Asset = new Asset('PiRC1', session.issuerPub);

    if (action === 'mint') {
      const { account, hasTrustline } = await readBalances(
        horizon,
        session.userPub,
        session.issuerPub
      );

      const builder = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: Networks.TESTNET,
      });

      if (!hasTrustline) {
        builder.addOperation(
          Operation.changeTrust({
            asset: pirc1Asset,
            source: session.userPub,
          })
        );
      }

      builder.addOperation(
        Operation.payment({
          source: session.issuerPub,
          destination: session.userPub,
          asset: pirc1Asset,
          amount: '1',
        })
      );

      const tx = builder
        .addMemo(Memo.text('PiRC-1 Mint Testnet'))
        .setTimeout(30)
        .build();

      tx.sign(userKp, issuerKp);
      const submitted = await horizon.submitTransaction(tx);
      const updated = await readBalances(horizon, session.userPub, session.issuerPub);

      return NextResponse.json({
        ok: true,
        action: 'MINT',
        network: 'Pi Testnet',
        txHash: submitted.hash,
        explorerUrl: `https://stellar.expert/explorer/testnet/tx/${submitted.hash}`,
        latestLedger: submitted.ledger ?? latestLedger,
        walletAddress: session.userPub,
        testDestinationAddress: session.destPub,
        testnetPiBalance: updated.testnetPiBalance,
        pirc1Balance: updated.pirc1Balance,
        message: 'Minted 1 PiRC-1 Test Token on Stellar Soroban Testnet.',
      });
    }

    if (action === 'send') {
      const { account, pirc1Balance } = await readBalances(
        horizon,
        session.userPub,
        session.issuerPub
      );

      if (pirc1Balance < 1) {
        return NextResponse.json(
          { error: 'Insufficient PiRC-1 Test Token balance. Click "Mint 1 PiRC-1 Test Token" first.' },
          { status: 400 }
        );
      }

      const destState = await readBalances(horizon, session.destPub, session.issuerPub);

      const builder = new TransactionBuilder(account, {
        fee: BASE_FEE,
        networkPassphrase: Networks.TESTNET,
      });

      if (!destState.hasTrustline) {
        builder.addOperation(
          Operation.changeTrust({
            asset: pirc1Asset,
            source: session.destPub,
          })
        );
      }

      builder.addOperation(
        Operation.payment({
          source: session.userPub,
          destination: session.destPub,
          asset: pirc1Asset,
          amount: '1',
        })
      );

      const tx = builder
        .addMemo(Memo.text('PiRC-1 Send Testnet'))
        .setTimeout(30)
        .build();

      if (!destState.hasTrustline) {
        tx.sign(userKp, destKp);
      } else {
        tx.sign(userKp);
      }

      const submitted = await horizon.submitTransaction(tx);
      const updated = await readBalances(horizon, session.userPub, session.issuerPub);

      return NextResponse.json({
        ok: true,
        action: 'SEND',
        network: 'Pi Testnet',
        txHash: submitted.hash,
        explorerUrl: `https://stellar.expert/explorer/testnet/tx/${submitted.hash}`,
        latestLedger: submitted.ledger ?? latestLedger,
        walletAddress: session.userPub,
        testDestinationAddress: session.destPub,
        testnetPiBalance: updated.testnetPiBalance,
        pirc1Balance: updated.pirc1Balance,
        message: `Sent 1 PiRC-1 Test Token to ${session.destPub.slice(0, 8)}...${session.destPub.slice(-6)} on Stellar Testnet.`,
      });
    }

    return NextResponse.json({ error: 'Unsupported Testnet action.' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Stellar Soroban Testnet request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
