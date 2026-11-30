'use client';

import React, { useMemo, useState } from 'react';
import { PIRC_SPECS } from '@/lib/data';

type PircFilter = 'All' | '1-10' | '11-15' | '16-20' | '21-25' | 'Final' | 'Draft';

const FILTER_OPTIONS: PircFilter[] = ['All', '1-10', '11-15', '16-20', '21-25', 'Final', 'Draft'];

export default function PircProtocolsPage() {
  const [filter, setFilter] = useState<PircFilter>('All');
  const [selected, setSelected] = useState(PIRC_SPECS[0].num);

  const filteredSpecs = useMemo(() => {
    return PIRC_SPECS.filter((spec) => {
      if (filter === 'All') return true;
      if (filter === '1-10') return spec.number >= 1 && spec.number <= 10;
      if (filter === '11-15') return spec.number >= 11 && spec.number <= 15;
      if (filter === '16-20') return spec.number >= 16 && spec.number <= 20;
      if (filter === '21-25') return spec.number >= 21 && spec.number <= 25;
      if (filter === 'Final') return spec.status === 'Final';
      if (filter === 'Draft') return spec.status === 'Draft';
      return true;
    });
  }, [filter]);

  const current =
    filteredSpecs.find((p) => p.num === selected) ||
    filteredSpecs[0] ||
    PIRC_SPECS[0];

  const handleFilterChange = (nextFilter: PircFilter) => {
    setFilter(nextFilter);
    const nextList = PIRC_SPECS.filter((spec) => {
      if (nextFilter === 'All') return true;
      if (nextFilter === '1-10') return spec.number >= 1 && spec.number <= 10;
      if (nextFilter === '11-15') return spec.number >= 11 && spec.number <= 15;
      if (nextFilter === '16-20') return spec.number >= 16 && spec.number <= 20;
      if (nextFilter === '21-25') return spec.number >= 21 && spec.number <= 25;
      if (nextFilter === 'Final') return spec.status === 'Final';
      if (nextFilter === 'Draft') return spec.status === 'Draft';
      return true;
    });
    if (nextList.length > 0 && !nextList.some((s) => s.num === selected)) {
      setSelected(nextList[0].num);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-3">
        <div className="inline-flex items-center rounded-md border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-amber-300">
          GENESIS COMPLETE 1-25 🏆
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          KOSASIH PiRC Protocol Layer (PiRC 1-25) - GENESIS COMPLETE
        </h1>
        <p className="text-sm text-gray-400">
          Author: KOSASIH · Open-source specifications in <code className="text-amber-300">/pirc/</code> with Stellar Soroban Rust WASM reference implementations. Forked from PiNetwork/PiRC. 25 Protocols Complete.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => handleFilterChange(opt)}
              className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                filter === opt
                  ? 'border-amber-400 bg-amber-500 text-black'
                  : 'border-white/10 bg-[#171C28] text-gray-300 hover:border-amber-400/40 hover:text-white'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="space-y-2">
          {filteredSpecs.map((spec) => (
            <button
              key={spec.num}
              onClick={() => setSelected(spec.num)}
              className={`min-h-[48px] w-full text-left rounded-lg border px-4 py-3 transition-colors ${
                current.num === spec.num
                  ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-[#11151E] text-gray-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                <span>{spec.num} · {spec.title}</span>
                <span
                  className={`text-xs font-mono whitespace-nowrap shrink-0 ${
                    spec.status === 'Final'
                      ? 'text-emerald-400'
                      : spec.status === 'Review'
                        ? 'text-amber-300'
                        : 'text-gray-400'
                  }`}
                >
                  {spec.status}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5 lg:sticky lg:top-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <div className="text-xs font-mono text-gray-400">
                {current.num} · Author: KOSASIH
              </div>
              <h2 className="mt-1 text-xl font-bold text-amber-300">
                {current.num}: {current.title}
              </h2>
            </div>
            <span className="text-xs font-mono text-emerald-400 whitespace-nowrap shrink-0">
              Status: {current.status}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Abstract</h3>
            <p className="text-sm text-gray-200 leading-relaxed">{current.abstract}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">Specification</h3>
            <ul className="space-y-2 text-sm text-gray-300 list-disc pl-5 leading-relaxed">
              {current.specs.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 font-mono text-xs text-gray-300 space-y-1">
            <div>PiRC Number: {current.number}</div>
            <div>Author: KOSASIH</div>
            <div>Status: {current.status}</div>
            <div>Specification Doc: /{current.num}.md</div>
            <div>Reference Implementation: {current.referencePath}</div>
            <div>Runtime: Stellar Soroban Rust WASM + Pi Network Mainnet</div>
          </div>
        </div>
      </div>
    </div>
  );
}
