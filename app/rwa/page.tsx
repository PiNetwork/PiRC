'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Award, Building2 } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

const CATEGORY_LABELS: Record<string, string> = {
  'rwa-dubai-marina': 'Foreign Real Estate',
  'rwa-egypt-gold-mine': 'Gold Mine',
  'rwa-nile-solar-farm': 'Solar Farm',
  'rwa-napa-vineyard': 'Vineyard',
};

export default function RwaPage() {
  const { rwaAssets, buyRwa, balances } = useEcosystem();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="space-y-8 pb-6">
      {/* Top Banner */}
      <section className="rounded-xl border border-amber-400/40 bg-[#17130A] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>TESTNET ONLY - No Real Pi, No Real Value</span>
        </div>
        <span className="text-xs font-mono text-gray-300">
          PiRC-4 Fractional RWA · Demo Mode
        </span>
      </section>

      {/* Header */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
            <Building2 className="w-4 h-4" />
            <span>PiRC-4 RWA Tokenization Standard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            RWA Marketplace - Foreign Assets Only
          </h1>
          <p className="text-sm text-gray-400">
            Fractional sovereign assets across Foreign Real Estate, Gold Mine, Solar Farm, and Vineyard with Demo ownership certificates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-lg border border-white/10 bg-[#090B10] px-4 py-2.5 text-xs font-mono tabular-nums">
            <span className="text-gray-400">Demo Balance: </span>
            <span className="text-amber-300 font-semibold">
              {balances.PI.toLocaleString('en-US')} PI
            </span>
          </div>
          <Link
            href="/wallet"
            className="min-h-[44px] inline-flex items-center rounded-lg border border-white/15 bg-[#171C28] px-4 py-2 text-xs font-semibold text-gray-200 hover:border-amber-400/50 hover:text-white transition-colors whitespace-nowrap"
          >
            Open Wallet
          </Link>
        </div>
      </section>

      {notice && (
        <div
          role="alert"
          className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200 flex items-center justify-between gap-3"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-amber-300 hover:text-white underline underline-offset-4 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4 Foreign Asset Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rwaAssets.map((asset) => {
          const category = CATEGORY_LABELS[asset.id] ?? 'Foreign Real Estate';
          return (
            <article
              key={asset.id}
              className="rounded-xl border border-white/10 bg-[#11151E] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-[#171C28]">
                  <img
                    src={asset.image}
                    alt={`${category} - ${asset.name} in ${asset.country}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <div>
                      <div className="text-xs text-amber-300 font-semibold">
                        {category} · {asset.country}
                      </div>
                      <h2 className="text-lg font-bold text-white">{asset.name}</h2>
                    </div>
                    <div className="text-right font-mono tabular-nums text-emerald-400 font-bold text-sm">
                      {asset.apy}% APY
                    </div>
                  </div>
                </div>

                <div className="p-5 grid grid-cols-3 gap-3 text-sm border-b border-white/10">
                  <div>
                    <div className="text-xs text-gray-400">Fractional Tokens</div>
                    <div className="font-semibold text-white font-mono tabular-nums">
                      {asset.availableShares.toLocaleString('en-US')} /{' '}
                      {asset.totalShares.toLocaleString('en-US')}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">APY</div>
                    <div className="font-semibold text-emerald-400 font-mono tabular-nums">
                      {asset.apy}% APY
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Price in Pi</div>
                    <div className="font-semibold text-amber-300 font-mono tabular-nums">
                      {asset.pricePi} Pi
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-gray-300">
                  {asset.ownedShares > 0 && asset.certificateId ? (
                    <span className="inline-flex items-center gap-1.5 text-amber-300 font-mono">
                      <Award className="w-4 h-4 shrink-0" />
                      {asset.ownedShares} Fractional Tokens · {asset.certificateId}
                    </span>
                  ) : (
                    <span>Demo Only · PiRC-4 Ownership Certificate NFT</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const res = buyRwa(asset.id, 1);
                    setNotice(`TESTNET ONLY - Demo · ${category}: ${res.message}`);
                  }}
                  className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Buy Fractional (Demo only)
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
