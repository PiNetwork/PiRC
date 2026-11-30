'use client';

import React, { useState } from 'react';
import { useEcosystem } from '@/lib/ecosystem-context';
import { REMITTANCE_CORRIDORS } from '@/lib/data';

export function RemittanceCentralBankTab() {
  const { sendPi } = useEcosystem();
  const [country, setCountry] = useState('Egypt');
  const [recipient, setRecipient] = useState('@cairo_family');
  const [amount, setAmount] = useState('150');
  const [govOrg, setGovOrg] = useState('');
  const [govEmail, setGovEmail] = useState('');
  const [cbdcAction, setCbdcAction] = useState<string | null>(null);
  const [remitStatus, setRemitStatus] = useState<string | null>(null);

  const selectedCorridor = REMITTANCE_CORRIDORS.find((c) => c.country === country) || REMITTANCE_CORRIDORS[0];
  const converted = ((Number(amount) || 0) * selectedCorridor.ratePerPi).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });

  return (
    <div className="space-y-8">
      {/* Global Remittance */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">Global Remittance (PiRC-9 Instant Corridors)</h2>
            <p className="text-sm text-gray-400">
              Flat 0.5 Pi fee · Instant settlement to Egypt, Nigeria, Philippines, Indonesia, UAE, USA
            </p>
          </div>
          <span className="text-sm font-mono text-amber-300 tabular-nums">
            1 Pi = {selectedCorridor.ratePerPi} {selectedCorridor.code}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Destination Corridor</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
            >
              {REMITTANCE_CORRIDORS.map((c) => (
                <option key={c.country} value={c.country}>
                  {c.country} ({c.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Recipient Pioneer / Bank Rail</label>
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Amount (Pi)</label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#171C28] p-4">
          <div className="text-sm text-gray-300">
            Recipient receives{' '}
            <span className="font-bold text-emerald-400 font-mono tabular-nums">
              {converted} {selectedCorridor.code}
            </span>{' '}
            · Fee: <span className="font-mono text-amber-300">0.5 Pi</span> · {selectedCorridor.settlement}
          </div>
          <button
            onClick={() => {
              const res = sendPi(`${recipient} (${country})`, Number(amount), 'REMITTANCE');
              setRemitStatus(res.message);
            }}
            className="min-h-[48px] rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-black hover:bg-amber-400 whitespace-nowrap"
          >
            Send Instant Remittance
          </button>
        </div>

        {remitStatus && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {remitStatus}
          </div>
        )}
      </section>

      {/* Central Bank Portal */}
      <section className="rounded-xl border border-amber-500/20 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Central Bank & Sovereign Portal (PiRC-9)</h2>
            <p className="text-sm text-gray-400">
              Programmable CBDC issuance, transparent aid distribution, and automated tax settlement for governments.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm font-mono tabular-nums">
            <div>
              <span className="text-gray-400">Countries:</span> <span className="text-amber-300 font-bold">50</span>
            </div>
            <div>
              <span className="text-gray-400">Users:</span> <span className="text-amber-300 font-bold">100k</span>
            </div>
            <div>
              <span className="text-gray-400">TVL:</span> <span className="text-emerald-400 font-bold">10M Pi</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => setCbdcAction('CBDC Issuance Contract (PiRC-9) initialized for sovereign treasury node.')}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            Issue CBDC on Pi
          </button>
          <button
            onClick={() => setCbdcAction('Humanitarian Aid Disbursement batch queued for KYC-verified Pioneers.')}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            Distribute Aid with Pi
          </button>
          <button
            onClick={() => setCbdcAction('Automated Tax Collection rail synchronized with PiSmartTx ledger.')}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            Tax Collection with Pi
          </button>
        </div>

        {cbdcAction && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {cbdcAction}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!govOrg.trim()) return;
            setCbdcAction(`Sovereign Partner application logged for ${govOrg.trim()}.`);
            setGovOrg('');
            setGovEmail('');
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-white/10"
        >
          <input
            value={govOrg}
            onChange={(e) => setGovOrg(e.target.value)}
            placeholder="Ministry / Central Bank Name"
            className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
          />
          <input
            value={govEmail}
            onChange={(e) => setGovEmail(e.target.value)}
            placeholder="Official Contact / Sovereign DID"
            className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
          />
          <button
            type="submit"
            className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            Submit Sovereign Partner Form
          </button>
        </form>
      </section>
    </div>
  );
}
