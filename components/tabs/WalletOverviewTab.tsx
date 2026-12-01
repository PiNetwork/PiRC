'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowDownLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';
import { ASSET_RATES_USD } from '@/lib/data';

export function WalletOverviewTab() {
  const {
    balances,
    walletAddress,
    piScore,
    transactions,
    sendPi,
    receivePi,
    withdrawExternal,
    stakePi,
    startBot,
    setActiveTab,
  } = useEcosystem();

  const [sendTo, setSendTo] = useState('@pioneer_alice');
  const [sendAmt, setSendAmt] = useState('25');
  const [withdrawAddr, setWithdrawAddr] = useState('GB7EXTWALLET9481PIONEERTESTNET');
  const [withdrawAmt, setWithdrawAmt] = useState('100');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const totalUsd =
    balances.PI * ASSET_RATES_USD.PI +
    balances.USDT * ASSET_RATES_USD.USDT +
    balances.BTC * ASSET_RATES_USD.BTC +
    balances.ETH * ASSET_RATES_USD.ETH +
    balances.GOLD * ASSET_RATES_USD.GOLD;

  return (
    <div className="space-y-8">
      {/* Portfolio Balance Grid */}
      <section className="rounded-xl border border-amber-500/20 bg-[#11151E] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="mb-1 text-[11px] font-mono uppercase tracking-wider text-amber-300">
              DEMO MODE - Not Real Balance - Not Real Pi
            </div>
            <p className="text-sm text-gray-400">Multi-Chain Sovereign Wallet · {walletAddress}</p>
            <h2 className="mt-1 text-3xl font-bold text-white tabular-nums">
              ${totalUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-amber-300 font-mono tabular-nums">
              PI SCORE: {piScore} / 1000
            </span>
            <button
              onClick={() => {
                receivePi(100);
                setStatusMsg('Received +100 Pi from Pi Network Testnet (Mainnet Ready) Demo ingress.');
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-500/40 px-4 py-2 text-sm font-medium text-amber-300 hover:bg-amber-500/10"
            >
              <ArrowDownLeft className="w-4 h-4" />
              Receive Pi
            </button>
            <button
              onClick={() => {
                const res = stakePi(90, 50);
                setStatusMsg(res.message);
              }}
              className="min-h-[48px] rounded-lg border border-white/15 bg-[#171C28] px-4 py-2 text-sm font-medium text-white hover:border-amber-400/50"
            >
              Stake Pi
            </button>
            <button
              onClick={() => {
                const res = startBot('Balanced', 50);
                setStatusMsg(res.message);
                setActiveTab('trading');
              }}
              className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              Start AI Bot
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {(
            [
              { sym: 'PI', label: 'Pi Network', val: balances.PI },
              { sym: 'USDT', label: 'Tether USD', val: balances.USDT },
              { sym: 'BTC', label: 'Bitcoin', val: balances.BTC },
              { sym: 'ETH', label: 'Ethereum', val: balances.ETH },
              { sym: 'GOLD', label: 'Tokenized Gold (oz)', val: balances.GOLD },
            ] as const
          ).map((item) => (
            <div key={item.sym} className="rounded-lg border border-white/10 bg-[#171C28] p-4">
              <div className="text-xs text-gray-400">{item.label}</div>
              <div className="mt-1 text-xl font-bold text-white font-mono tabular-nums">
                {item.val.toLocaleString('en-US', { maximumFractionDigits: 4 })} {item.sym}
              </div>
              <div className="mt-1 text-xs text-amber-400/90 tabular-nums">
                ≈ ${(item.val * ASSET_RATES_USD[item.sym]).toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </div>
            </div>
          ))}
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {statusMsg}
          </div>
        )}
      </section>

      {/* Send Pi + 100% Withdrawable External Wallet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white">Send Pi Instantly</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Recipient Pioneer Handle or Pi DID</label>
              <input
                value={sendTo}
                onChange={(e) => setSendTo(e.target.value)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Amount (Pi)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={sendAmt}
                onChange={(e) => setSendAmt(e.target.value)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
              />
            </div>
            <button
              onClick={() => {
                const res = sendPi(sendTo, Number(sendAmt));
                setStatusMsg(res.message);
              }}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              <ArrowUpRight className="w-4 h-4" />
              Send Pi
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-white">Withdraw to External Wallet</h3>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              100% Withdrawable
            </span>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">External Pi / Stellar / Multi-Chain Address</label>
              <input
                value={withdrawAddr}
                onChange={(e) => setWithdrawAddr(e.target.value)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Amount (Pi)</label>
                <input
                  type="number"
                  min="1"
                  value={withdrawAmt}
                  onChange={(e) => setWithdrawAmt(e.target.value)}
                  className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Network Fee</label>
                <div className="min-h-[48px] flex items-center rounded-lg border border-white/10 bg-[#171C28] px-3 text-sm text-gray-300 font-mono tabular-nums">
                  0.05 Pi
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                const res = withdrawExternal(withdrawAddr, Number(withdrawAmt));
                setStatusMsg(res.message);
              }}
              className="min-h-[48px] w-full rounded-lg border border-amber-500/50 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25"
            >
              Confirm Withdraw
            </button>
          </div>
        </section>
      </div>

      {/* Transaction History with Tx Hash & Explorer Link */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Transaction History & Explorer Proofs</h3>
          <span className="text-xs text-gray-400 tabular-nums">{transactions.length} settled records</span>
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
              {transactions.slice(0, 8).map((tx) => (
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
                  <td className="py-3 text-right text-xs text-gray-400 tabular-nums">{tx.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
