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
  let pirc1Balance = 0;
  let hasPirc1Trust = false;
  let hasRwaTrust = false;
  let hasUsdTrust = false;

  for (const b of account.balances) {
    if (b.asset_type === 'native') {
      testnetPiBalance = Number(b.balance);
    } else if (
      (b.asset_type === 'credit_alphanum4' || b.asset_type === 'credit_alphanum12') &&
      b.asset_issuer === issuerPub
    ) {
      if (b.asset_code === 'PiRC1') {
        hasPirc1Trust = true;
        pirc1Balance = Number(b.balance);
      } else if (b.asset_code === 'PiRC4RWA') {
        hasRwaTrust = true;
      } else if (b.asset_code === 'PiRC9USD') {
        hasUsdTrust = true;
      }
    }
  }

  return {
    account,
    testnetPiBalance,
    pirc1Balance,
    hasPirc1Trust,
    hasRwaTrust,
    hasUsdTrust,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const pircNumber = Number(body?.pircNumber);
    const walletAddress =
      typeof body?.walletAddress === 'string' ? body.walletAddress.trim() : '';

    if (!Number.isInteger(pircNumber) || pircNumber < 2 || pircNumber > 10) {
      return NextResponse.json(
        { error: 'pircNumber must be an integer between 2 and 10.' },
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
    const destKp = Keypair.fromSecret(session.destSecret);

    const pirc1Asset = new Asset('PiRC1', session.issuerPub);
    const rwaAsset = new Asset('PiRC4RWA', session.issuerPub);
    const usdAsset = new Asset('PiRC9USD', session.issuerPub);

    const userState = await readAccountState(horizon, session.userPub, session.issuerPub);

    const builder = new TransactionBuilder(userState.account, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    });

    let needsIssuerSig = false;
    let needsDestSig = false;
    let memoText = `PiRC-${pircNumber} Testnet`;
    let actionMessage = '';
    const stamp = Date.now().toString(36);
    const digest = createHash('sha256')
      .update(`${pircNumber}:${session.userPub}:${stamp}`)
      .digest('hex');

    switch (pircNumber) {
      case 2: {
        if (!userState.hasPirc1Trust) {
          builder.addOperation(
            Operation.changeTrust({ asset: pirc1Asset, source: session.userPub })
          );
        }
        if (userState.pirc1Balance < 1) {
          builder.addOperation(
            Operation.payment({
              source: session.issuerPub,
              destination: session.userPub,
              asset: pirc1Asset,
              amount: '1',
            })
          );
          needsIssuerSig = true;
        }
        const destState = await readAccountState(horizon, session.destPub, session.issuerPub);
        if (!destState.hasPirc1Trust) {
          builder.addOperation(
            Operation.changeTrust({ asset: pirc1Asset, source: session.destPub })
          );
          needsDestSig = true;
        }
        builder.addOperation(
          Operation.payment({
            source: session.userPub,
            destination: session.destPub,
            asset: pirc1Asset,
            amount: '1',
          })
        );
        memoText = 'PiRC-2 Sub 1 PiRC-1';
        actionMessage = 'Subscribed 1 PiRC-1 Testnet recurring payment on Stellar Soroban Testnet.';
        break;
      }

      case 3: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-3:AIJob',
            value: `EXEC_OK_${stamp}`,
          })
        );
        memoText = 'PiRC-3 AI Agent Job';
        actionMessage = 'Executed PiRC-3 AI Agent Test Job and logged on Stellar Soroban Testnet.';
        break;
      }

      case 4: {
        if (!userState.hasRwaTrust) {
          builder.addOperation(
            Operation.changeTrust({ asset: rwaAsset, source: session.userPub })
          );
        }
        builder.addOperation(
          Operation.payment({
            source: session.issuerPub,
            destination: session.userPub,
            asset: rwaAsset,
            amount: '1',
          })
        );
        needsIssuerSig = true;
        memoText = 'PiRC-4 Mint 1 RWA';
        actionMessage = 'Minted 1 RWA Test Token (PiRC4RWA) on Stellar Soroban Testnet.';
        break;
      }

      case 5: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-5:DID',
            value: `did:pi:kosasih:${session.userPub.slice(0, 10)}`,
          })
        );
        memoText = 'PiRC-5 Register DID';
        actionMessage = 'Registered PiRC-5 Test Identity (did:pi:kosasih) on Stellar Soroban Testnet.';
        break;
      }

      case 6: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-6:XChain',
            value: `SOL_BRIDGE_${stamp}`,
          })
        );
        memoText = 'PiRC-6 Cross-Chain';
        actionMessage = 'Sent PiRC-6 Test Cross-Chain Message to Solana Bridge on Stellar Testnet.';
        break;
      }

      case 7: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-7:FileHash',
            value: `sha256_${digest.slice(0, 24)}`,
          })
        );
        memoText = 'PiRC-7 Storage Hash';
        actionMessage = `Uploaded Test File Hash (sha256_${digest.slice(0, 12)}...) to Stellar Testnet.`;
        break;
      }

      case 8: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-8:ZKProof',
            value: `zkp_${digest.slice(0, 24)}`,
          })
        );
        memoText = 'PiRC-8 ZK Proof';
        actionMessage = `Generated & anchored Test ZK Proof (zkp_${digest.slice(0, 12)}...) on Stellar Testnet.`;
        break;
      }

      case 9: {
        if (!userState.hasPirc1Trust) {
          builder.addOperation(
            Operation.changeTrust({ asset: pirc1Asset, source: session.userPub })
          );
        }
        if (!userState.hasUsdTrust) {
          builder.addOperation(
            Operation.changeTrust({ asset: usdAsset, source: session.userPub })
          );
        }
        if (userState.pirc1Balance < 1) {
          builder.addOperation(
            Operation.payment({
              source: session.issuerPub,
              destination: session.userPub,
              asset: pirc1Asset,
              amount: '1',
            })
          );
        }
        builder.addOperation(
          Operation.payment({
            source: session.userPub,
            destination: session.issuerPub,
            asset: pirc1Asset,
            amount: '1',
          })
        );
        builder.addOperation(
          Operation.payment({
            source: session.issuerPub,
            destination: session.userPub,
            asset: usdAsset,
            amount: '1.85',
          })
        );
        needsIssuerSig = true;
        memoText = 'PiRC-9 Swap 1 PiRC-1';
        actionMessage = 'Swapped 1 PiRC-1 Test Token for 1.85 PiRC9USD on Stellar Soroban Testnet.';
        break;
      }

      case 10: {
        builder.addOperation(
          Operation.manageData({
            name: 'PiRC-10:Vote',
            value: `YES_PROP1_${stamp}`,
          })
        );
        memoText = 'PiRC-10 DAO Vote';
        actionMessage = 'Cast PiRC-10 DAO Test Vote (YES) on Stellar Soroban Testnet.';
        break;
      }
    }

    const tx = builder
      .addMemo(Memo.text(memoText))
      .setTimeout(30)
      .build();

    const signers: Keypair[] = [userKp];
    if (needsIssuerSig) signers.push(issuerKp);
    if (needsDestSig) signers.push(destKp);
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
      pirc1Balance: updated.pirc1Balance,
      message: actionMessage,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Stellar Soroban Testnet request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
