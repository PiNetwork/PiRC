'use client';

import React, { useState } from 'react';
import { useEcosystem } from '@/lib/ecosystem-context';
import { TOP_COPY_TRADERS } from '@/lib/data';

export function TradingCopyTab() {
  const { bot, startBot, stopBot, withdrawBotProfit, copiedTraders, toggleCopyTrader } = useEcosystem();
  const [allocAmt, setAllocAmt] = useState('100');
  const [msg, setMsg] = useState<string | null>(null);

  const botTiers = [
    { tier: 'Conservative' as const, monthly: '8%/mo', risk: 'Low Risk' },
    { tier: 'Balanced' as const, monthly: '15%/mo', risk: 'Medium Risk' },
    { tier: 'Aggressive' as const, monthly: '30%/mo', risk: 'High Risk' },
  ];

  return (
    <div className="space-y-8">
      {msg && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {msg}
        </div>
      )}

      {/* 24/7 Autonomous AI Trading Bots */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Autonomous AI Trading Bots (24/7)</h2>
            <p className="text-sm text-gray-400">Minimum 50 Pi · Live profit updates every 5 seconds</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-white/10 bg-[#171C28] px-4 py-2 text-sm font-mono tabular-nums">
              Active ({bot.tier}): <span className="text-emerald-400">+{bot.liveProfitPi.toFixed(4)} Pi</span>
            </div>
            <button
              onClick={() => {
                const p = withdrawBotProfit();
                setMsg(p > 0 ? `Withdrew +${p} Pi profit to main wallet.` : 'No profit to withdraw.');
              }}
              className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              Withdraw Profit
            </button>
            <button
              onClick={() => {
                stopBot();
                setMsg('AI Trading Bot stopped.');
              }}
              className="min-h-[48px] rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10"
            >
              Stop Bot
            </button>
          </div>
        </div>

        <div className="max-w-xs">
          <label className="block text-xs text-gray-400 mb-1">Bot Allocation (Min 50 Pi)</label>
          <input
            type="number"
            min="50"
            value={allocAmt}
            onChange={(e) => setAllocAmt(e.target.value)}
            className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {botTiers.map((t) => (
            <div key={t.tier} className="rounded-lg border border-white/10 bg-[#171C28] p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-white">{t.tier}</span>
                <span className="text-xs text-gray-400">{t.risk}</span>
              </div>
              <div className="text-2xl font-bold text-amber-400 tabular-nums">{t.monthly}</div>
              <button
                onClick={() => {
                  const res = startBot(t.tier, Number(allocAmt));
                  setMsg(res.message);
                }}
                className="min-h-[48px] w-full rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25"
              >
                Activate {t.tier}
              </button>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-400">
          Trading involves risk. Past performance does not guarantee future results.
        </p>
      </section>

      {/* Copy Trading Leaderboard */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <h3 className="text-xl font-bold text-white">Copy Trading Leaderboard</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TOP_COPY_TRADERS.map((tr) => {
            const copying = copiedTraders.includes(tr.handle);
            return (
              <div key={tr.handle} className="rounded-lg border border-white/10 bg-[#171C28] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{tr.handle}</span>
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">{tr.roi}</span>
                </div>
                <div className="text-xs text-gray-400">
                  {tr.strategy} · Win Rate {tr.winRate} · {tr.followers.toLocaleString('en-US')} copiers
                </div>
                <button
                  onClick={() => toggleCopyTrader(tr.handle)}
                  className={`min-h-[48px] w-full rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    copying
                      ? 'bg-emerald-600/25 border border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-500 text-black hover:bg-amber-400'
                  }`}
                >
                  {copying ? 'Copying Strategy' : 'Copy Trader'}
                </button>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-gray-400">
          Trading involves risk. Past performance does not guarantee future results.
        </p>
      </section>
    </div>
  );
}
