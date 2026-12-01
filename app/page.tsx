'use client';

import React from 'react';
import Link from 'next/link';
import { BrainCircuit, ShieldCheck, Cpu, Landmark } from 'lucide-react';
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

export default function HomePage() {
  const {
    authMode,
    username,
    loginWithPi,
    enterDemo,
    activeTab,
    setActiveTab,
    globalPaused,
    modeTab,
    setModeTab,
    connectTestnetWallet,
    testnetConnected,
    testnetLoading,
  } = useEcosystem();

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#11151E] via-[#0D1017] to-[#17120A] p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-medium text-amber-400">
              Runtime: Stellar Soroban Rust WASM + Pi Network Testnet (Mainnet Ready) · PiRC 1–50
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              The Super Intelligence Financial System for Pi Network. Built by KOSASIH for 100M+ Pioneers.
            </h1>
            <p className="text-base text-gray-300 max-w-2xl">
              Autonomous AI banking, foreign real-world asset ownership, instant cross-border remittances, and post-quantum security powered exclusively by Pi Auth.
            </p>

            <div className="space-y-2 pt-2">
              <div className="text-[11px] font-mono text-amber-300">
                TESTNET ONLY - No Real Pi, No Real Value
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={connectTestnetWallet}
                  disabled={testnetLoading}
                  className="min-h-[48px] rounded-lg border border-amber-400 bg-amber-500/20 px-5 py-3 text-sm font-semibold text-amber-200 hover:bg-amber-500/30 disabled:opacity-60 transition-colors"
                >
                  {testnetLoading
                    ? 'Connecting Pi Testnet...'
                    : testnetConnected
                      ? 'Pi Testnet Connected'
                      : 'Connect Pi Testnet Wallet'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={loginWithPi}
                  className="min-h-[48px] rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-black hover:bg-amber-400 transition-colors"
                >
                  {authMode === 'pi' ? `Connected: ${username}` : 'Launch App with Pi'}
                </button>
                <button
                  onClick={() => {
                    enterDemo();
                    setModeTab('demo');
                  }}
                  className="min-h-[48px] rounded-lg border border-amber-500/40 bg-[#171C28] px-6 py-3 text-sm font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors"
                >
                  {authMode === 'demo' ? 'Active Demo: @demo_user' : 'Try Demo as @demo_user'}
                </button>
                <PWAInstallButton />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-80">
            <Link
              href="/super-intelligence"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <BrainCircuit className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">Super Intelligence</div>
              <div className="text-xs text-gray-400 mt-0.5">5-Agent Consensus</div>
            </Link>
            <Link
              href="/hyper-intelligence"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <ShieldCheck className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">Hyper-Intelligence</div>
              <div className="text-xs text-gray-400 mt-0.5">Quantum & Self-Heal</div>
            </Link>
            <Link
              href="/autonomous-banking"
              className="rounded-xl border border-white/10 bg-[#11151E]/90 p-4 hover:border-amber-400/50 transition-colors"
            >
              <Landmark className="w-5 h-5 text-amber-400 mb-2" />
              <div className="text-sm font-semibold text-white">Pi-Nexus Banking</div>
              <div className="text-xs text-gray-400 mt-0.5">Auto-Loans & SmartTx</div>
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

        {globalPaused && (
          <div className="mt-4 rounded-lg border border-red-500/50 bg-red-500/15 px-4 py-3 text-sm font-medium text-red-200">
            Global Kill Switch Active — All transactions paused by Founder KOSASIH.
          </div>
        )}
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
            ? 'DEMO MODE - Not Real Balance - Not Real Pi ($57,094 Demo)'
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
    </div>
  );
}
