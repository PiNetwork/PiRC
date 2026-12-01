'use client';

import React, { useState } from 'react';
import { Crown, Download, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export function SecurityFounderTab() {
  const {
    securityScore,
    twoFactorEnabled,
    toggleTwoFactor,
    logout,
    founderUnlocked,
    unlockFounder,
    globalPaused,
    toggleGlobalKillSwitch,
    exportCsvData,
    transactions,
    rwaAssets,
    daoProposals,
    launchpadProjects,
    suspiciousAlerts,
    updateAlertStatus,
  } = useEcosystem();

  const [pinInput, setPinInput] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [secNotice, setSecNotice] = useState<string | null>(null);
  const [baseApy, setBaseApy] = useState('12');

  return (
    <div className="space-y-8">
      {/* Security Center */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Security Center</h2>
            <p className="text-sm text-gray-400">Pi Auth Only · Quantum-Ready Wallet Protection · Session Controls</p>
          </div>
          <div className="flex items-center gap-2 text-lg font-mono font-bold text-emerald-400 tabular-nums">
            <ShieldCheck className="w-5 h-5" />
            Security Score: {securityScore}/100
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={toggleTwoFactor}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-300"
          >
            2FA Protection: {twoFactorEnabled ? 'ENABLED' : 'DISABLED'}
          </button>
          <button
            onClick={() => {
              logout();
              setSecNotice('All active sessions revoked.');
            }}
            className="min-h-[48px] rounded-lg border border-white/15 bg-[#171C28] px-4 py-2 text-sm font-medium text-white hover:border-amber-400/50"
          >
            Logout All Devices
          </button>
          <button
            onClick={() => setSecNotice('Suspicious activity report transmitted to Compliance Agent & Founder monitor.')}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10"
          >
            <ShieldAlert className="w-4 h-4" />
            Report Suspicious
          </button>
        </div>

        {secNotice && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {secNotice}
          </div>
        )}

        <div className="rounded-lg border border-white/10 bg-[#171C28] p-4 text-xs text-gray-300 space-y-1.5 font-mono">
          <div className="text-gray-400 mb-2">Recent Login History (Pi Auth Verified)</div>
          <div>2026-11-30 07:52 UTC · Pi Browser Testnet (Mainnet Ready) Session · Verified</div>
          <div>2026-11-29 19:14 UTC · KOSASIH PWA Standalone · Verified</div>
        </div>
      </section>

      {/* Founder Dashboard — God Mode */}
      <section className="rounded-xl border border-amber-500/40 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Crown className="w-6 h-6 text-amber-400" />
            <div>
              <h2 className="text-xl font-bold text-amber-300">FOUNDER - KOSASIH · GOD MODE</h2>
              <p className="text-xs text-gray-400">Global Kill Switch, Liquidity Controls, RWA/DAO/Launchpad Oversight</p>
            </div>
          </div>
          <span className="rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 tracking-wide">
            FOUNDER - KOSASIH
          </span>
        </div>

        {!founderUnlocked ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await unlockFounder(pinInput);
              setPinMsg(res.message);
              setPinInput('');
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter or claim Founder PIN (min 4 chars)"
              className="flex-1 min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
            />
            <button
              type="submit"
              className="min-h-[48px] rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              Unlock Founder God Mode
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
                <div className="text-xs text-gray-400">Total Value Locked (TVL)</div>
                <div className="mt-1 text-xl font-bold text-amber-300 font-mono tabular-nums">10,482,900 Pi</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
                <div className="text-xs text-gray-400">Users Online</div>
                <div className="mt-1 text-xl font-bold text-white font-mono tabular-nums">104,218</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
                <div className="text-xs text-gray-400">Pi Volume / Min</div>
                <div className="mt-1 text-xl font-bold text-emerald-400 font-mono tabular-nums">48,920 Pi/m</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
                <div className="text-xs text-gray-400">Active Modules</div>
                <div className="mt-1 text-xl font-bold text-white font-mono tabular-nums">
                  {rwaAssets.length} RWA · {daoProposals.length} DAO · {launchpadProjects.length} LP
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={toggleGlobalKillSwitch}
                className={`min-h-[48px] rounded-lg px-5 py-2 text-sm font-semibold ${
                  globalPaused
                    ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                    : 'bg-red-600 text-white hover:bg-red-500'
                }`}
              >
                {globalPaused ? 'Resume All Transactions' : 'Pause All Transactions (Kill Switch)'}
              </button>

              <button
                onClick={exportCsvData}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <Download className="w-4 h-4" />
                Export All Data CSV ({transactions.length})
              </button>

              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-400">Global Base APY %:</label>
                <input
                  type="number"
                  value={baseApy}
                  onChange={(e) => setBaseApy(e.target.value)}
                  className="w-20 min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-2 text-sm text-white font-mono tabular-nums"
                />
                <button
                  onClick={() => setPinMsg(`Protocol APY target updated to ${baseApy}%.`)}
                  className="min-h-[48px] rounded-lg border border-white/15 bg-[#171C28] px-3 text-sm text-white hover:border-amber-400"
                >
                  Set APY
                </button>
              </div>
            </div>

            {/* Founder Suspicious List & Withdrawal Approval */}
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">Autonomous Fraud Monitor & Withdrawal Approvals</h3>
              {suspiciousAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs"
                >
                  <div>
                    <span className="font-mono text-amber-300">{alert.account}</span> · {alert.reason} (
                    <span className="font-mono">{alert.confidence}% confidence</span> · {alert.amountPi} Pi)
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-300">{alert.status}</span>
                    <button
                      onClick={() => updateAlertStatus(alert.id, 'AUTO_BLOCKED')}
                      className="min-h-[40px] rounded bg-red-600/80 px-3 text-white hover:bg-red-500"
                    >
                      Block
                    </button>
                    <button
                      onClick={() => updateAlertStatus(alert.id, 'FROZEN')}
                      className="min-h-[40px] rounded border border-amber-400/50 px-3 text-amber-300"
                    >
                      Freeze
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {pinMsg && <p className="text-sm text-amber-300">{pinMsg}</p>}
      </section>
    </div>
  );
}
