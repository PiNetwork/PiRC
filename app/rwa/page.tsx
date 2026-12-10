'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Award, Building2, X } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

type RwaFilter = 'All' | 'Real Estate' | 'Gold Mine' | 'Solar Farm' | 'Vineyard';
type RwaSort = 'apy-highest' | 'price-lowest';

const RWA_FILTER_OPTIONS: RwaFilter[] = [
  'All',
  'Real Estate',
  'Gold Mine',
  'Solar Farm',
  'Vineyard',
];

const CATEGORY_MAP: Record<string, Exclude<RwaFilter, 'All'>> = {
  'rwa-dubai-marina': 'Real Estate',
  'rwa-egypt-gold-mine': 'Gold Mine',
  'rwa-nile-solar-farm': 'Solar Farm',
  'rwa-napa-vineyard': 'Vineyard',
};

const CATEGORY_DISPLAY_LABELS: Record<string, string> = {
  'rwa-dubai-marina': 'Foreign Real Estate',
  'rwa-egypt-gold-mine': 'Gold Mine',
  'rwa-nile-solar-farm': 'Solar Farm',
  'rwa-napa-vineyard': 'Vineyard',
};

const LEGAL_DOCS_HASHES: Record<string, string> = {
  'rwa-dubai-marina': '0x9f4a8c12d7e3b105a91f62e84b3c0d1f77a2e981c45b0f3e612d9a8e41c7b204',
  'rwa-egypt-gold-mine': '0x7c1b3e90a4f2d861c309e54b2a18f6d9e03c5a74b81f2d904e6a3c71b58d0219',
  'rwa-nile-solar-farm': '0x3e8d6a42b1c9f075d824a31e9c60b7f4a52d1e89c30b4f76a91e2d58c40f6312',
  'rwa-napa-vineyard': '0x5a2f9d71e4b8c306f192d47a8e35b0c6d24f9a18e73c6b50d18a4f29e67c3108',
};

const GRADIENT_CLASSES: Record<string, string> = {
  'rwa-dubai-marina': 'from-amber-500/35 via-[#1A2338] to-[#090B10]',
  'rwa-egypt-gold-mine': 'from-yellow-500/40 via-[#261D0B] to-[#090B10]',
  'rwa-nile-solar-farm': 'from-emerald-500/35 via-[#102624] to-[#090B10]',
  'rwa-napa-vineyard': 'from-rose-500/35 via-[#251324] to-[#090B10]',
};

