'use client';

import React, { useState } from 'react';
import { PIRC_SPECS } from '@/lib/data';

export default function PircProtocolsPage() {
  const [selected, setSelected] = useState(PIRC_SPECS[0].num);
  const current = PIRC_SPECS.find((p) => p.num === selected) || PIRC_SPECS[0];

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">KOSASIH PiRC Protocol Layer (PiRC 1–10)</h1>
        <p className="text-sm text-gray-400">
          Author: KOSASIH · Open-source specifications in <code className="text-amber-300">/pirc/</code> with Stellar Soroban Rust WASM reference implementations.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-2">
          {PIRC_SPECS.map((spec) => (
            <button
              key={spec.num}
              onClick={() => setSelected(spec.num)}
              className={`min-h-[48px] w-full text-left rounded-lg border px-4 py-3 transition-colors ${
                selected === spec.num
                  ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-[#11151E] text-gray-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>{spec.num} · {spec.title}</span>
                <span className="text-xs font-mono text-gray-400">{spec.status}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-amber-300">
              {current.num}: {current.title}
            </h2>
            <span className="text-xs font-mono text-emerald-400">Status: {current.status}</span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{current.summary}</p>
          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 font-mono text-xs text-gray-300 space-y-1">
            <div>Author: KOSASIH</div>
            <div>Specification Doc: /pirc/{current.num}.md</div>
            <div>Rust Soroban Crate: /pirc/contracts/</div>
            <div>Runtime: Stellar Soroban Rust WASM + Pi Network Mainnet</div>
          </div>
        </div>
      </div>
    </div>
  );
}
