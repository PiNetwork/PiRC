'use client';

import React, { useState } from 'react';
import { Landmark, ShieldAlert } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export default function AutonomousBankingPage() {
  const { piScore, suspiciousAlerts, updateAlertStatus, sendPi, receivePi } = useEcosystem();

  const [loanAmt, setLoanAmt] = useState('300');
  const [lendAmt, setLendAmt] = useState('150');
  const [invoiceClient, setInvoiceClient] = useState('@global_merchant');
  const [invoiceAmt, setInvoiceAmt] = useState('45');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [mainnetArmed, setMainnetArmed] = useState(true);

  return (
    <div className="space-y-8">
      {/* Pi-Nexus Autonomous Banking Network KPIs */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Landmark className="w-7 h-7 text-amber-400" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Pi-Nexus Autonomous Banking Network
              </h1>
              <p className="text-sm text-gray-400">
                No human needed for daily ops · Auto-Loans, Auto-Staking, Auto-Dividends, Autonomous Node Validation & Mainnet Trigger.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setMainnetArmed((v) => !v);
              setStatusMsg('Mainnet Trigger evaluated: All conditions met — settlement pipeline operational.');
            }}
            className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 whitespace-nowrap"
          >
            Mainnet Trigger: {mainnetArmed ? 'ARMED' : 'STANDBY'}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Autonomous Transactions Today</div>
            <div className="mt-1 text-2xl font-bold text-white font-mono tabular-nums">128,490</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Auto-Loans Approved</div>
            <div className="mt-1 text-2xl font-bold text-amber-300 font-mono tabular-nums">4,812</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Auto-Dividends Paid</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400 font-mono tabular-nums">392,140 Pi</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">System Uptime</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400 font-mono tabular-nums">99.99%</div>
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {statusMsg}
          </div>
        )}
      </section>

      {/* PiFinance-Core + PiSmartTx */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h2 className="text-xl font-bold text-white">PiFinance-Core (DeFi · Savings · P2P Lending)</h2>
          <p className="text-sm text-gray-400">
            Your PI SCORE: <span className="font-mono font-bold text-amber-300">{piScore}/1000</span> · Stablecoin Pool APY 9.4% · P2P Lending APY 11.2%
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4 space-y-3">
              <label className="block text-xs text-gray-400">Lend Pi (11.2% APY)</label>
              <input
                type="number"
                value={lendAmt}
                onChange={(e) => setLendAmt(e.target.value)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
              />
              <button
                onClick={() => {
                  const res = sendPi('PiFinance-Core Lending Pool', Number(lendAmt), 'LOAN');
                  setStatusMsg(res.message);
                }}
                className="min-h-[48px] w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
              >
                Lend Pi
              </button>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#171C28] p-4 space-y-3">
              <label className="block text-xs text-gray-400">Auto-Loan Borrow Pi (PI SCORE ≥ 650)</label>
              <input
                type="number"
                value={loanAmt}
                onChange={(e) => setLoanAmt(e.target.value)}
                className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
              />
              <button
                onClick={() => {
                  const amt = Number(loanAmt);
                  if (amt > 0 && piScore >= 650) {
                    receivePi(amt);
                    setStatusMsg(`Auto-Loan of ${amt} Pi approved by PI SCORE (${piScore}) + Risk Agent!`);
                  }
                }}
                className="min-h-[48px] w-full rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25"
              >
                Borrow Pi
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h2 className="text-xl font-bold text-white">PiSmartTx & Pi-Nexus Interbank Bridge</h2>
          <p className="text-sm text-gray-400">
            Merchant auto-settlement, recurring PiRC-2 subscriptions, instant invoices in Pi, and interbank settlement.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={invoiceClient}
              onChange={(e) => setInvoiceClient(e.target.value)}
              placeholder="Merchant / Client Handle"
              className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
            />
            <input
              type="number"
              value={invoiceAmt}
              onChange={(e) => setInvoiceAmt(e.target.value)}
              placeholder="Amount (Pi)"
              className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
            />
          </div>
          <button
            onClick={() => {
              const res = sendPi(`PiSmartTx Invoice: ${invoiceClient}`, Number(invoiceAmt), 'INVOICE');
              setStatusMsg(res.message);
            }}
            className="min-h-[48px] w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            Settle Invoice in Pi (Auto-Settlement)
          </button>

          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4 text-xs text-gray-300 flex justify-between items-center">
            <span>Pi-Nexus Core Interbank Bridge</span>
            <span className="font-mono text-emerald-400">Stellar · SWIFT ISO-20022 · Pi Mainnet</span>
          </div>
        </section>
      </div>

      {/* Autonomous Fraud Monitor */}
      <section className="rounded-xl border border-red-500/25 bg-[#11151E] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-400" />
          <h2 className="text-xl font-bold text-white">Autonomous Fraud Monitor (Auto-Blocks &gt;95% Confidence)</h2>
        </div>
        <div className="space-y-3">
          {suspiciousAlerts.map((a) => (
            <div
              key={a.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#171C28] p-4 text-sm"
            >
              <div>
                <div className="font-semibold text-white">
                  {a.account} · <span className="text-amber-300 font-mono">{a.confidence}% fraud confidence</span>
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {a.reason} · {a.amountPi.toLocaleString('en-US')} Pi · Status: <span className="text-white font-mono">{a.status}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateAlertStatus(a.id, 'AUTO_BLOCKED')}
                  className="min-h-[48px] rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
                >
                  Block
                </button>
                <button
                  onClick={() => updateAlertStatus(a.id, 'FROZEN')}
                  className="min-h-[48px] rounded-lg border border-amber-500/50 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/10"
                >
                  Freeze
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
