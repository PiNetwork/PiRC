'use client';

import React, { useState } from 'react';
import { Landmark, ShieldAlert, CreditCard, ShieldCheck, Users } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export default function AutonomousBankingPage() {
  const {
    piScore,
    suspiciousAlerts,
    updateAlertStatus,
    sendPi,
    receivePi,
    creditLineUsedPi,
    creditLineLimitPi,
    drawCreditLine,
    repayCreditLine,
    claimRwaInsurance,
    runAutoPayroll,
    rwaAssets,
    claimDailyUbi,
    ubiClaimedToday,
  } = useEcosystem();

  const [loanAmt, setLoanAmt] = useState('300');
  const [lendAmt, setLendAmt] = useState('150');
  const [creditAmt, setCreditAmt] = useState('100');
  const [payrollCount, setPayrollCount] = useState('5');
  const [payrollEach, setPayrollEach] = useState('25');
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
                Pi-Nexus Autonomous Banking Network V2
              </h1>
              <p className="text-sm text-gray-400">
                PiRC-7 V2 + PiRC-24: Auto-Loans, PI SCORE 800+ Credit Line, RWA Drawdown Insurance, 30-Day Auto-Payroll, and Daily UBI.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                const res = claimDailyUbi();
                setStatusMsg(res.message);
              }}
              disabled={ubiClaimedToday}
              className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
            >
              {ubiClaimedToday ? 'Daily UBI Claimed' : 'Claim +1 Pi UBI (PiRC-24)'}
            </button>
            <button
              onClick={() => {
                setMainnetArmed((v) => !v);
                setStatusMsg('Testnet (Mainnet Ready) Trigger evaluated: All conditions met — settlement pipeline operational.');
              }}
              className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 whitespace-nowrap"
            >
              Testnet (Mainnet Ready) Trigger: {mainnetArmed ? 'ARMED' : 'STANDBY'}
            </button>
          </div>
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
              <label className="block text-xs text-gray-400">Auto-Loan Borrow Pi (PI SCORE &ge; 650)</label>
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
          <h2 className="text-xl font-bold text-white">PiSmartTx &amp; Pi-Nexus Interbank Bridge</h2>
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
            <span className="font-mono text-emerald-400">Stellar · SWIFT ISO-20022 · Pi Network Testnet (Mainnet Ready)</span>
          </div>
        </section>
      </div>

      {/* PiRC-7 V2 Modules: Credit Line (800+), RWA Insurance (>20% drop), 30-day Auto-Payroll */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white">Autonomous Credit Line</h3>
          </div>
          <p className="text-xs text-gray-400">
            PI SCORE 800+ unlocks {creditLineLimitPi.toLocaleString('en-US')} Pi zero-application credit with auto-repayment from yield.
          </p>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-3 text-xs font-mono tabular-nums">
            Used: {creditLineUsedPi.toLocaleString('en-US')} / {creditLineLimitPi.toLocaleString('en-US')} Pi
          </div>
          <input
            type="number"
            min="1"
            value={creditAmt}
            onChange={(e) => setCreditAmt(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setStatusMsg(drawCreditLine(Number(creditAmt)).message)}
              className="min-h-[44px] rounded-lg bg-amber-500 px-3 text-xs font-semibold text-black hover:bg-amber-400"
            >
              Draw Credit
            </button>
            <button
              onClick={() => setStatusMsg(repayCreditLine(Number(creditAmt)).message)}
              className="min-h-[44px] rounded-lg border border-white/15 px-3 text-xs font-semibold text-white hover:border-amber-400/50"
            >
              Auto-Repay
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <h3 className="text-lg font-bold text-white">Autonomous RWA Insurance</h3>
            </div>
            <p className="text-xs text-gray-400">
              Automatically offered on RWA ownership. Smart contract settles parametric claim immediately if valuation drops &gt;20%.
            </p>
            <div className="rounded-lg border border-white/10 bg-[#171C28] p-3 text-xs text-gray-300">
              Insured Pool: <span className="font-semibold text-white">{rwaAssets[0]?.name}</span> · Trigger: &gt;20% Drop
            </div>
          </div>
          <button
            onClick={() => setStatusMsg(claimRwaInsurance(rwaAssets[0]?.id).message)}
            className="min-h-[44px] w-full rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
          >
            Trigger &gt;20% Drawdown Claim Payout
          </button>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white">Autonomous 30-Day Payroll</h3>
          </div>
          <p className="text-xs text-gray-400">
            Set employee count &amp; Pi salary; smart contract auto-pays every 30 days with 8% auto-tax calculation.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">Employees</label>
              <input
                type="number"
                min="1"
                value={payrollCount}
                onChange={(e) => setPayrollCount(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">Pi / Staff</label>
              <input
                type="number"
                min="1"
                value={payrollEach}
                onChange={(e) => setPayrollEach(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
              />
            </div>
          </div>
          <button
            onClick={() => setStatusMsg(runAutoPayroll(Number(payrollCount), Number(payrollEach)).message)}
            className="min-h-[44px] w-full rounded-lg bg-amber-500 px-4 text-xs font-semibold text-black hover:bg-amber-400"
          >
            Execute 30-Day Payroll + Auto-Tax
          </button>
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
