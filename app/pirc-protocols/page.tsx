'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Lock, Search, X } from 'lucide-react';
import { PIRC_SPECS, ASSET_RATES_USD, type PircSpecItem } from '@/lib/data';
import { useEcosystem } from '@/lib/ecosystem-context';
import { PiRC1TestnetPanel } from '@/components/PiRC1TestnetPanel';
import { PiRCLayer1TestnetPanel } from '@/components/PiRCLayer1TestnetPanel';
import { PiRCLayer2TestnetPanel } from '@/components/PiRCLayer2TestnetPanel';
import { PiRCEternalTestnetPanel } from '@/components/PiRCEternalTestnetPanel';

type PircFilter =
  | 'All'
  | '1-10'
  | '11-25'
  | '26-35 ULTIMATE'
  | '36-50 ETERNAL'
  | 'Final'
  | 'Draft';

const FILTER_OPTIONS: PircFilter[] = [
  'All',
  '1-10',
  '11-25',
  '26-35 ULTIMATE',
  '36-50 ETERNAL',
  'Final',
  'Draft',
];

const FIVE_LAYERS: { name: string; range: string; filter: PircFilter; firstNum: number; desc: string }[] = [
  {
    name: 'Layer 1 · Earth',
    range: 'PiRC 1-10',
    filter: '1-10',
    firstNum: 1,
    desc: 'Token · Subscriptions · Agents · RWA · Identity · Storage · ZK · DeFi · DAO',
  },
  {
    name: 'Layer 2 · Intelligence',
    range: 'PiRC 11-20',
    filter: '11-25',
    firstNum: 11,
    desc: 'Quantum Wallet · AI Marketplace · Treasury · Compute · Super App · Metaverse · Stablecoin · DeSci',
  },
  {
    name: 'Layer 3 · Genesis',
    range: 'PiRC 21-25',
    filter: '11-25',
    firstNum: 21,
    desc: 'AI Constitution · Quantum Internet · Energy · UBI · Education & Genesis Governance',
  },
  {
    name: 'Layer 4 · Ultimate',
    range: 'PiRC 26-35',
    filter: '26-35 ULTIMATE',
    firstNum: 26,
    desc: 'AGI OS · Neural Blockchain · Consciousness · Entanglement · Vault · Dream · Defense · Immortal',
  },
  {
    name: 'Layer 5 · Eternal',
    range: 'PiRC 36-50',
    filter: '36-50 ETERNAL',
    firstNum: 36,
    desc: 'Health · Edu · Energy · Food · DNA · Time · Multiverse · Translator · Peace · Omega (Final)',
  },
];

type PircCategoryFilter =
  | 'All'
  | 'Banking'
  | 'AI'
  | 'RWA'
  | 'Quantum'
  | 'DAO'
  | 'CBDC'
  | 'Identity';

const CATEGORY_FILTER_OPTIONS: PircCategoryFilter[] = [
  'All',
  'Banking',
  'AI',
  'RWA',
  'Quantum',
  'DAO',
  'CBDC',
  'Identity',
];

function getPircCategory(spec: PircSpecItem): Exclude<PircCategoryFilter, 'All'> {
  const num = spec.number;
  if ([9].includes(num)) return 'CBDC';
  if ([4, 23, 39].includes(num)) return 'RWA';
  if ([11, 22, 29, 30, 31, 40, 41, 47].includes(num)) return 'Quantum';
  if ([8, 15, 16, 17, 20, 34, 42].includes(num)) return 'Identity';
  if ([10, 25, 33, 45, 48, 50].includes(num)) return 'DAO';
  if ([1, 2, 5, 6, 7, 13, 19, 24, 38, 46].includes(num)) return 'Banking';
  return 'AI';
}

function getLayerLabel(num: number): string {
  if (num <= 10) return 'Layer 1 · Earth (1-10)';
  if (num <= 20) return 'Layer 2 · Intelligence (11-20)';
  if (num <= 25) return 'Layer 3 · Genesis (21-25)';
  if (num <= 35) return 'Layer 4 · Ultimate (26-35)';
  return 'Layer 5 · Eternal (36-50)';
}

