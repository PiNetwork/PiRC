'use client';

import React, { useState } from 'react';
import { useEcosystem } from '@/lib/ecosystem-context';
import { ASSET_RATES_USD } from '@/lib/data';
import { AssetSymbol } from '@/lib/types';

export function StakingExchangeTab() {
  const { balances, stakingPositions, stakePi, claimStakingRewards, swapAsset } = useEcosystem();
  const [stakeAmt, setStakeAmt] = useState('200');
  const [fromAsset, setFromAsset] = useState<AssetSymbol>('PI');
  const [toAsset, setToAsset] = useState<AssetSymbol>('USDT');
  const [swapAmt, setSwapAmt] = useState('100');
  const [feedback, setFeedback] = useState<string | null>(null);

  const totalRewards = stakingPositions.reduce((sum, s) => sum + s.accruedRewardPi, 0);
  const previewOut =
    fromAsset === toAsset
      ? Number(swapAmt) || 0
      : Number((((Number(swapAmt) || 0) * ASSET_RATES_USD[fromAsset] * 0.998) / ASSET_RATES_USD[toAsset]).toFixed(6));

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {feedback}
        </div>
      )}

      {/* Staking Section */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Pi Network Staking (Auto-Paid Every 24h)</h2>
            <p className="text-sm text-gray-400">Available: {balances.PI.toLocaleString('en-US')} PI</p>
          </div>
          <button
            onClick={() => {
              const claimed = claimStakingRewards();
              setFeedback(claimed > 0 ? `Claimed +${claimed} Pi staking rewards.` : 'No accrued rewards to claim yet.');
            }}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25"
          >
            Claim Rewards ({totalRewards.toFixed(4)} Pi)
          </button>
        </div>

        <div className="max-w-xs">
          <label className="block text-xs text-gray-400 mb-1">Stake Amount (Pi)</label>
          <input
            type="number"
            min="1"
            value={stakeAmt}
            onChange={(e) => setStakeAmt(e.target.value)}
            className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { days: 30 as const, apy: 5, label: 'Flexible 30 Days' },
            { days: 90 as const, apy: 12, label: 'Growth 90 Days' },
            { days: 365 as const, apy: 25, label: 'Sovereign 365 Days' },
          ].map((plan) => (
            <div key={plan.days} className="rounded-lg border border-white/10 bg-[#171C28] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="text-sm text-gray-400">{plan.label}</div>
                <div className="mt-1 text-3xl font-bold text-amber-400 tabular-nums">{plan.apy}% APY</div>
                <div className="mt-2 text-xs text-gray-400">24h auto-compounding via PiRC-7</div>
              </div>
              <button
                onClick={() => {
                  const res = stakePi(plan.days, Number(stakeAmt));
                  setFeedback(res.message);
                }}
                className="min-h-[48px] w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
              >
                Stake Now
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Live Multi-Asset Exchange */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">Exchange · Swap Pi & Global Assets</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">From</label>
              <select
                value={fromAsset}
                onChange={(e) => setFromAsset(e.target.value as AssetSymbol)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
              >
                <option value="PI">PI</option>
                <option value="USDT">USDT</option>
                <option value="BTC">BTC</option>
                <option value="ETH">ETH</option>
                <option value="GOLD">GOLD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">To</label>
              <select
                value={toAsset}
                onChange={(e) => setToAsset(e.target.value as AssetSymbol)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
              >
                <option value="USDT">USDT</option>
                <option value="PI">PI</option>
                <option value="BTC">BTC</option>
                <option value="ETH">ETH</option>
                <option value="GOLD">GOLD</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Amount ({fromAsset})</label>
            <input
              type="number"
              min="0.001"
              step="0.01"
              value={swapAmt}
              onChange={(e) => setSwapAmt(e.target.value)}
              className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
            />
          </div>

          <div className="rounded-lg border border-white/10 bg-[#171C28] p-3 text-sm flex justify-between">
            <span className="text-gray-400">Estimated Output</span>
            <span className="font-mono font-semibold text-amber-300 tabular-nums">
              {previewOut} {toAsset}
            </span>
          </div>

          <button
            onClick={() => {
              const res = swapAsset(fromAsset, toAsset, Number(swapAmt));
              setFeedback(res.message);
            }}
            className="min-h-[48px] w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            Execute Instant Swap
          </button>
        </div>

        {/* Live Market Chart */}
        <div className="rounded-lg border border-white/10 bg-[#090B10] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-white">PI / USDT Live Oracle Feed</span>
            <span className="text-sm font-mono font-bold text-emerald-400 tabular-nums">$1.85 (+4.2%)</span>
          </div>
          <svg viewBox="0 0 400 160" className="w-full h-44">
            <defs>
              <linearGradient id="piChartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 120 L40 112 L80 118 L120 96 L160 102 L200 78 L240 84 L280 56 L320 62 L360 36 L400 28 L400 160 L0 160 Z"
              fill="url(#piChartGrad)"
            />
            <polyline
              fill="none"
              stroke="#F5C451"
              strokeWidth="2.5"
              points="0,120 40,112 80,118 120,96 160,102 200,78 240,84 280,56 320,62 360,36 400,28"
            />
          </svg>
          <div className="mt-2 flex justify-between text-xs text-gray-500 font-mono">
            <span>24h Low: $1.74</span>
            <span>24h High: $1.89</span>
            <span>Gold: $2,680/oz</span>
          </div>
        </div>
      </section>
    </div>
  );
}
