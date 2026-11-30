'use client';

import React, { useState } from 'react';
import { Coins, Store, Layers, Gift, ShieldCheck, Star } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';
import { StablecoinSymbol } from '@/lib/types';

export function GenesisSuperAppTab() {
  const {
    balances,
    ubiClaimedToday,
    ubiTreasuryPi,
    claimDailyUbi,
    miniApps,
    toggleMiniAppInstall,
    toggleMiniAppConsent,
    stablecoins,
    mintStablecoin,
    burnStablecoin,
    marketplaceAgents,
    buyMarketplaceAgent,
    rateMarketplaceAgent,
  } = useEcosystem();

  const [mintSymbol, setMintSymbol] = useState<StablecoinSymbol>('PiUSD');
  const [mintAmount, setMintAmount] = useState('50');
  const [appCategory, setAppCategory] = useState<string>('All');
  const [feedback, setFeedback] = useState<string | null>(null);

  const categories = ['All', 'Banking', 'Shop', 'Travel', 'Academy', 'Games'];
  const visibleApps =
    appCategory === 'All' ? miniApps : miniApps.filter((m) => m.category === appCategory);

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {feedback}
        </div>
      )}

      {/* PiRC-24 Daily UBI + PiRC-19 Global Stablecoins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-white">Universal Basic Income (PiRC-24)</h2>
            </div>
            <span className="text-xs font-mono text-emerald-400">KYC Level 2 · Anti-Sybil OK</span>
          </div>
          <p className="text-sm text-gray-400">
            Automated 1 Pi/day UBI funded by 10% Ecosystem fees + 5% DAO Treasury profit. Zero application required for verified active Pioneers.
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
              <div className="text-xs text-gray-400">UBI Treasury Balance</div>
              <div className="mt-1 text-lg font-bold text-white font-mono tabular-nums">
                {ubiTreasuryPi.toLocaleString('en-US')} Pi
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
              <div className="text-xs text-gray-400">Your Daily Claim</div>
              <div className="mt-1 text-lg font-bold text-amber-300 font-mono tabular-nums">
                {ubiClaimedToday ? 'Claimed Today' : '1.00 Pi Ready'}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              const res = claimDailyUbi();
              setFeedback(res.message);
            }}
            disabled={ubiClaimedToday}
            className={`min-h-[48px] w-full rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              ubiClaimedToday
                ? 'bg-[#171C28] border border-white/10 text-gray-400 cursor-not-allowed'
                : 'bg-amber-500 text-black hover:bg-amber-400'
            }`}
          >
            {ubiClaimedToday ? 'Daily UBI Settled (Next Cycle in 24h)' : 'Claim 1 Pi Daily UBI'}
          </button>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-white">Global Stablecoins (PiRC-19 · 100% PoR)</h2>
            </div>
            <span className="text-xs font-mono text-gray-400 tabular-nums">
              Available: {balances.PI.toLocaleString('en-US')} Pi
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {stablecoins.map((s) => (
              <div key={s.symbol} className="rounded-lg border border-white/10 bg-[#171C28] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">{s.symbol}</span>
                  <span className="font-mono text-emerald-400">±{(s.pegDeviationBps / 100).toFixed(2)}% peg</span>
                </div>
                <div className="mt-1 text-base font-bold text-white font-mono tabular-nums">
                  {s.balance.toLocaleString('en-US')}
                </div>
                <div className="text-[11px] text-gray-400">{s.pegLabel}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={mintSymbol}
              onChange={(e) => setMintSymbol(e.target.value as StablecoinSymbol)}
              className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
            >
              <option value="PiUSD">PiUSD (USD)</option>
              <option value="PiGOLD">PiGOLD (1g Gold)</option>
              <option value="PiEUR">PiEUR (EUR)</option>
              <option value="PiIDR">PiIDR (IDR)</option>
            </select>
            <input
              type="number"
              min="1"
              value={mintAmount}
              onChange={(e) => setMintAmount(e.target.value)}
              className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  const res = mintStablecoin(mintSymbol, Number(mintAmount));
                  setFeedback(res.message);
                }}
                className="min-h-[48px] rounded-lg bg-amber-500 px-3 text-xs font-semibold text-black hover:bg-amber-400"
              >
                Mint
              </button>
              <button
                onClick={() => {
                  const res = burnStablecoin(mintSymbol, Number(mintAmount));
                  setFeedback(res.message);
                }}
                className="min-h-[48px] rounded-lg border border-white/15 bg-[#171C28] px-3 text-xs font-semibold text-white hover:border-amber-400/50"
              >
                Burn
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* PiRC-16 Super App Mini-App Directory */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-xl font-bold text-white">Pi Super App Mini-Apps (PiRC-16 Single Auth)</h2>
              <p className="text-xs text-gray-400">
                One Pi Auth token & single Pi Wallet across all mini-apps with revocable Consent JSON permissions.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setAppCategory(cat)}
                className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  appCategory === cat
                    ? 'bg-amber-500 text-black'
                    : 'bg-[#171C28] text-gray-300 border border-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleApps.map((app) => (
            <div key={app.appId} className="rounded-lg border border-white/10 bg-[#171C28] p-4 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-white">{app.name}</h3>
                  <span className="text-xs font-mono text-emerald-400">Audit {app.auditScore}/100</span>
                </div>
                <div className="text-xs text-amber-300">
                  {app.category} · {app.developer}
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{app.description}</p>
                <div className="text-[11px] font-mono text-gray-400">
                  Consent ({app.dataType}): {app.consentAllowed ? 'ALLOWED' : 'REVOKED'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    toggleMiniAppInstall(app.appId);
                    setFeedback(
                      app.installed
                        ? `Uninstalled ${app.name} and invalidated Pi Auth session.`
                        : `Launched ${app.name} via Single Pi Auth!`
                    );
                  }}
                  className={`min-h-[42px] rounded-lg px-3 text-xs font-semibold ${
                    app.installed
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500 text-black hover:bg-amber-400'
                  }`}
                >
                  {app.installed ? 'Launch Ready' : 'Install Mini-App'}
                </button>
                <button
                  onClick={() => {
                    toggleMiniAppConsent(app.appId);
                    setFeedback(
                      app.consentAllowed
                        ? `Revoked data consent (${app.dataType}) for ${app.name}.`
                        : `Granted scoped data consent (${app.dataType}) for ${app.name}.`
                    );
                  }}
                  className="min-h-[42px] rounded-lg border border-white/15 px-3 text-xs font-medium text-gray-300 hover:text-white"
                >
                  {app.consentAllowed ? 'Revoke Consent' : 'Grant Consent'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PiRC-14 AI Agent Marketplace */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-xl font-bold text-white">Pi AI Marketplace (PiRC-14 · 80/10/10 Split)</h2>
              <p className="text-xs text-gray-400">
                Auto-split on-chain: 80% Developer · 10% Autonomous Treasury · 10% PiRC Ecosystem Fund.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            PiRC-18 Audited (&ge;70)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {marketplaceAgents.map((ag) => (
            <div key={ag.id} className="rounded-lg border border-white/10 bg-[#171C28] p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-white">{ag.name}</h3>
                  <span className="text-xs font-mono text-amber-300">{ag.agentType}</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{ag.description}</p>
                <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                  <span>{ag.developer} · Audit {ag.auditScore}/100</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-mono">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {ag.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const res = buyMarketplaceAgent(ag.id);
                    setFeedback(res.message);
                  }}
                  className={`min-h-[44px] flex-1 rounded-lg px-3 text-xs font-semibold ${
                    ag.installed
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500 text-black hover:bg-amber-400'
                  }`}
                >
                  {ag.installed ? 'Deployed to Wallet' : `Deploy (${ag.pricePi} Pi${ag.isSubscription ? '/mo' : ''})`}
                </button>
                <button
                  onClick={() => {
                    rateMarketplaceAgent(ag.id, 5);
                    setFeedback(`Submitted 5-star on-chain rating for ${ag.name}.`);
                  }}
                  className="min-h-[44px] rounded-lg border border-white/15 px-3 text-xs font-medium text-gray-300 hover:text-white"
                >
                  Rate 5★
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
