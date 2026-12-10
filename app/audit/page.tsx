'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const PRESERVED_SIX_HASHES = [
  {
    pirc: 'PiRC-1',
    hash: 'c4859952650fa7b5b4551ab3240108fa158297b23dc333fe96fef3f8408fdd3e',
  },
  {
    pirc: 'PiRC-2',
    hash: '6df4a2906479c77a7cfd6d22e5f02b8ceb82abfcc7986db28167b5f627b3be46',
  },
  {
    pirc: 'PiRC-11',
    hash: 'e15f00037725ec970be05ded401aaecf11f6a02857296a15fd42217fe266607e',
  },
  {
    pirc: 'PiRC-36',
    hash: '67303f93ec11e00865fcc205de4d41f59f973114540b326b05642d0537f8105f',
  },
  {
    pirc: 'PiRC-37',
    hash: '502b239271faa4852b3f3335b0d856a160ccf6b0a904e474bc96cdaa0c6fb30c',
  },
  {
    pirc: 'PiRC-49',
    hash: '5ecef9fa1db52010cfe69bef26ca477bc63c2349913a931273e9aebac37be0ee',
  },
];

const BUILD_AND_AUDIT_CHECKLIST = [
  'Build 50/50 PASS ✅',
  'Audit 6/6 PASS ✅',
  'ESLint PASS ✅',
  '/wallet 200 ✅',
  '/rwa 200 ✅',
  '/profile 200 ✅',
  '/ai 200 ✅',
  '/pirc-protocols 200 ✅',
  'Ledger #6,037,797 LIVE ✅',
  'Gas Fee VERIFIED ✅',
  'Wallet Connect READY ✅',
  'Error Handling VERIFIED ✅',
];

const MAINNET_TRIGGER_CONDITIONS = [
  {
    id: 1,
    label: '1. KYC Passed >= 10M',
    target: '>= 10M',
    current: 'Current: 8.2M',
    status: 'NOT YET ❌ (Demo)',
    met: false,
  },
  {
    id: 2,
    label: '2. Migrated Wallets >= 10M',
    target: '>= 10M',
    current: 'Current: 7.9M',
    status: 'NOT YET ❌ (Demo)',
    met: false,
  },
  {
    id: 3,
    label: '3. Active Nodes >= 100K',
    target: '>= 100K',
    current: 'Current: 98K',
    status: 'NOT YET ❌ (Demo)',
    met: false,
  },
  {
    id: 4,
    label: '4. Ecosystem Apps >= 100',
    target: '>= 100',
    current: 'Current: 87',
    status: 'NOT YET ❌ (Demo)',
    met: false,
  },
  {
    id: 5,
    label: '5. Security Audit Passed',
    target: '0 Critical Bug',
    current: '0 Critical Bug',
    status: 'PASS ✅ (Demo)',
    met: true,
  },
  {
    id: 6,
    label: '6. DAO Vote YES >60%',
    target: '>60%',
    current: 'Current: 68%',
    status: 'PASS ✅ (Demo)',
    met: true,
  },
];

