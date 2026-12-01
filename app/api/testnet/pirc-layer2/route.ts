import { createHash } from 'crypto';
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

async function readAccountState(
  horizon: Horizon.Server,
  accountId: string,
  issuerPub: string
) {
  const account = await horizon.loadAccount(accountId);
  let testnetPiBalance = 0;
  let hasMetaverseTrust = false;
  let hasPiUsdTrust = false;

  for (const b of account.balances) {
    if (b.asset_type === 'native') {
      testnetPiBalance = Number(b.balance);
    } else if (
      (b.asset_type === 'credit_alphanum4' || b.asset_type === 'credit_alphanum12') &&
      b.asset_issuer === issuerPub
    ) {
      if (b.asset_code === 'PiRC17NFT') {
        hasMetaverseTrust = true;
      } else if (b.asset_code === 'PiUSD') {
        hasPiUsdTrust = true;
      }
    }
  }

  return {
    account,
    testnetPiBalance,
    hasMetaverseTrust,
    hasPiUsdTrust,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const pircNumber = Number(body?.pircNumber);
    const walletAddress =
      typeof body?.walletAddress === 'string' ? body.walletAddress.trim() : '';

    if (!Number.isInteger(pircNumber) || pircNumber < 11 || pircNumber > 20) {
      return NextResponse.json(
        { error: 'pircNumber must be an integer between 11 and 20.' },
        { status: 400 }
      );
    }

    const store = getSessionStore();
    const session = walletAddress ? store.get(walletAddress) : undefined;
    if (!session) {
      return NextResponse.json(
        { error: 'Please click "Connect Pi Testnet Wallet" first.' },
        { status: 400 }
      );
    }

    const horizon = new Horizon.Server(HORIZON_TESTNET_URL);
    const soroban = new rpc.Server(SOROBAN_TESTNET_RPC_URL);
    const health = await soroban.getHealth();
    const latestLedger = health.latestLedger ?? 0;

    const userKp = Keypair.fromSecret(session.userSecret);
    const issuerKp = Keypair.fromSecret(session.issuerSecret);

    const metaverseAsset = new Asset('PiRC17NFT', session.issuerPub);
    const piUsdAsset = new Asset('PiUSD', session.issuerPub);

    const userState = await readAccountState(horizon, session.userPub, session.issuerPub);

    const builder = new TransactionBuilder(userState.account, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    });

    let needsIssuerSig = false;
    let memoText = `PiRC-${pircNumber} Testnet`;
    let actionMessage = '';
    const stamp = Date.now().toString(36);
    const digest = createHash('sha256')
      .update(`${pircNumber}:${session.userPub}:${stamp}`)
      .digest('hex');

    switch (pircNumber) {
      case 11: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-11:QWallet',
            value: `dilithium_kyber_${digest.slice(0, 16)}`,
          })
        );
        memoText = 'PiRC-11 Quantum Wallet';
        actionMessage = `Created Test Quantum Wallet (Dilithium+Kyber ${digest.slice(0, 10)}...) on Stellar Soroban Testnet.`;
        break;
      }

      case 12: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-12:ListAI',
            value: `ai_svc_listed_${stamp}`,
          })
        );
        memoText = 'PiRC-12 List AI Service';
        actionMessage = 'Listed Test AI Service on PiRC-12 AI Marketplace via Stellar Soroban Testnet.';
        break;
      }

      case 13: {
        builder.addOperation(
          Operation.payment({
            source: session.userPub,
            destination: session.issuerPub,
            asset: Asset.native(),
            amount: '1',
          })
        );
        memoText = 'PiRC-13 Treasury 1 Pi';
        actionMessage = 'Deposited 1 Test Pi to Autonomous Treasury on Stellar Soroban Testnet.';
        break;
      }

      case 14: {
        builder.addOperation(
          Operation.payment({
            source: session.userPub,
            destination: session.destPub,
            asset: Asset.native(),
            amount: '1',
          })
        );
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-14:BuyAI',
            value: `agent_bought_${stamp}`,
          })
        );
        memoText = 'PiRC-14 Buy AI Service';
        actionMessage = 'Purchased Test AI Service (1 Test Pi) on Stellar Soroban Testnet.';
        break;
      }

      case 15: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-15:Compute',
            value: `job_ok_${digest.slice(0, 20)}`,
          })
        );
        memoText = 'PiRC-15 Compute Job';
        actionMessage = `Executed Test Compute Job (job_${digest.slice(0, 10)}) on Stellar Soroban Testnet.`;
        break;
      }

      case 16: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-16:SuperApp',
            value: `app_reg_${stamp}`,
          })
        );
        memoText = 'PiRC-16 Super App';
        actionMessage = 'Registered Test Super App mini-app manifest on Stellar Soroban Testnet.';
        break;
      }

      case 17: {
        if (!userState.hasMetaverseTrust) {
          builder.addOperation(
            Operation.changeTrust({ asset: metaverseAsset, source: session.userPub })
          );
        }
        builder.addOperation(
          Operation.payment({
            source: session.issuerPub,
            destination: session.userPub,
            asset: metaverseAsset,
            amount: '1',
          })
        );
        needsIssuerSig = true;
        memoText = 'PiRC-17 Metaverse NFT';
        actionMessage = 'Minted 1 Test Metaverse Asset (PiRC17NFT) on Stellar Soroban Testnet.';
        break;
      }

      case 18: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-18:QSafeKey',
            value: `pq_key_${digest.slice(0, 24)}`,
          })
        );
        memoText = 'PiRC-18 Quantum Key';
        actionMessage = `Generated Test Quantum-Safe Key (pq_${digest.slice(0, 12)}...) on Stellar Soroban Testnet.`;
        break;
      }

      case 19: {
        if (!userState.hasPiUsdTrust) {
          builder.addOperation(
            Operation.changeTrust({ asset: piUsdAsset, source: session.userPub })
          );
        }
        builder.addOperation(
          Operation.payment({
            source: session.issuerPub,
            destination: session.userPub,
            asset: piUsdAsset,
            amount: '1',
          })
        );
        needsIssuerSig = true;
        memoText = 'PiRC-19 Mint 1 PiUSD';
        actionMessage = 'Minted 1 Pi Stable Test Token (PiUSD) on Stellar Soroban Testnet.';
        break;
      }

      case 20: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-20:DeSci',
            value: `ipfs_sha256_${digest.slice(0, 20)}`,
          })
        );
        memoText = 'PiRC-20 Research Hash';
        actionMessage = `Published Test Research Hash (sha256_${digest.slice(0, 12)}...) on Stellar Soroban Testnet.`;
        break;
      }
    }

    const tx = builder
      .addMemo(Memo.text(memoText))
      .setTimeout(30)
      .build();

    const signers: Keypair[] = [userKp];
    if (needsIssuerSig) signers.push(issuerKp);
    tx.sign(...signers);

    const submitted = await horizon.submitTransaction(tx);
    const updated = await readAccountState(horizon, session.userPub, session.issuerPub);

    return NextResponse.json({
      ok: true,
      pircNumber,
      network: 'Pi Testnet',
      txHash: submitted.hash,
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${submitted.hash}`,
      latestLedger: submitted.ledger ?? latestLedger,
      walletAddress: session.userPub,
      testnetPiBalance: updated.testnetPiBalance,
      message: actionMessage,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Stellar Soroban Testnet request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