export default function PircProtocolsPage() {
  const [filter, setFilter] = useState<PircFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<PircCategoryFilter>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(PIRC_SPECS[0].num);
  const [modalSpec, setModalSpec] = useState<PircSpecItem | null>(null);
  const {
    modeTab,
    setModeTab,
    connectTestnetWallet,
    testnetConnected,
    testnetLoading,
    enterDemo,
    authMode,
    balances,
    walletAddress,
    piScore,
  } = useEcosystem();

  const demoTotalUsd =
    balances.PI * ASSET_RATES_USD.PI +
    balances.USDT * ASSET_RATES_USD.USDT +
    balances.BTC * ASSET_RATES_USD.BTC +
    balances.ETH * ASSET_RATES_USD.ETH +
    balances.GOLD * ASSET_RATES_USD.GOLD;

  const filteredSpecs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PIRC_SPECS.filter((spec) => {
      if (filter === '1-10' && (spec.number < 1 || spec.number > 10)) return false;
      if (filter === '11-25' && (spec.number < 11 || spec.number > 25)) return false;
      if (filter === '26-35 ULTIMATE' && (spec.number < 26 || spec.number > 35)) return false;
      if (filter === '36-50 ETERNAL' && (spec.number < 36 || spec.number > 50)) return false;
      if (filter === 'Final' && spec.status !== 'Final') return false;
      if (filter === 'Draft' && spec.status !== 'Draft') return false;
      if (categoryFilter !== 'All' && getPircCategory(spec) !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        spec.num.toLowerCase().includes(q) ||
        String(spec.number).includes(q) ||
        spec.title.toLowerCase().includes(q) ||
        spec.abstract.toLowerCase().includes(q) ||
        spec.referencePath.toLowerCase().includes(q)
      );
    });
  }, [filter, categoryFilter, query]);

  const current =
    filteredSpecs.find((p) => p.num === selected) ||
    filteredSpecs[0] ||
    PIRC_SPECS[0];

  const handleFilterChange = (nextFilter: PircFilter) => {
    setFilter(nextFilter);
    const nextList = PIRC_SPECS.filter((spec) => {
      if (nextFilter === 'All') return true;
      if (nextFilter === '1-10') return spec.number >= 1 && spec.number <= 10;
      if (nextFilter === '11-25') return spec.number >= 11 && spec.number <= 25;
      if (nextFilter === '26-35 ULTIMATE') return spec.number >= 26 && spec.number <= 35;
      if (nextFilter === '36-50 ETERNAL') return spec.number >= 36 && spec.number <= 50;
      if (nextFilter === 'Final') return spec.status === 'Final';
      if (nextFilter === 'Draft') return spec.status === 'Draft';
      return true;
    });
    if (nextList.length > 0 && !nextList.some((s) => s.num === selected)) {
      setSelected(nextList[0].num);
    }
  };

  return (
    <div className="space-y-8 pb-6">
      {/* Top Banner */}
      <section className="rounded-xl border border-amber-400/40 bg-[#17130A] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-mono font-semibold text-amber-300">
          TESTNET ONLY - No Real Pi, No Real Value
        </div>
        <div className="text-xs font-mono text-gray-300">
          PiRC Protocols 1-50 · GENESIS ETERNAL 1-50 FROZEN
        </div>
      </section>

      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-md border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-amber-300">
            GENESIS ETERNAL 1-50 🏆 UNTOUCHABLE
          </div>
          <span className="text-xs font-mono text-amber-300">PiRC Protocols 1-50</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          KOSASIH PiRC Protocol Layer (PiRC 1-50) - GENESIS ETERNAL UNTOUCHABLE
        </h1>
        <p className="text-sm text-gray-400">
          Author: KOSASIH · 50 Protocols · From Pi to Eternity · Forked from PiNetwork/PiRC · Runtime: Stellar Soroban Rust WASM + Pi Network Testnet (Mainnet Ready)
        </p>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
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

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search PiRC by number or title..."
              className="w-full min-h-[40px] rounded-lg border border-white/15 bg-[#090B10] pl-9 pr-3 text-xs text-white placeholder:text-gray-500"
            />
          </div>
        </div>

        {/* Category Filter Buttons & Count */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_FILTER_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  const nextList = PIRC_SPECS.filter(
                    (s) => cat === 'All' || getPircCategory(s) === cat
                  );
                  if (nextList.length > 0 && !nextList.some((s) => s.num === selected)) {
                    setSelected(nextList[0].num);
                  }
                }}
                className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-[#090B10] text-gray-300 hover:border-amber-400/40 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="text-xs font-mono tabular-nums text-amber-300 whitespace-nowrap shrink-0">
            Showing {filteredSpecs.length} / {PIRC_SPECS.length} PiRC
          </div>
        </div>
      </section>

      {/* Five Layers Civilization Map */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {FIVE_LAYERS.map((layer) => (
          <button
            key={layer.name}
            onClick={() => {
              setFilter(layer.filter);
              setCategoryFilter('All');
              setQuery('');
              setSelected(`PiRC-${layer.firstNum}`);
            }}
            className="text-left rounded-lg border border-white/10 bg-[#11151E] p-3.5 hover:border-amber-400/40 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300">{layer.name}</span>
              <span className="text-[11px] font-mono text-gray-400">{layer.range}</span>
            </div>
            <div className="mt-1.5 text-[11px] text-gray-300 line-clamp-2">{layer.desc}</div>
          </button>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="space-y-2.5">
          {filteredSpecs.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-[#11151E] p-4 text-xs text-gray-400">
              No PiRC specifications match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredSpecs.map((spec) => {
              const isFinal = spec.status === 'Final';
              return (
                <div
                  key={spec.num}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelected(spec.num)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(spec.num);
                    }
                  }}
                  className={`min-h-[48px] w-full text-left rounded-lg border px-4 py-3 transition-colors space-y-1.5 cursor-pointer ${
                    current.num === spec.num
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : isFinal
                        ? 'border-amber-400/50 bg-[#17130A] text-amber-100 hover:border-amber-400'
                        : 'border-white/10 bg-[#11151E] text-gray-300 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                    <span>{spec.num} · {spec.title}</span>
                    <span
                      className={`text-xs font-mono whitespace-nowrap shrink-0 px-2 py-0.5 rounded ${
                        isFinal
                          ? 'border border-amber-400/60 bg-amber-500/20 text-amber-300 font-bold'
                          : 'border border-white/10 bg-white/5 text-gray-400'
                      }`}
                    >
                      {spec.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-amber-300/80">
                    <span>{getLayerLabel(spec.number)}</span>
                    <span className="text-gray-300">Category: {getPircCategory(spec)}</span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2 leading-snug">
                    {spec.abstract}
                  </p>
                  <div className="pt-1 flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-gray-400">Status: Frozen</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(spec.num);
                        setModeTab('demo');
                        setModalSpec(spec);
                      }}
                      className="rounded border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0"
                    >
                      View Detail
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5 lg:sticky lg:top-28">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <div className="text-xs font-mono text-gray-400">
                {current.num} · Author: KOSASIH · {getLayerLabel(current.number)}
              </div>
              <h2 className="mt-1 text-xl font-bold text-amber-300">
                {current.num}: {current.title}
              </h2>
            </div>
            <span
              className={`text-xs font-mono whitespace-nowrap shrink-0 px-2.5 py-1 rounded ${
                current.status === 'Final'
                  ? 'border border-amber-400/60 bg-amber-500/20 text-amber-300 font-bold'
                  : 'border border-white/15 bg-white/5 text-gray-300'
              }`}
            >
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
            <div className="rounded-lg border border-white/10 bg-[#090B10] p-3 text-xs text-gray-400">
              <span className="font-semibold text-amber-300">Five Layers Architecture:</span> Earth (1-10) · Intelligence (11-20) · Genesis (21-25) · Ultimate (26-35) · Eternal (36-50)
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 font-mono text-xs text-gray-300 space-y-1.5">
            <div>PiRC Number: {current.number}</div>
            <div>Author: KOSASIH</div>
            <div>Status: {current.status}</div>
            <div>Layer: {getLayerLabel(current.number)}</div>
            <div>Specification Doc: /{current.num}.md</div>
            <div>Reference Implementation: {current.referencePath}</div>
            <div>Runtime: Stellar Soroban Rust WASM + Pi Network Testnet (Mainnet Ready)</div>
            <div className="pt-1">
              <Link
                href={`https://github.com/KOSASIH/PiRC/blob/main/${current.num}.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                View {current.num}.md on GitHub KOSASIH/PiRC
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {current.num === 'PiRC-1' && (
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-amber-300">
                  TESTNET ONLY - No Real Pi, No Real Value
                </div>
                <div className="flex flex-col items-start gap-2">
                  <button
                    onClick={connectTestnetWallet}
                    disabled={testnetLoading}
                    className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 disabled:opacity-60 transition-colors"
                  >
                    {testnetLoading
                      ? 'Connecting Pi Testnet...'
                      : testnetConnected
                        ? 'Pi Testnet Connected'
                        : 'Connect Pi Testnet Wallet'}
                  </button>
                  <button
                    onClick={() => {
                      enterDemo();
                      setModeTab('demo');
                    }}
                    className="min-h-[44px] rounded-lg border border-amber-500/40 bg-[#171C28] px-5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors"
                  >
                    {authMode === 'demo' ? 'Active Demo: @demo_user' : 'Try Demo as @demo_user'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <button
                  onClick={() => setModeTab('demo')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'demo'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Demo
                </button>
                <span className="text-gray-600" aria-hidden="true">|</span>
                <button
                  onClick={() => setModeTab('testnet')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'testnet'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Testnet
                </button>
              </div>

              {modeTab === 'demo' ? (
                <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    DEMO MODE - Not Real Balance - Not Real Pi
                  </div>
                  <div className="text-xs text-gray-400">
                    User: @demo_user · Wallet: {walletAddress} · Pi Score: {piScore}/1000
                  </div>
                  <div className="text-xl font-bold text-white tabular-nums">
                    ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </div>
                  <div className="text-xs font-mono text-amber-300 tabular-nums">
                    {balances.PI.toLocaleString('en-US')} PI · Balance Demo
                  </div>
                </div>
              ) : (
                <PiRC1TestnetPanel />
              )}
            </div>
          )}

          {current.number >= 2 && current.number <= 10 && (
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-amber-300">
                  TESTNET ONLY - No Real Pi, No Real Value
                </div>
                <div className="flex flex-col items-start gap-2">
                  <button
                    onClick={connectTestnetWallet}
                    disabled={testnetLoading}
                    className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 disabled:opacity-60 transition-colors"
                  >
                    {testnetLoading
                      ? 'Connecting Pi Testnet...'
                      : testnetConnected
                        ? 'Pi Testnet Connected'
                        : 'Connect Pi Testnet Wallet'}
                  </button>
                  <button
                    onClick={() => {
                      enterDemo();
                      setModeTab('demo');
                    }}
                    className="min-h-[44px] rounded-lg border border-amber-500/40 bg-[#171C28] px-5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors"
                  >
                    {authMode === 'demo' ? 'Active Demo: @demo_user' : 'Try Demo as @demo_user'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <button
                  onClick={() => setModeTab('demo')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'demo'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Demo
                </button>
                <span className="text-gray-600" aria-hidden="true">|</span>
                <button
                  onClick={() => setModeTab('testnet')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'testnet'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Testnet
                </button>
              </div>

              {modeTab === 'demo' ? (
                <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    DEMO MODE - Not Real Balance - Not Real Pi
                  </div>
                  <div className="text-xs text-gray-400">
                    User: @demo_user · Wallet: {walletAddress} · Pi Score: {piScore}/1000
                  </div>
                  <div className="text-xl font-bold text-white tabular-nums">
                    ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </div>
                  <div className="text-xs font-mono text-amber-300 tabular-nums">
                    {balances.PI.toLocaleString('en-US')} PI · Balance Demo
                  </div>
                </div>
              ) : (
                <PiRCLayer1TestnetPanel
                  pircNumber={current.number}
                  pircTitle={current.title}
                />
              )}
            </div>
          )}

          {current.number >= 11 && current.number <= 20 && (
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-amber-300">
                  TESTNET ONLY - No Real Pi, No Real Value
                </div>
                <div className="flex flex-col items-start gap-2">
                  <button
                    onClick={connectTestnetWallet}
                    disabled={testnetLoading}
                    className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 disabled:opacity-60 transition-colors"
                  >
                    {testnetLoading
                      ? 'Connecting Pi Testnet...'
                      : testnetConnected
                        ? 'Pi Testnet Connected'
                        : 'Connect Pi Testnet Wallet'}
                  </button>
                  <button
                    onClick={() => {
                      enterDemo();
                      setModeTab('demo');
                    }}
                    className="min-h-[44px] rounded-lg border border-amber-500/40 bg-[#171C28] px-5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors"
                  >
                    {authMode === 'demo' ? 'Active Demo: @demo_user' : 'Try Demo as @demo_user'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <button
                  onClick={() => setModeTab('demo')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'demo'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Demo
                </button>
                <span className="text-gray-600" aria-hidden="true">|</span>
                <button
                  onClick={() => setModeTab('testnet')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'testnet'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Testnet
                </button>
              </div>

              {modeTab === 'demo' ? (
                <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    DEMO MODE - Not Real Balance - Not Real Pi
                  </div>
                  <div className="text-xs text-gray-400">
                    User: @demo_user · Wallet: {walletAddress} · Pi Score: {piScore}/1000
                  </div>
                  <div className="text-xl font-bold text-white tabular-nums">
                    ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </div>
                  <div className="text-xs font-mono text-amber-300 tabular-nums">
                    {balances.PI.toLocaleString('en-US')} PI · Balance Demo
                  </div>
                </div>
              ) : (
                <PiRCLayer2TestnetPanel
                  pircNumber={current.number}
                  pircTitle={current.title}
                />
              )}
            </div>
          )}

          {current.number >= 21 && current.number <= 49 && (
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-amber-300">
                  TESTNET ONLY - No Real Pi, No Real Value
                </div>
                <div className="flex flex-col items-start gap-2">
                  <button
                    onClick={connectTestnetWallet}
                    disabled={testnetLoading}
                    className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 disabled:opacity-60 transition-colors"
                  >
                    {testnetLoading
                      ? 'Connecting Pi Testnet...'
                      : testnetConnected
                        ? 'Pi Testnet Connected'
                        : 'Connect Pi Testnet Wallet'}
                  </button>
                  <button
                    onClick={() => {
                      enterDemo();
                      setModeTab('demo');
                    }}
                    className="min-h-[44px] rounded-lg border border-amber-500/40 bg-[#171C28] px-5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors"
                  >
                    {authMode === 'demo' ? 'Active Demo: @demo_user' : 'Try Demo as @demo_user'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                <button
                  onClick={() => setModeTab('demo')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'demo'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Demo
                </button>
                <span className="text-gray-600" aria-hidden="true">|</span>
                <button
                  onClick={() => setModeTab('testnet')}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                    modeTab === 'testnet'
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
                  }`}
                >
                  Testnet
                </button>
              </div>

              {modeTab === 'demo' ? (
                <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
                    DEMO MODE - Not Real Balance - Not Real Pi
                  </div>
                  <div className="text-xs text-gray-400">
                    User: @demo_user · Wallet: {walletAddress} · Pi Score: {piScore}/1000
                  </div>
                  <div className="text-xl font-bold text-white tabular-nums">
                    ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                  </div>
                  <div className="text-xs font-mono text-amber-300 tabular-nums">
                    {balances.PI.toLocaleString('en-US')} PI · Balance Demo
                  </div>
                </div>
              ) : (
                <PiRCEternalTestnetPanel
                  pircNumber={current.number}
                  pircTitle={current.title}
                />
              )}
            </div>
          )}

          {current.number === 50 && (
            <section className="rounded-xl border border-amber-400/50 bg-gradient-to-br from-[#1B1508] via-[#11151E] to-[#090B10] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/25 pb-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 rounded-md border border-amber-400/60 bg-amber-500/20 px-3 py-1 text-xs font-bold tracking-wide text-amber-300">
                    <Lock className="w-3.5 h-3.5" />
                    GENESIS LOCKED - Final Omega - No Further Mint
                  </div>
                  <h3 className="text-lg font-bold text-amber-300">
                    PiRC-50 Verified Civilization Genesis Proof (Stellar Soroban Testnet)
                  </h3>
                  <p className="text-xs text-gray-400">
                    Runtime: Stellar Soroban Rust WASM + Pi Network Testnet (Mainnet Ready) · Immutable Omega Seal
                  </p>
                </div>
                <span className="rounded-md border border-amber-400/60 bg-amber-500/20 px-3 py-1 text-xs font-mono font-bold text-amber-300">
                  Status: Final
                </span>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  3 Verified Genesis Anchor Hashes
                </div>

                {[
                  {
                    label: 'PiRC-1 Ecosystem Token Standard (Send Proof)',
                    hash: 'c4859952650fa7b5b4551ab3240108fa158297b23dc333fe96fef3f8408fdd3e',
                  },
                  {
                    label: 'PiRC-2 Subscription Smart Contract (Subscribe Proof)',
                    hash: '6df4a2906479c77a7cfd6d22e5f02b8ceb82abfcc7986db28167b5f627b3be46',
                  },
                  {
                    label: 'PiRC-11 Quantum Pi Wallet Standard (Quantum Proof)',
                    hash: 'a3738ac8c809d0ece6e51078c4acbcbe244db335bfda6c60cf88b8c03c0e075b',
                  },
                ].map((anchor) => (
                  <div
                    key={anchor.hash}
                    className="rounded-lg border border-amber-400/25 bg-[#090B10] p-3.5 space-y-1.5 font-mono text-xs"
                  >
                    <div className="text-amber-300 font-semibold">{anchor.label}</div>
                    <div className="break-all text-gray-200">{anchor.hash}</div>
                    <Link
                      href={`https://stellar.expert/explorer/testnet/tx/${anchor.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4"
                    >
                      View on Stellar Testnet Explorer
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-amber-400/20 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-amber-200/80">
                  GENESIS LOCKED - Final Omega - No Further Mint
                </span>
                <Link
                  href="https://github.com/KOSASIH/PiRC/blob/main/PiRC-50.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors"
                >
                  View PiRC-50.md on GitHub KOSASIH/PiRC
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>

      {modalSpec && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pirc-detail-modal-title"
          onClick={() => setModalSpec(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border border-amber-400/40 bg-[#11151E] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">
                    {modalSpec.num}
                  </span>
                  <span className="rounded border border-white/15 bg-[#090B10] px-2 py-0.5 text-gray-300">
                    Category: {getPircCategory(modalSpec)}
                  </span>
                  <span className="rounded border border-white/15 bg-[#090B10] px-2 py-0.5 text-gray-300">
                    Status: Frozen ({modalSpec.status})
                  </span>
                </div>
                <h2 id="pirc-detail-modal-title" className="text-xl font-bold text-white pt-1">
                  {modalSpec.num}: {modalSpec.title}
                </h2>
                <div className="text-xs font-mono text-gray-400">
                  {getLayerLabel(modalSpec.number)} · Demo Specification View
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalSpec(null)}
                aria-label="Close detail modal"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#090B10] text-gray-300 hover:border-amber-400/50 hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Abstract
              </h3>
              <p className="text-sm text-gray-200 leading-relaxed">{modalSpec.abstract}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Specification Summary
              </h3>
              <ul className="space-y-2 text-sm text-gray-300 list-disc pl-5 leading-relaxed">
                {modalSpec.specs.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-amber-400/30 bg-[#090B10] px-4 py-3 text-xs font-mono text-amber-200 flex flex-wrap items-center justify-between gap-2">
              <span>TESTNET ONLY - No Real Pi, No Real Value</span>
              <span>GENESIS ETERNAL 1-50 · FROZEN</span>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setModalSpec(null)}
                className="min-h-[44px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 transition-colors"
              >
                Close Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