export default function AuditPage() {
  const [hashAlert, setHashAlert] = useState<string | null>(null);
  const [triggerAlert, setTriggerAlert] = useState<string | null>(null);
  const [lastTriggerCheck, setLastTriggerCheck] = useState<string | null>(null);

  const handleVerifyHashes = () => {
    setHashAlert('All 6 Hash VERIFIED ✅ (Demo)');
  };

  const handleCheckTriggerAgain = () => {
    const timestamp = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastTriggerCheck(timestamp);
    setTriggerAlert(
      'Mainnet Trigger: NOT YET - 4/6 Conditions MET. DO NOT CLAIM MAINNET LIVE. (Demo)'
    );
  };

  return (
    <div className="space-y-8 pb-6">
      {/* Top Banner */}
      <section className="rounded-xl border border-amber-400/40 bg-[#17130A] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>TESTNET ONLY - No Real Pi, No Real Value</span>
        </div>
        <span className="text-xs font-mono text-gray-300">
          v1.0.0-RC1 · GENESIS ETERNAL 1-50 FROZEN
        </span>
      </section>

      {/* Page Title */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
          <ShieldCheck className="w-4 h-4" />
          <span>KOSASIH PiRC Verification Surface</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Audit &amp; Mainnet Readiness - Proof, Not Promise
        </h1>
        <p className="text-sm text-gray-400">
          Verifiable Genesis Freeze state, 50/50 contract scaffolding audit checks, and PiRC-20 Mainnet Trigger status (Demo).
        </p>
      </section>

      {/* Section 1 - Genesis Freeze Proof */}
      <section className="rounded-xl border border-amber-400/40 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
              <Lock className="w-4 h-4" />
              <span>Section 1 · Genesis Freeze Proof</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Genesis Eternal 1-50 - FROZEN - LOCKED
            </h2>
            <p className="text-xs font-mono text-gray-300">
              PiRC 1-49 Status: Draft, PiRC 50 Status: Final
            </p>
          </div>

          <button
            type="button"
            onClick={handleVerifyHashes}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            Verify All Hash (Demo)
          </button>
        </div>

        {hashAlert && (
          <div
            role="alert"
            className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-xs font-mono text-emerald-200 flex items-center justify-between gap-3"
          >
            <span>{hashAlert}</span>
            <button
              type="button"
              onClick={() => setHashAlert(null)}
              className="text-emerald-300 hover:text-white underline underline-offset-4 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            6 Hash Verified
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PRESERVED_SIX_HASHES.map((item) => (
              <div
                key={item.pirc}
                className="rounded-lg border border-white/10 bg-[#090B10] px-4 py-3 flex items-center justify-between gap-3 text-xs font-mono"
              >
                <span className="text-amber-300 font-semibold shrink-0">{item.pirc}</span>
                <span className="text-emerald-300 truncate">
                  SHA-256: {item.hash.slice(0, 12)}... VERIFIED ✅
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2 - Build & Audit Checklist */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div className="border-b border-white/10 pb-4">
          <div className="text-xs font-mono text-amber-300">
            Section 2 · Build &amp; Audit Checklist
          </div>
          <h2 className="mt-1 text-xl font-bold text-white">
            Verification Gates &amp; Route Readiness
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BUILD_AND_AUDIT_CHECKLIST.map((entry) => (
            <div
              key={entry}
              className="rounded-lg border border-emerald-500/30 bg-[#090B10] px-4 py-3 text-xs font-mono text-emerald-200 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{entry}</span>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-gray-300">Readiness Progress</span>
            <span className="text-emerald-300 font-semibold">
              100% - Mainnet Ready (Demo)
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full w-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
              aria-label="100% Mainnet Ready Demo"
            />
          </div>
        </div>
      </section>

      {/* Section 3 - Mainnet Trigger (PiRC-20) */}
      <section className="rounded-xl border border-red-500/35 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="text-xs font-mono text-amber-300">
              Section 3 · Mainnet Trigger (PiRC-20)
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              PiRC-20 Global Mainnet Activation Conditions
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCheckTriggerAgain}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-[#171C28] px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            Check Trigger Again (Demo)
          </button>
        </div>

        <div className="rounded-xl border border-red-500/60 bg-red-500/15 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-sm sm:text-base font-bold text-red-200">
              Mainnet Trigger: NOT YET - 4/6 Conditions MET. DO NOT CLAIM MAINNET LIVE. (Demo)
            </div>
            {lastTriggerCheck && (
              <div className="text-xs font-mono text-red-300/90">
                Last checked (Demo): {lastTriggerCheck}
              </div>
            )}
          </div>
        </div>

        {triggerAlert && (
          <div
            role="alert"
            className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200 flex items-center justify-between gap-3"
          >
            <span>{triggerAlert}</span>
            <button
              type="button"
              onClick={() => setTriggerAlert(null)}
              className="text-amber-300 hover:text-white underline underline-offset-4 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MAINNET_TRIGGER_CONDITIONS.map((cond) => (
            <div
              key={cond.id}
              className={`rounded-lg border p-4 space-y-2 ${
                cond.met
                  ? 'border-emerald-500/35 bg-[#090B10]'
                  : 'border-red-500/30 bg-[#090B10]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-semibold text-white">{cond.label}</div>
                {cond.met ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-gray-400">
                  Target: {cond.target} · {cond.current}
                </span>
                <span className={cond.met ? 'text-emerald-300 font-semibold' : 'text-red-300 font-semibold'}>
                  {cond.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
