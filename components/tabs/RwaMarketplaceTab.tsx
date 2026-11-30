'use client';

import React, { useState } from 'react';
import { Award } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export function RwaMarketplaceTab() {
  const { rwaAssets, buyRwa } = useEcosystem();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-white">Real World Asset Marketplace (Foreign Only)</h2>
          <p className="text-sm text-gray-400">
            Fractional sovereign assets tokenized under PiRC-4 with Pi KYC verification and Ownership Certificate NFTs.
          </p>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rwaAssets.map((asset) => (
          <article
            key={asset.id}
            className="rounded-xl border border-white/10 bg-[#11151E] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[4/3] w-full bg-[#171C28]">
                <img
                  src={asset.image}
                  alt={`${asset.name} in ${asset.country}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-xs text-amber-300 font-medium">{asset.country}</div>
                    <h3 className="text-lg font-bold text-white">{asset.name}</h3>
                  </div>
                  <div className="text-right font-mono tabular-nums text-emerald-400 font-bold text-sm">
                    {asset.apy}% APY
                  </div>
                </div>
              </div>

              <div className="p-5 grid grid-cols-3 gap-3 text-sm border-b border-white/10">
                <div>
                  <div className="text-xs text-gray-400">Asset Valuation</div>
                  <div className="font-semibold text-white tabular-nums">
                    ${(asset.valuationUsd / 1_000_000).toFixed(1)}M
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Share Price</div>
                  <div className="font-semibold text-amber-300 font-mono tabular-nums">{asset.pricePi} Pi</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Available</div>
                  <div className="font-semibold text-white font-mono tabular-nums">
                    {asset.availableShares.toLocaleString('en-US')}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-gray-300">
                {asset.ownedShares > 0 && asset.certificateId ? (
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-mono">
                    <Award className="w-4 h-4" />
                    {asset.ownedShares} shares · {asset.certificateId}
                  </span>
                ) : (
                  <span>Includes PiRC-4 Ownership Certificate NFT</span>
                )}
              </div>
              <button
                onClick={() => {
                  const res = buyRwa(asset.id, 1);
                  setNotice(res.message);
                }}
                className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 whitespace-nowrap shrink-0"
              >
                Buy Fractional RWA
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
