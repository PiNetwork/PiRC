'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AppWindow,
  Bot,
  Box,
  Coins,
  Cpu,
  ExternalLink,
  FlaskConical,
  KeyRound,
  Landmark,
  Loader2,
  ShieldCheck,
  Store,
  Wallet,
} from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

interface ActionConfig {
  buttonLabel: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LAYER2_ACTIONS: Record<number, ActionConfig> = {
  11: {
    buttonLabel: 'Create Test Quantum Wallet',
    summary: 'Register a Post-Quantum Dilithium + Kyber test wallet commitment on Stellar Soroban Testnet.',
    icon: ShieldCheck,
  },
  12: {
    buttonLabel: 'List Test AI Service',
    summary: 'Publish an AI service listing on the PiRC-12 AI Marketplace via Stellar Soroban Testnet.',
    icon: Store,
  },
  13: {
    buttonLabel: 'Deposit 1 Test Pi to Treasury',
    summary: 'Transfer 1 Test Pi to the Autonomous Treasury address on Stellar Soroban Testnet.',
    icon: Landmark,
  },
  14: {
    buttonLabel: 'Buy Test AI Service',
    summary: 'Execute a 1 Test Pi AI Service purchase settlement on Stellar Soroban Testnet.',
    icon: Bot,
  },
  15: {
    buttonLabel: 'Run Test Compute Job',
    summary: 'Submit and record a decentralized compute job attestation on Stellar Soroban Testnet.',
    icon: Cpu,
  },
  16: {
    buttonLabel: 'Register Test Super App',
    summary: 'Anchor a Super App mini-app registration manifest on Stellar Soroban Testnet.',
    icon: AppWindow,
  },
  17: {
    buttonLabel: 'Mint Test Metaverse Asset',
    summary: 'Issue 1 portable Metaverse test asset token (PiRC17NFT) on Stellar Soroban Testnet.',
    icon: Box,
  },
  18: {
    buttonLabel: 'Generate Test Quantum-Safe Key',
    summary: 'Anchor a Quantum-Safe public key rotation commitment on Stellar Soroban Testnet.',
    icon: KeyRound,
  },
  19: {
    buttonLabel: 'Mint 1 Pi Stable Test Token',
    summary: 'Mint 1 PiUSD collateralized stable test token on Stellar Soroban Testnet.',
    icon: Coins,
  },
  20: {
    buttonLabel: 'Publish Test Research Hash',
    summary: 'Commit a Decentralized Science (DeSci) SHA-256 research hash on Stellar Soroban Testnet.',
    icon: FlaskConical,
  },
};

interface ActionResult {
  txHash: string;
  explorerUrl: string;
  message: string;
  latestLedger: number;
  testnetPiBalance: number;
}

export function PiRCLayer2TestnetPanel({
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

  const cfg = LAYER2_ACTIONS[pircNumber];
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
      const res = await fetch('/api/testnet/pirc-layer2', {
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
