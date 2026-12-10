'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Building2,
  Copy,
  Cpu,
  ExternalLink,
  Landmark,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ASSET_RATES_USD } from '@/lib/data';
import { useEcosystem } from '@/lib/ecosystem-context';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { WalletOverviewTab } from '@/components/tabs/WalletOverviewTab';
import { StakingExchangeTab } from '@/components/tabs/StakingExchangeTab';
import { RwaMarketplaceTab } from '@/components/tabs/RwaMarketplaceTab';
import { TradingCopyTab } from '@/components/tabs/TradingCopyTab';
import { RemittanceCentralBankTab } from '@/components/tabs/RemittanceCentralBankTab';
import { DaoLaunchpadAcademyTab } from '@/components/tabs/DaoLaunchpadAcademyTab';
import { SecurityFounderTab } from '@/components/tabs/SecurityFounderTab';
import { GenesisSuperAppTab } from '@/components/tabs/GenesisSuperAppTab';
import { PiRC1TestnetPanel } from '@/components/PiRC1TestnetPanel';

const TABS = [
  { id: 'overview', label: 'Dashboard & Wallet' },
  { id: 'genesis', label: 'Super App, UBI & Stablecoins' },
  { id: 'staking', label: 'Staking & Exchange' },
  { id: 'rwa', label: 'RWA Marketplace' },
  { id: 'trading', label: 'AI Trading & Copy' },
  { id: 'remittance', label: 'Remittance & CBDC' },
  { id: 'dao', label: 'DAO, Launchpad & Academy' },
  { id: 'security', label: 'Security & Founder' },
];

const SHARE_URL = 'https://pi-rc-eight.vercel.app/';
const SHARE_TEXT =
  'KOSASIH PiRC - The Super Intelligence Financial System for Pi Network. 50 Protocols, 50/50 Build PASS, 6/6 Audit PASS, Genesis 1-50 Frozen Forever. TESTNET ONLY. Check: https://pi-rc-eight.vercel.app/';

