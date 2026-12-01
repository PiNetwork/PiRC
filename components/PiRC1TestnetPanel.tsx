'use client';

import React from 'react';
import Link from 'next/link';
import { Coins, ExternalLink, Loader2, Send, Wallet } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export function PiRC1TestnetPanel() {
  const {
    testnetConnected,
    testnetLoading,
    testnetNetworkLabel,
    testnetWalletAddress,
    testnetDestAddress,
    testnetPiBalance,
    testnetPiRC1Balance,
    testnetLatestLedger,
    testnetTxHash,
    testnetExplorerUrl,
    testnetStatusMsg,
    testnetError,
    connectTestnetWallet,
    mintPiRC1Testnet,
    sendPiRC1Testnet,
  } = useEcosystem();

  return (
    <section className="rounded-xl border border-amber-500/30 bg-[#11151E] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
            TESTNET ONLY - No Real Pi, No Real Value
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            PiRC-1 Ecosystem Token Standard — Stellar Soroban Testnet
          </h2>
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
              Soroban Testnet Ledger #{testnetLatestLedger.toLocaleString('en-US')}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-1">
            <div className="text-xs text-gray-400">Connected Testnet Wallet</div>
            <div className="text-xs font-mono text-amber-300 break-all">
              {testnetWalletAddress}
            </div>
            {testnetDestAddress && (
              <div className="text-[11px] font-mono text-gray-500 truncate">
                Test Recipient: {testnetDestAddress}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-1">
            <div className="text-xs text-gray-400">Saldo Testnet Pi &amp; PiRC-1</div>
            <div className="text-lg font-bold font-mono text-white tabular-nums">
              {testnetPiBalance.toLocaleString('en-US', { maximumFractionDigits: 4 })} Testnet Pi
            </div>
            <div className="text-xs font-mono text-amber-300 tabular-nums">
              {testnetPiRC1Balance.toLocaleString('en-US', { maximumFractionDigits: 4 })} PiRC-1 Test Token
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
        <div className="text-[11px] font-mono text-amber-300">
          TESTNET ONLY - No Real Pi, No Real Value
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={mintPiRC1Testnet}
            disabled={testnetLoading || !testnetConnected}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/15 px-5 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition-colors"
          >
            {testnetLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Coins className="w-4 h-4" />}
            Mint 1 PiRC-1 Test Token
          </button>

          <button
            onClick={sendPiRC1Testnet}
            disabled={testnetLoading || !testnetConnected}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#171C28] px-5 py-2.5 text-sm font-semibold text-white hover:border-amber-400/50 disabled:opacity-50 transition-colors"
          >
            {testnetLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Send 1 PiRC-1 to Test Address
          </button>
        </div>
      </div>

      {testnetStatusMsg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-2">
          <div className="font-medium">{testnetStatusMsg}</div>
          {testnetTxHash && testnetExplorerUrl && (
            <div className="font-mono space-y-1 pt-1 border-t border-emerald-500/20">
              <div className="break-all text-gray-200">
                Transaction Hash: <span className="text-amber-300">{testnetTxHash}</span>
              </div>
              <Link
                href={testnetExplorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4 font-semibold"
              >
                View on Stellar Testnet Explorer
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {testnetError && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {testnetError}
        </div>
      )}
    </section>
  );
}
