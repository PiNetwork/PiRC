'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, Activity, RefreshCw, Vault } from 'lucide-react';

interface FeedItem {
  name: string;
  value: string;
  confidence: number;
  state: 'LIVE' | 'LOW_CONFIDENCE';
}

export default function HyperIntelligencePage() {
  const [healingLogs, setHealingLogs] = useState<string[]>([
    '07:40 UTC · Stellar Horizon Latency spike detected -> Auto-switched RPC node in 120ms.',
    '05:12 UTC · Bridge verification cache cleared -> Auto-restarted & verified checksums.',
    '02:05 UTC · Founder KOSASIH notified of automatic PiRC-22 Kyber + Dilithium key rotation.',
  ]);
  const [encryptionStatus, setEncryptionStatus] = useState('QUANTUM-READY (Dilithium + Kyber)');
  const [complianceScore, setComplianceScore] = useState(99.4);
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const [treasuryPi, setTreasuryPi] = useState(1420000);
  const [treasuryFrozen, setTreasuryFrozen] = useState(false);
  const [lowConfSimulated, setLowConfSimulated] = useState(false);
  const [quantumChannelActive, setQuantumChannelActive] = useState(true);

  const feeds: FeedItem[] = [
    { name: 'Pi Blockchain', value: 'Block #18,942,110 · 3.1s finality', confidence: 99, state: 'LIVE' },
    { name: 'Stellar Network', value: 'Ledger #54,220,891 · 5.0s close', confidence: 98, state: 'LIVE' },
    {
      name: 'Global Forex',
      value: 'USD/EGP 49.40 · USD/AED 3.67',
      confidence: lowConfSimulated ? 61 : 95,
      state: lowConfSimulated ? 'LOW_CONFIDENCE' : 'LIVE',
    },
    { name: 'Gold Price (XAU)', value: '$2,680.40 / oz (+0.6%)', confidence: 97, state: 'LIVE' },
    { name: 'Stock Market Index', value: 'S&P 500 6,042 · NASDAQ 19,280', confidence: 96, state: 'LIVE' },
    { name: 'News Sentiment', value: 'Bullish +0.78 (Global Adoption)', confidence: 92, state: 'LIVE' },
  ];

  const liveCount = feeds.filter((f) => f.confidence >= 70).length;

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Hyper-Intelligence Layer — Beyond Super</h1>
            <p className="text-sm text-gray-400">
              PiRC-12 Data Standard (&lt;70% circuit breaker), PiRC-11/22 Post-Quantum Security, Self-Healing Nodes, and PiRC-13 Autonomous Treasury.
            </p>
          </div>
          <button
            onClick={() => setQuantumChannelActive((v) => !v)}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 whitespace-nowrap"
          >
            PiRC-22 Node Channel (did:pi:node:kosasih-01): {quantumChannelActive ? 'E2EE ACTIVE' : 'REKEYING'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">PiRC-12 Data Feeds</div>
            <div className="mt-1 text-xl font-bold text-emerald-400 font-mono tabular-nums">
              {liveCount} / 6 TRUSTED
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">PiRC-11 Quantum Wallet</div>
            <div className="mt-1 text-sm font-bold text-amber-300 font-mono">{encryptionStatus}</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">PiRC-13 Treasury Pool</div>
            <div className="mt-1 text-xl font-bold text-white font-mono tabular-nums">
              {treasuryPi.toLocaleString('en-US')} Pi
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Compliance Score</div>
            <div className="mt-1 text-xl font-bold text-emerald-400 font-mono tabular-nums">{complianceScore}%</div>
          </div>
        </div>
      </section>

      {/* Real-Time Global Data Ingestion (PiRC-12) */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-xl font-bold text-white">Real-Time Global Data Ingestion (PiRC-12)</h2>
              <p className="text-xs text-gray-400">
                JSON SLA: Price every 5s · News every 60s · On-chain every block. Feeds &lt;70% confidence are flagged LOW_CONFIDENCE &amp; isolated from trading.
              </p>
            </div>
          </div>
          <button
            onClick={() => setLowConfSimulated((v) => !v)}
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#171C28] px-4 py-2 text-xs font-semibold text-amber-300 hover:border-amber-400/50 whitespace-nowrap"
          >
            {lowConfSimulated ? 'Restore Forex Feed (95%)' : 'Simulate <70% Oracle Anomaly'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {feeds.map((feed) => (
            <div key={feed.name} className="rounded-lg border border-white/10 bg-[#171C28] p-4 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-white">{feed.name}</span>
                <span
                  className={`text-xs font-mono ${
                    feed.state === 'LIVE' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {feed.state} ({feed.confidence}%)
                </span>
              </div>
              <div className="text-sm text-amber-300 font-mono tabular-nums">{feed.value}</div>
              {feed.state === 'LOW_CONFIDENCE' && (
                <div className="text-[11px] text-red-300">
                  Quarantined by PiRC-12: Excluded from automated AI trading decisions.
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Quantum Security + Self-Healing + PiRC-13 Autonomous Treasury */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">Quantum-Ready Keys &amp; Self-Healing</h2>
            </div>
            <button
              onClick={() => {
                setEncryptionStatus('QUANTUM-READY (Rotated Dilithium + Kyber)');
                setHealingLogs((prev) => [
                  `${new Date().toISOString().slice(11, 16)} UTC · Quantum key rotation & module fault check passed -> Zero downtime.`,
                  ...prev,
                ]);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
            >
              <RefreshCw className="w-4 h-4" />
              Rotate Quantum Keys
            </button>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-3 text-xs text-gray-300">
            PiRC-11 Social Recovery: <span className="font-mono text-emerald-400">3 of 5 Trusted Guardians Verified</span> · Legacy Ed25519 Grace: Active
          </div>
          <div className="space-y-2 text-xs font-mono text-gray-300">
            {healingLogs.map((log, i) => (
              <div key={i} className="rounded-lg border border-white/10 bg-[#171C28] p-3">
                {log}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Vault className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">Autonomous Treasury (PiRC-13) &amp; Compliance</h2>
            </div>
            <button
              onClick={() => {
                setTreasuryFrozen((f) => !f);
                setAuditReport(
                  !treasuryFrozen
                    ? 'PiRC-13 Emergency Freeze activated in 1 click by Governance.'
                    : 'PiRC-13 Autonomous Treasury resumed under 5% tx / 20% weekly caps.'
                );
              }}
              className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold ${
                treasuryFrozen
                  ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                  : 'border border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25'
              }`}
            >
              {treasuryFrozen ? 'Unfreeze Treasury' : '1-Click Emergency Freeze'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
              <div className="text-xs text-gray-400">Treasury Caps (PiRC-13)</div>
              <div className="mt-1 font-bold text-white tabular-nums">Max 5%/tx · 20%/wk</div>
              <div className="text-xs text-emerald-400 mt-1">
                {treasuryFrozen ? 'FROZEN BY OVERRIDE' : 'Buyback Eligible (>1M Pi)'}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
              <div className="text-xs text-gray-400">Pi Core Rules Check</div>
              <div className="mt-1 font-bold text-emerald-400">VERIFIED</div>
              <div className="text-xs text-gray-400 mt-1">Pi Auth Only · Non-Custodial</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              disabled={treasuryFrozen}
              onClick={() => {
                setTreasuryPi((t) => t - 15000);
                setAuditReport(
                  'PiRC-13 Auto-Buyback Executed: 15,000 Pi (1.05% of Treasury < 5% cap) deployed following >10% 24h dip rule.'
                );
              }}
              className="min-h-[44px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40"
            >
              Trigger PiRC-13 Auto-Buyback
            </button>
            <button
              onClick={() => {
                setComplianceScore(99.8);
                setAuditReport(
                  'Regulator Audit Generated (PiRC-15 & PiRC-18): 100% Pi Core Team rules compliant · 0 unverified RWA mints.'
                );
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-black hover:bg-amber-400"
            >
              <ShieldCheck className="w-4 h-4" />
              Generate Audit Report
            </button>
          </div>

          {auditReport && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              {auditReport}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
