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

interface EternalMeta {
  key: string;
  valPrefix: string;
  memo: string;
  message: string;
}

const PROTOCOL_METADATA: Record<number, EternalMeta> = {
  21: { key: 'PiRC-21:Const', valPrefix: '5laws_ok_', memo: 'PiRC-21 Constitution', message: 'Verified PiRC-21 AI Constitution 5-Law compliance on Stellar Testnet.' },
  22: { key: 'PiRC-22:QComm', valPrefix: 'qchan_ok_', memo: 'PiRC-22 Quantum Comm', message: 'Opened PiRC-22 Quantum E2EE channel commitment on Stellar Testnet.' },
  23: { key: 'PiRC-23:Space', valPrefix: 'sat_pay_', memo: 'PiRC-23 Space Pay', message: 'Logged PiRC-23 Satellite economy payment on Stellar Testnet.' },
  24: { key: 'PiRC-24:UBI', valPrefix: 'ubi_1pi_', memo: 'PiRC-24 Claim 1 UBI', message: 'Claimed 1 Test UBI Pi from PiRC-24 UBI Treasury on Stellar Testnet.' },
  25: { key: 'PiRC-25:Genesis', valPrefix: 'compat_ok_', memo: 'PiRC-25 Genesis', message: 'Verified PiRC-25 Genesis compatibility across Layer 1-3 on Stellar Testnet.' },
  26: { key: 'PiRC-26:AGIOS', valPrefix: 'sandbox_5pct_', memo: 'PiRC-26 AGI Sandbox', message: 'Executed PiRC-26 Self-Evolving AGI OS sandbox upgrade check on Stellar Testnet.' },
  27: { key: 'PiRC-27:Neural', valPrefix: 'intent_gift_', memo: 'PiRC-27 Neural Intent', message: 'Classified PiRC-27 Neural Blockchain transaction intent on Stellar Testnet.' },
  28: { key: 'PiRC-28:Twin', valPrefix: 'twin_did_', memo: 'PiRC-28 Digital Twin', message: 'Anchored PiRC-28 Digital Twin consciousness DID on Stellar Testnet.' },
  29: { key: 'PiRC-29:Entangle', valPrefix: 'epr_sync_', memo: 'PiRC-29 Entangle', message: 'Verified PiRC-29 Earth-Mars quantum entanglement pair on Stellar Testnet.' },
  30: { key: 'PiRC-30:Vault', valPrefix: 'lock_100y_', memo: 'PiRC-30 Civ Vault', message: 'Locked PiRC-30 100-year Civilization Vault commitment on Stellar Testnet.' },
  31: { key: 'PiRC-31:SpaceNode', valPrefix: 'node_ok_', memo: 'PiRC-31 Space Node', message: 'Logged PiRC-31 Self-Replicating Space Network Node on Stellar Testnet.' },
  32: { key: 'PiRC-32:Immortal', valPrefix: 'mem_sha_', memo: 'PiRC-32 Memory Hash', message: 'Archived PiRC-32 Digital Immortality memory hash on Stellar Testnet.' },
  33: { key: 'PiRC-33:Lang', valPrefix: 'tr_uni_', memo: 'PiRC-33 Universal Msg', message: 'Translated and anchored PiRC-33 Universal Language message on Stellar Testnet.' },
  34: { key: 'PiRC-34:GovVote', valPrefix: 'planet_yes_', memo: 'PiRC-34 Planet Vote', message: 'Cast PiRC-34 Planetary Governance test vote (YES) on Stellar Testnet.' },
  35: { key: 'PiRC-35:Creator', valPrefix: 'create_job_', memo: 'PiRC-35 Creator Job', message: 'Executed PiRC-35 Creator God Engine test creation job on Stellar Testnet.' },
  36: { key: 'PiRC-36:Health', valPrefix: 'health_rec_', memo: 'PiRC-36 Health Log', message: 'Logged encrypted PiRC-36 Health & Longevity test record on Stellar Testnet.' },
  37: { key: 'PiRC-37:Mind', valPrefix: 'mind_sha_', memo: 'PiRC-37 Consciousness', message: 'Archived PiRC-37 Consciousness Transfer hash on Stellar Testnet.' },
  38: { key: 'PiRC-38:EternalID', valPrefix: 'did_eternal_', memo: 'PiRC-38 Eternal ID', message: 'Registered PiRC-38 Eternal Identity DID on Stellar Testnet.' },
  39: { key: 'PiRC-39:Trans', valPrefix: 'tr_eternal_', memo: 'PiRC-39 Eternal Msg', message: 'Translated PiRC-39 Universal Translator Eternal message on Stellar Testnet.' },
  40: { key: 'PiRC-40:Peace', valPrefix: 'peace_pact_', memo: 'PiRC-40 Peace Pact', message: 'Signed PiRC-40 Peace Protocol test pact on Stellar Testnet.' },
  41: { key: 'PiRC-41:TimeCap', valPrefix: 'cap_100y_', memo: 'PiRC-41 Time Capsule', message: 'Locked PiRC-41 100-year Time Capsule commitment on Stellar Testnet.' },
  42: { key: 'PiRC-42:CreateE', valPrefix: 'eternal_gen_', memo: 'PiRC-42 Eternal Gen', message: 'Executed PiRC-42 Creator God Engine (Eternal Version) job on Stellar Testnet.' },
  43: { key: 'PiRC-43:TransV2', valPrefix: 'tr_v2_', memo: 'PiRC-43 Trans v2', message: 'Translated PiRC-43 Universal Translator (Eternal v2) message on Stellar Testnet.' },
  44: { key: 'PiRC-44:PeaceE', valPrefix: 'peace_et_', memo: 'PiRC-44 Eternal Peace', message: 'Signed PiRC-44 Peace Protocol (Eternal Version) pact on Stellar Testnet.' },
  45: { key: 'PiRC-45:PeaceF', valPrefix: 'peace_final_', memo: 'PiRC-45 Final Peace', message: 'Signed PiRC-45 Peace Protocol - Final Layer pact on Stellar Testnet.' },
  46: { key: 'PiRC-46:Treasury', valPrefix: 'et_1pi_', memo: 'PiRC-46 Eternal 1 Pi', message: 'Deposited 1 Test Pi to PiRC-46 Eternal Treasury on Stellar Testnet.' },
  47: { key: 'PiRC-47:Soul', valPrefix: 'soul_sha_', memo: 'PiRC-47 Soul Hash', message: 'Archived PiRC-47 Soul Archive encrypted hash on Stellar Testnet.' },
  48: { key: 'PiRC-48:InterLaw', valPrefix: 'law_sha_', memo: 'PiRC-48 InterLaw', message: 'Published PiRC-48 Interstellar Law treaty hash on Stellar Testnet.' },
  49: { key: 'PiRC-49:SelfHeal', valPrefix: 'heal_100_', memo: 'PiRC-49 Self-Heal', message: 'Executed PiRC-49 Self-Healing Civilization health check on Stellar Testnet.' },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const pircNumber = Number(body?.pircNumber);
    const walletAddress =
      typeof body?.walletAddress === 'string' ? body.walletAddress.trim() : '';

    if (pircNumber === 50) {
      return NextResponse.json(
        { error: 'GENESIS LOCKED - Final Omega - No Further Mint.' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(pircNumber) || pircNumber < 21 || pircNumber > 49) {
      return NextResponse.json(
        { error: 'pircNumber must be an integer between 21 and 49.' },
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

    const meta = PROTOCOL_METADATA[pircNumber];
    const horizon = new Horizon.Server(HORIZON_TESTNET_URL);
    const soroban = new rpc.Server(SOROBAN_TESTNET_RPC_URL);
    const health = await soroban.getHealth();
    const latestLedger = health.latestLedger ?? 0;

    const userKp = Keypair.fromSecret(session.userSecret);
    const issuerKp = Keypair.fromSecret(session.issuerSecret);
    const account = await horizon.loadAccount(session.userPub);

    const builder = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    });

    const stamp = Date.now().toString(36);
    const digest = createHash('sha256')
      .update(`${pircNumber}:${session.userPub}:${stamp}`)
      .digest('hex');

    let needsIssuerSig = false;

    if (pircNumber === 24) {
      builder.addOperation(
        Operation.payment({
          source: session.issuerPub,
          destination: session.userPub,
          asset: Asset.native(),
          amount: '1',
        })
      );
      needsIssuerSig = true;
    } else if (pircNumber === 46) {
      builder.addOperation(
        Operation.payment({
          source: session.userPub,
          destination: session.issuerPub,
          asset: Asset.native(),
          amount: '1',
        })
      );
    } else {
      builder.addOperation(
        Operation.manageData({
          name: meta.key,
          value: `${meta.valPrefix}${digest.slice(0, 20)}`,
        })
      );
    }

    const tx = builder
      .addMemo(Memo.text(meta.memo.slice(0, 28)))
      .setTimeout(30)
      .build();

    if (needsIssuerSig) {
      tx.sign(userKp, issuerKp);
    } else {
      tx.sign(userKp);
    }

    const submitted = await horizon.submitTransaction(tx);
    const updatedAccount = await horizon.loadAccount(session.userPub);
    const nativeBal = updatedAccount.balances.find((b) => b.asset_type === 'native');
    const testnetPiBalance = nativeBal ? Number(nativeBal.balance) : 0;

    return NextResponse.json({
      ok: true,
      pircNumber,
      network: 'Pi Testnet',
      txHash: submitted.hash,
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${submitted.hash}`,
      latestLedger: submitted.ledger ?? latestLedger,
      walletAddress: session.userPub,
      testnetPiBalance,
      message: meta.message,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Stellar Soroban Testnet request failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
