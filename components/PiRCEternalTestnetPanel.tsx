'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Brain,
  Clock,
  Cpu,
  ExternalLink,
  Fingerprint,
  Globe,
  HeartPulse,
  Languages,
  Landmark,
  Loader2,
  Lock,
  Orbit,
  Radio,
  Scale,
  ShieldCheck,
  Sparkles,
  Vote,
  Wallet,
} from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

interface ActionConfig {
  buttonLabel: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ETERNAL_ACTIONS: Record<number, ActionConfig> = {
  21: {
    buttonLabel: 'Check Test Constitution',
    summary: 'Verify PiRC-21 5-Law AI Constitution compliance on Stellar Soroban Testnet.',
    icon: Scale,
  },
  22: {
    buttonLabel: 'Open Test Quantum Channel',
    summary: 'Establish a Kyber + Dilithium node-to-node quantum channel commitment on Stellar Testnet.',
    icon: Radio,
  },
  23: {
    buttonLabel: 'Log Test Satellite Payment',
    summary: 'Record a PiRC-23 Space Economy satellite settlement commitment on Stellar Testnet.',
    icon: Orbit,
  },
  24: {
    buttonLabel: 'Claim 1 Test UBI Pi',
    summary: 'Claim 1 Test Pi from the PiRC-24 UBI Treasury faucet on Stellar Soroban Testnet.',
    icon: Landmark,
  },
  25: {
    buttonLabel: 'Verify Test Genesis Compatibility',
    summary: 'Verify PiRC-25 6-layer Genesis integration checksum on Stellar Soroban Testnet.',
    icon: ShieldCheck,
  },
  26: {
    buttonLabel: 'Run Test Sandbox Evolution',
    summary: 'Run a PiRC-26 Self-Evolving AGI OS 1h sandbox evaluation check on Stellar Testnet.',
    icon: Cpu,
  },
  27: {
    buttonLabel: 'Classify Test Neural Intent',
    summary: 'Classify and anchor a PiRC-27 Neural Blockchain intent record on Stellar Testnet.',
    icon: Brain,
  },
  28: {
    buttonLabel: 'Create Test Digital Twin',
    summary: 'Anchor a PiRC-28 Digital Twin consciousness DID on Stellar Soroban Testnet.',
    icon: Fingerprint,
  },
  29: {
    buttonLabel: 'Verify Test Entanglement Pair',
    summary: 'Verify a PiRC-29 Earth-Mars quantum entanglement pair heartbeat on Stellar Testnet.',
    icon: Orbit,
  },
  30: {
    buttonLabel: 'Lock Test Civilization Vault',
    summary: 'Lock a PiRC-30 100-year time-locked inheritance vault commitment on Stellar Testnet.',
    icon: Lock,
  },
  31: {
    buttonLabel: 'Log Test Space Node',
    summary: 'Log an active PiRC-31 Decentralized Space Network node heartbeat on Stellar Soroban Testnet.',
    icon: Orbit,
  },
  32: {
    buttonLabel: 'Archive Test Memory Hash',
    summary: 'Archive a PiRC-32 Digital Immortality memory hash commitment on Stellar Soroban Testnet.',
    icon: Brain,
  },
  33: {
    buttonLabel: 'Translate Test Message',
    summary: 'Commit a PiRC-33 Universal Language translation attestation on Stellar Soroban Testnet.',
    icon: Languages,
  },
  34: {
    buttonLabel: 'Cast Test Planetary Vote',
    summary: 'Cast a PiRC-34 Planetary Governance DAO test vote on Stellar Soroban Testnet.',
    icon: Vote,
  },
  35: {
    buttonLabel: 'Run Test Creation Job',
    summary: 'Execute and record a PiRC-35 Creator God Engine test creation job on Stellar Soroban Testnet.',
    icon: Sparkles,
  },
  36: {
    buttonLabel: 'Log Test Health Record',
    summary: 'Log an encrypted PiRC-36 Health & Longevity risk assessment hash on Stellar Soroban Testnet.',
    icon: HeartPulse,
  },
  37: {
    buttonLabel: 'Archive Test Consciousness Hash',
    summary: 'Archive a PiRC-37 Consciousness Transfer state hash on Stellar Soroban Testnet.',
    icon: Brain,
  },
  38: {
    buttonLabel: 'Register Test Eternal ID',
    summary: 'Register a PiRC-38 Eternal Identity DID commitment on Stellar Soroban Testnet.',
    icon: Fingerprint,
  },
  39: {
    buttonLabel: 'Translate Test Eternal Message',
    summary: 'Anchor a PiRC-39 Universal Translator Eternal message on Stellar Soroban Testnet.',
    icon: Languages,
  },
  40: {
    buttonLabel: 'Sign Test Peace Pact',
    summary: 'Sign a PiRC-40 Peace Protocol non-aggression pact attestation on Stellar Soroban Testnet.',
    icon: ShieldCheck,
  },
  41: {
    buttonLabel: 'Lock Test Time Capsule',
    summary: 'Seal a PiRC-41 100-year Digital Time Capsule commitment on Stellar Soroban Testnet.',
    icon: Clock,
  },
  42: {
    buttonLabel: 'Run Test Eternal Creation',
    summary: 'Run a PiRC-42 Creator God Engine (Eternal Version) generation job on Stellar Soroban Testnet.',
    icon: Sparkles,
  },
  43: {
    buttonLabel: 'Translate Test Eternal v2 Message',
    summary: 'Commit a PiRC-43 Universal Translator (Eternal Version) v2 translation on Stellar Soroban Testnet.',
    icon: Languages,
  },
  44: {
    buttonLabel: 'Sign Test Eternal Peace Pact',
    summary: 'Sign a PiRC-44 Peace Protocol (Eternal Version) mediation pact on Stellar Soroban Testnet.',
    icon: ShieldCheck,
  },
  45: {
    buttonLabel: 'Sign Test Final Peace Pact',
    summary: 'Sign a PiRC-45 Peace Protocol - Final Layer treaty commitment on Stellar Soroban Testnet.',
    icon: Globe,
  },
  46: {
    buttonLabel: 'Deposit 1 Test Pi to Eternal Treasury',
    summary: 'Deposit 1 Test Pi into the PiRC-46 Eternal Treasury endowment on Stellar Soroban Testnet.',
    icon: Landmark,
  },
  47: {
    buttonLabel: 'Archive Test Soul Hash',
    summary: 'Archive a family-controlled PiRC-47 Soul Archive hash on Stellar Soroban Testnet.',
    icon: Brain,
  },
  48: {
    buttonLabel: 'Publish Test Interstellar Law Hash',
    summary: 'Publish an Earth-Mars PiRC-48 Interstellar Law ruling hash on Stellar Soroban Testnet.',
    icon: Scale,
  },
  49: {
    buttonLabel: 'Run Test Self-Healing Check',
    summary: 'Run a 1-minute PiRC-49 Self-Healing Civilization health sentinel check on Stellar Soroban Testnet.',
    icon: Activity,
  },
};

interface ActionResult {
  txHash: string;
  explorerUrl: string;
  message: string;
  latestLedger: number;
  testnetPiBalance: number;
}

export function PiRCEternalTestnetPanel({
  pircNumber,
  pircTitle,
}: {
  pircNumber: number;
  pircTitle: string;
}) {
  const {
    testnetConnected,
    testnetLoading,
    testnetNetworkLabel,
    testnetWalletAddress,
    testnetPiBalance,
    testnetLatestLedger,
    connectTestnetWallet,
  } = useEcosystem();

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [resultsByPirc, setResultsByPirc] = useState<Record<number, ActionResult>>({});

  const cfg = ETERNAL_ACTIONS[pircNumber];
  if (!cfg) return null;

  const Icon = cfg.icon;
  const currentResult = resultsByPirc[pircNumber];

  const handleRunAction = async () => {
    if (!testnetWalletAddress) {
      setActionError('Connect Pi Testnet Wallet first.');
      return;
    }
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch('/api/testnet/pirc-eternal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pircNumber,
          walletAddress: testnetWalletAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `PiRC-${pircNumber} Testnet action failed`);
      }
      setResultsByPirc((prev) => ({
        ...prev,
        [pircNumber]: {
          txHash: data.txHash,
          explorerUrl: data.explorerUrl,
          message: data.message,
          latestLedger: Number(data.latestLedger ?? testnetLatestLedger),
          testnetPiBalance: Number(data.testnetPiBalance ?? testnetPiBalance),
        },
      }));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : `PiRC-${pircNumber} Testnet action failed`
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-amber-500/30 bg-[#11151E] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
            TESTNET ONLY - No Real Pi, No Real Value
          </p>
          <h3 className="mt-1 text-xl font-bold text-white">
            PiRC-{pircNumber} {pircTitle} — Stellar Soroban Testnet
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Runtime: Stellar Soroban Rust WASM + Pi Network Testnet (Mainnet Ready). Connected to soroban-testnet.stellar.org · Separate from Demo Mode.
          </p>
        </div>

        <button
          onClick={connectTestnetWallet}
          disabled={testnetLoading}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {testnetLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Wallet className="w-4 h-4" />
          )}
          {testnetConnected ? 'Reconnect Pi Testnet Wallet' : 'Connect Pi Testnet Wallet'}
        </button>
      </div>

      {testnetConnected ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-emerald-500/30 bg-[#090B10] p-4 space-y-1">
            <div className="text-xs text-gray-400">Network Status</div>
            <div className="text-sm font-bold text-emerald-400">
              Network: {testnetNetworkLabel}
            </div>
            <div className="text-[11px] font-mono text-gray-400 tabular-nums">
              Soroban Testnet Ledger #{(currentResult?.latestLedger ?? testnetLatestLedger).toLocaleString('en-US')}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-1">
            <div className="text-xs text-gray-400">Connected Testnet Wallet</div>
            <div className="text-xs font-mono text-amber-300 break-all">
              {testnetWalletAddress}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-1">
            <div className="text-xs text-gray-400">Saldo Testnet Pi</div>
            <div className="text-lg font-bold font-mono text-white tabular-nums">
              {(currentResult?.testnetPiBalance ?? testnetPiBalance).toLocaleString('en-US', {
                maximumFractionDigits: 4,
              })}{' '}
              Testnet Pi
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 text-sm text-gray-300">
          Status: <span className="font-semibold text-amber-300">Disconnected</span> — Click{' '}
          <span className="font-semibold text-white">Connect Pi Testnet Wallet</span> above to create and fund a Stellar Soroban Testnet wallet via Friendbot.
        </div>
      )}

      <div className="space-y-2">
        <p className="text-xs text-gray-400">{cfg.summary}</p>
        <div className="text-[11px] font-mono text-amber-300">
          TESTNET ONLY - No Real Pi, No Real Value
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRunAction}
            disabled={actionLoading || testnetLoading || !testnetConnected}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/15 px-5 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition-colors"
          >
            {actionLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Icon className="w-4 h-4" />
            )}
            {cfg.buttonLabel}
          </button>
        </div>
      </div>

      {currentResult && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-2">
          <div className="font-medium">{currentResult.message}</div>
          <div className="font-mono space-y-1 pt-1 border-t border-emerald-500/20">
            <div className="break-all text-gray-200">
              Transaction Hash: <span className="text-amber-300">{currentResult.txHash}</span>
            </div>
            <Link
              href={currentResult.explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4 font-semibold"
            >
              View on Stellar Testnet Explorer
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {actionError}
        </div>
      )}
    </section>
  );
}