export default function RwaPage() {
  const { rwaAssets, buyRwa, balances } = useEcosystem();
  const [notice, setNotice] = useState<string | null>(null);
  const [modalNotice, setModalNotice] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<RwaFilter>('All');
  const [sortBy, setSortBy] = useState<RwaSort>('apy-highest');
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  const visibleAssets = useMemo(() => {
    const filtered = rwaAssets.filter((asset) => {
      if (activeFilter === 'All') return true;
      return (CATEGORY_MAP[asset.id] ?? 'Real Estate') === activeFilter;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'apy-highest') return b.apy - a.apy;
      return a.pricePi - b.pricePi;
    });
  }, [rwaAssets, activeFilter, sortBy]);

  const currentSelectedAsset = selectedAssetId
    ? rwaAssets.find((a) => a.id === selectedAssetId) ?? null
    : null;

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

      {/* Filter & Sort Controls */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {RWA_FILTER_OPTIONS.map((filterOpt) => (
            <button
              key={filterOpt}
              type="button"
              onClick={() => setActiveFilter(filterOpt)}
              className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                activeFilter === filterOpt
                  ? 'border-amber-400 bg-amber-500 text-black'
                  : 'border-white/10 bg-[#090B10] text-gray-300 hover:border-amber-400/40 hover:text-white'
              }`}
            >
              {filterOpt}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-gray-400 mr-1">Sort:</span>
          <button
            type="button"
            onClick={() => setSortBy('apy-highest')}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
              sortBy === 'apy-highest'
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-white/10 bg-[#090B10] text-gray-300 hover:border-amber-400/40 hover:text-white'
            }`}
          >
            APY Highest
          </button>
          <button
            type="button"
            onClick={() => setSortBy('price-lowest')}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
              sortBy === 'price-lowest'
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-white/10 bg-[#090B10] text-gray-300 hover:border-amber-400/40 hover:text-white'
            }`}
          >
            Price Lowest
          </button>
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

      {/* Foreign Asset Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleAssets.map((asset) => {
          const category = CATEGORY_DISPLAY_LABELS[asset.id] ?? 'Foreign Real Estate';
          return (
            <article
              key={asset.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setModalNotice(null);
                setSelectedAssetId(asset.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setModalNotice(null);
                  setSelectedAssetId(asset.id);
                }
              }}
              className="rounded-xl border border-white/10 bg-[#11151E] hover:border-amber-400/50 transition-colors overflow-hidden flex flex-col justify-between cursor-pointer"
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
                    <span>Click card for Detail · PiRC-4 Certificate</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const res = buyRwa(asset.id, 1);
                    setNotice(`TESTNET ONLY - Demo - No Real Pi · ${category}: ${res.message}`);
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

      {/* RWA Asset Detail Modal */}
      {currentSelectedAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rwa-detail-modal-title"
          onClick={() => setSelectedAssetId(null)}
        >
          <div
            className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-xl border border-amber-400/40 bg-[#11151E] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="text-xs font-mono text-amber-300">
                  {CATEGORY_DISPLAY_LABELS[currentSelectedAsset.id] ?? 'Foreign Real Estate'} · PiRC-4 Asset Detail
                </div>
                <h2 id="rwa-detail-modal-title" className="mt-1 text-xl font-bold text-white">
                  {currentSelectedAsset.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssetId(null)}
                aria-label="Close RWA detail modal"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#090B10] text-gray-300 hover:border-amber-400/50 hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Placeholder Gradient Visual (No External Image) */}
            <div
              className={`rounded-xl border border-white/15 bg-gradient-to-br ${
                GRADIENT_CLASSES[currentSelectedAsset.id] ??
                'from-amber-500/35 via-[#1A2338] to-[#090B10]'
              } p-6 flex flex-col justify-between min-h-[150px]`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="rounded border border-amber-400/40 bg-black/40 px-2.5 py-1 text-amber-300">
                  Foreign Assets Only
                </span>
                <span className="rounded border border-emerald-400/40 bg-black/40 px-2.5 py-1 text-emerald-300 font-bold">
                  {currentSelectedAsset.apy}% APY
                </span>
              </div>
              <div className="pt-6">
                <div className="text-lg font-bold text-white">{currentSelectedAsset.name}</div>
                <div className="text-xs font-mono text-gray-300">
                  Location: {currentSelectedAsset.country} (Foreign Only)
                </div>
              </div>
            </div>

            {/* Asset Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5">
                <div className="text-xs text-gray-400">Location</div>
                <div className="mt-0.5 font-semibold text-white">
                  {currentSelectedAsset.country} (Foreign Only)
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5">
                <div className="text-xs text-gray-400">Total Tokens</div>
                <div className="mt-0.5 font-semibold font-mono tabular-nums text-white">
                  1,000,000
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5">
                <div className="text-xs text-gray-400">Price in Pi</div>
                <div className="mt-0.5 font-semibold font-mono tabular-nums text-amber-300">
                  {currentSelectedAsset.pricePi} Pi
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5">
                <div className="text-xs text-gray-400">APY</div>
                <div className="mt-0.5 font-semibold font-mono tabular-nums text-emerald-400">
                  {currentSelectedAsset.apy}% APY
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5 space-y-1 font-mono text-xs">
              <div className="text-gray-400">Legal Docs Hash (Demo)</div>
              <div className="break-all text-amber-300">
                {LEGAL_DOCS_HASHES[currentSelectedAsset.id] ??
                  '0x9f4a8c12d7e3b105a91f62e84b3c0d1f77a2e981c45b0f3e612d9a8e41c7b204'}
              </div>
            </div>

            {modalNotice && (
              <div
                role="alert"
                className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200"
              >
                {modalNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs font-mono text-gray-400">
                TESTNET ONLY - No Real Pi, No Real Value
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAssetId(null)}
                  className="min-h-[44px] rounded-lg border border-white/15 bg-[#090B10] px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = buyRwa(currentSelectedAsset.id, 1);
                    setModalNotice(
                      `TESTNET ONLY - Demo - No Real Pi (${res.message})`
                    );
                  }}
                  className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  Buy Fractional (Demo)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
