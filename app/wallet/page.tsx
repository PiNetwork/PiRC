'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';
import { ASSET_RATES_USD } from '@/lib/data';

export default function WalletPage() {
  const {
    balances,
    walletAddress,
    piScore,
    transactions,
    sendPi,
    receivePi,
    swapAsset,
  } = useEcosystem();

  const [demoAlert, setDemoAlert] = useState<string | null>(null);

  const demoTotalUsd =
    balances.PI * ASSET_RATES_USD.PI +
    balances.USDT * ASSET_RATES_USD.USDT +
    balances.BTC * ASSET_RATES_USD.BTC +
    balances.ETH * ASSET_RATES_USD.ETH +
    balances.GOLD * ASSET_RATES_USD.GOLD;

  const assetCards = [
    {
      symbol: 'PI' as const,
      name: 'Pi Network',
      amount: balances.PI,
      maxDecimals: 2,
    },
    {
      symbol: 'USDT' as const,
      name: 'Tether USD',
      amount: balances.USDT,
      maxDecimals: 2,
    },
    {
      symbol: 'BTC' as const,
      name: 'Bitcoin',
      amount: balances.BTC,
      maxDecimals: 4,
    },
    {
      symbol: 'ETH' as const,
      name: 'Ethereum',
      amount: balances.ETH,
      maxDecimals: 4,
    },
  ];

  const handleSendDemo = () => {
    const res = sendPi('@pioneer_alice', 10);
    setDemoAlert(`TESTNET ONLY - Demo · Send: ${res.message}`);
  };

  const handleReceiveDemo = () => {
    receivePi(25);
    setDemoAlert('TESTNET ONLY - Demo · Receive: Credited +25 PI (Demo balance only).');
  };

  const handleSwapDemo = () => {
    const res = swapAsset('PI', 'USDT', 10);
    setDemoAlert(`TESTNET ONLY - Demo · Swap: ${res.message}`);
  };

  return (
    <div className="space-y-8 pb-6">
      {/* Top Banner */}
      <section className="rounded-xl border border-amber-400/40 bg-[#17130A] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>TESTNET ONLY - No Real Pi, No Real Value</span>
        </div>
        <span className="text-xs font-mono text-gray-300">
          GENESIS ETERNAL 1-50 · FROZEN
        </span>
      </section>

      {/* Wallet Header & Summary */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
              <Wallet className="w-4 h-4" />
              <span>DEMO MODE - Not Real Balance - Not Real Pi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Multi-Chain Sovereign Wallet
            </h1>
            <p className="text-xs font-mono text-gray-400 break-all">
              Address: {walletAddress}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-lg border border-white/10 bg-[#090B10] px-4 py-3">
              <div className="text-xs text-gray-400">Demo Balance</div>
              <div className="text-2xl font-bold text-white font-mono tabular-nums">
                ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-[#090B10] px-4 py-3">
              <div className="text-xs text-gray-400">Pi Score</div>
              <div className="text-2xl font-bold text-amber-300 font-mono tabular-nums">
                {piScore}/1000
              </div>
            </div>
          </div>
        </div>

        {/* Asset Balances Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {assetCards.map((asset) => (
            <div
              key={asset.symbol}
              className="rounded-lg border border-white/10 bg-[#171C28] p-4 space-y-1.5"
            >
              <div className="text-xs text-gray-400">{asset.name}</div>
              <div className="text-xl font-bold text-white font-mono tabular-nums">
                {asset.amount.toLocaleString('en-US', {
                  maximumFractionDigits: asset.maxDecimals,
                })}{' '}
                {asset.symbol}
              </div>
              <div className="text-xs text-amber-300 font-mono tabular-nums">
                ≈ $
                {(asset.amount * ASSET_RATES_USD[asset.symbol]).toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                })}{' '}
                USD
              </div>
            </div>
          ))}
        </div>

        {/* Demo Actions */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-gray-400">
              Demo Actions (Simulated local state only · Non-custodial)
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              Quantum &amp; Pi Auth Ready
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSendDemo}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowUpRight className="w-4 h-4" />
              Send
            </button>

            <button
              type="button"
              onClick={handleReceiveDemo}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#171C28] px-5 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowDownLeft className="w-4 h-4" />
              Receive
            </button>

            <button
              type="button"
              onClick={handleSwapDemo}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#171C28] px-5 py-2.5 text-sm font-semibold text-white hover:border-amber-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
              Swap
            </button>
          </div>

          {demoAlert && (
            <div
              role="alert"
              className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200 flex items-center justify-between gap-3"
            >
              <span>{demoAlert}</span>
              <button
                type="button"
                onClick={() => setDemoAlert(null)}
                className="text-amber-300 hover:text-white underline underline-offset-4 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Transaction History */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">
            Demo Transaction Ledger
          </h2>
          <div className="flex items-center gap-4 text-xs">
            <Link
              href="/rwa"
              className="text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Open RWA Marketplace
            </Link>
            <Link
              href="/pirc-protocols"
              className="text-gray-300 hover:text-white underline underline-offset-4"
            >
              PiRC 1-50
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-gray-400">
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Counterparty</th>
                <th className="py-2.5 pr-4 text-right">Amount</th>
                <th className="py-2.5 pr-4">Tx Hash</th>
                <th className="py-2.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.slice(0, 6).map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-medium text-amber-300">{tx.type}</td>
                  <td className="py-3 pr-4 text-gray-200">{tx.counterparty}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums text-white">
                    {tx.amount.toLocaleString('en-US')} {tx.asset}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs">
                    <Link
                      href={tx.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-amber-400 hover:underline"
                    >
                      {tx.txHash.slice(0, 12)}...{tx.txHash.slice(-6)}
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                  <td className="py-3 text-right text-xs text-gray-400 tabular-nums">
                    {tx.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