export default function HomePage() {
  const [copyAlert, setCopyAlert] = useState<string | null>(null);
  const {
    balances,
    piScore,
    activeTab,
    setActiveTab,
    globalPaused,
    modeTab,
    setModeTab,
    connectTestnetWallet,
    testnetConnected,
    testnetLoading,
  } = useEcosystem();

  const demoTotalUsd =
    balances.PI * ASSET_RATES_USD.PI +
    balances.USDT * ASSET_RATES_USD.USDT +
    balances.BTC * ASSET_RATES_USD.BTC +
    balances.ETH * ASSET_RATES_USD.ETH +
    balances.GOLD * ASSET_RATES_USD.GOLD;

  return (
    <div className="space-y-8 pb-6">
      {/* Top Banner */}
      <section className="rounded-xl border border-amber-400/40 bg-[#17130A] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>TESTNET ONLY - No Real Pi, No Real Value</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-gray-300 tabular-nums">
          <span>
            Demo Balance:{' '}
            <strong className="text-amber-300">
              ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </strong>
          </span>
          <span className="text-gray-600">|</span>
          <span>
            Pi Score: <strong className="text-emerald-300">{piScore}/1000</strong>
          </span>
        </div>
      </section>

      {/* Hero Section */}
      <section className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#11151E] via-[#0D1017] to-[#17120A] p-6 sm:p-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-md border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-mono font-semibold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GENESIS ETERNAL 1-50 · FROZEN FOREVER</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white">
              KOSASIH PiRC
            </h1>
            <p className="text-xl sm:text-2xl font-semibold text-amber-300 leading-snug">
              The Super Intelligence Financial System for Pi Network
            </p>
            <p className="text-base text-gray-300 max-w-2xl leading-relaxed">
              Built by KOSASIH for 100M+ Pioneers. 50 Protocols. 50 Contracts. 1 Genesis. Frozen Forever.
            </p>

            {/* 2 Big Buttons + Optional PWA Install / Testnet Connect */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/wallet"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap"
              >
                <span>Launch App with Pi (Demo)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pirc-protocols"
                className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-500/45 bg-[#171C28] px-6 py-3 text-sm font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors whitespace-nowrap"
              >
                <span>View PiRC 1-50 (Demo)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={connectTestnetWallet}
                disabled={testnetLoading}
                className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-5 py-3 text-xs font-semibold text-gray-200 hover:border-amber-400/50 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {testnetLoading
                  ? 'Connecting Pi Testnet...'
                  : testnetConnected
                    ? 'Pi Testnet Connected'
                    : 'Connect Pi Testnet Wallet'}
              </button>
              <PWAInstallButton />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-80">
            <Link
              href="/ai"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <BrainCircuit className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">Super Intelligence</div>
              <div className="text-xs text-gray-400 mt-0.5">5-Agent Consensus</div>
            </Link>
            <Link
              href="/rwa"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <Building2 className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">RWA Marketplace</div>
              <div className="text-xs text-gray-400 mt-0.5">Foreign Assets Only</div>
            </Link>
            <Link
              href="/autonomous-banking"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <Landmark className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">Pi-Nexus Banking</div>
              <div className="text-xs text-gray-400 mt-0.5">Auto-Loans &amp; SmartTx</div>
            </Link>
            <Link
              href="/pirc-protocols"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <Cpu className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">PiRC 1–50</div>
              <div className="text-xs text-gray-400 mt-0.5">Soroban Rust WASM</div>
            </Link>
          </div>
        </div>

        {/* 3 Big Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/10 pt-6">
          <div className="rounded-xl border border-amber-400/30 bg-[#090B10] p-5">
            <div className="text-2xl sm:text-3xl font-bold text-amber-300 font-mono">
              50 PiRC
            </div>
            <div className="mt-1 text-sm text-gray-300">Protocols 1-50 Frozen</div>
          </div>
          <div className="rounded-xl border border-emerald-400/30 bg-[#090B10] p-5">
            <div className="text-2xl sm:text-3xl font-bold text-emerald-300 font-mono">
              50/50 Build
            </div>
            <div className="mt-1 text-sm text-gray-300">All Contracts PASS</div>
          </div>
          <div className="rounded-xl border border-emerald-400/30 bg-[#090B10] p-5">
            <div className="text-2xl sm:text-3xl font-bold text-emerald-300 font-mono">
              6/6 Audit
            </div>
            <div className="mt-1 text-sm text-gray-300">Hash Verified PASS</div>
          </div>
        </div>

        {globalPaused && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-200">
            Global Kill Switch Active — All transactions paused by Founder KOSASIH.
          </div>
        )}
      </section>

      {/* Section 1 - What is PiRC? (3 Cards) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white">What is PiRC?</h2>
          <span className="text-xs font-mono text-amber-300">Pi Request for Comments</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-2.5">
            <BrainCircuit className="w-6 h-6 text-amber-300" />
            <h3 className="text-lg font-bold text-white">Super Intelligence Banking</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              AI Bank yang jalan sendiri. 5 Agents, Voting 3/5, Kill Switch 1 Klik.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-2.5">
            <Building2 className="w-6 h-6 text-amber-300" />
            <h3 className="text-lg font-bold text-white">RWA Tokenization</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Beli pecahan aset luar negeri: Real Estate, Gold Mine, Solar Farm, Vineyard.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-2.5">
            <ShieldCheck className="w-6 h-6 text-amber-300" />
            <h3 className="text-lg font-bold text-white">Quantum Ready</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Dilithium + Kyber. Dompet tahan komputer kuantum.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2 - How It Works? (3 Steps) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white">How It Works?</h2>
          <span className="text-xs font-mono text-gray-400">3 Simple Steps (Demo)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-2">
            <h3 className="text-base font-bold text-amber-300">
              1. Connect Pi Wallet (Demo)
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Login pakai Pi Auth Demo, tanpa seed phrase asli.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-2">
            <h3 className="text-base font-bold text-amber-300">
              2. Explore PiRC 1-50
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Baca 50 protokol, semua Frozen, semua bisa diverifikasi.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-2">
            <h3 className="text-base font-bold text-amber-300">
              3. Try Demo
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Coba Wallet, RWA, AI Chat. Semua TESTNET ONLY, tanpa uang asli.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3 - Proof, Not Promise */}
      <section className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#1B1508] via-[#11151E] to-[#090B10] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
              <Lock className="w-4 h-4" />
              <span>Proof, Not Promise</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Genesis Eternal 1-50 - FROZEN - Ready for Pi Core Team Review, NOT YET Mainnet Live
            </h2>
            <p className="text-xs font-mono text-gray-400">
              No Promise of Profit. No Real Pi. Demo Only.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/audit"
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <span>View Audit Page</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://github.com/KOSASIH/PiRC"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#090B10] px-5 py-2.5 text-sm font-semibold text-gray-200 hover:border-amber-400/50 hover:text-white transition-colors whitespace-nowrap"
            >
              <span>View Repo on GitHub</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Mode Switcher: [ Demo ] | [ Testnet ] */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#11151E] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setModeTab('demo')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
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
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              modeTab === 'testnet'
                ? 'bg-amber-500 text-black'
                : 'border border-white/15 bg-[#171C28] text-gray-300 hover:text-white'
            }`}
          >
            Testnet
          </button>
        </div>
        <span className="text-xs font-mono text-gray-400">
          {modeTab === 'demo'
            ? `DEMO MODE - Not Real Balance - Not Real Pi ($${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })} Demo)`
            : 'TESTNET ONLY - No Real Pi, No Real Value'}
        </span>
      </div>

      {modeTab === 'testnet' ? (
        <PiRC1TestnetPanel />
      ) : (
        <>
          {/* Core Platform Module Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-black font-semibold'
                    : 'bg-[#11151E] text-gray-300 border border-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Tab Content */}
          {activeTab === 'overview' && <WalletOverviewTab />}
          {activeTab === 'genesis' && <GenesisSuperAppTab />}
          {activeTab === 'staking' && <StakingExchangeTab />}
          {activeTab === 'rwa' && <RwaMarketplaceTab />}
          {activeTab === 'trading' && <TradingCopyTab />}
          {activeTab === 'remittance' && <RemittanceCentralBankTab />}
          {activeTab === 'dao' && <DaoLaunchpadAcademyTab />}
          {activeTab === 'security' && <SecurityFounderTab />}
        </>
      )}

      {/* Share Section at bottom before BottomNav */}
      <section className="rounded-2xl border border-amber-400/35 bg-[#11151E] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
            <Share2 className="w-4 h-4" />
            <span>Community Outreach</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Share PiRC to 100M+ Pioneers
          </h2>
          <p className="text-sm text-gray-300">
            Bantu sebarkan PiRC. TESTNET ONLY - No Real Pi, No Real Value.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors whitespace-nowrap"
          >
            <span>Share to WhatsApp (Demo)</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#090B10] px-5 py-2.5 text-sm font-semibold text-gray-200 hover:border-amber-400/50 hover:text-white transition-colors whitespace-nowrap"
          >
            <span>Share to X (Demo)</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={async () => {
              try {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  await navigator.clipboard.writeText(SHARE_URL);
                }
              } catch {
                // Fallback still shows confirmation in sandboxed iframe
              }
              setCopyAlert('Link Copied! ✅');
            }}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Link (Demo)</span>
          </button>
        </div>

        {copyAlert && (
          <div
            role="alert"
            className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-xs font-mono text-emerald-200 flex items-center justify-between gap-3"
          >
            <span>{copyAlert}</span>
            <button
              type="button"
              onClick={() => setCopyAlert(null)}
              className="text-emerald-300 hover:text-white underline underline-offset-4 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <p className="text-xs text-gray-400 font-mono">
          Tip: Di HP Android, klik Menu (3 titik) &gt; Add to Home Screen / Install App untuk install PiRC jadi App.
        </p>
      </section>
    </div>
  );
}
