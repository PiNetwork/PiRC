'use client';

import React, { useState } from 'react';
import { Award } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export function DaoLaunchpadAcademyTab() {
  const {
    daoProposals,
    voteProposal,
    createProposal,
    launchpadProjects,
    investLaunchpad,
    earnAcademyPi,
  } = useEcosystem();

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [investAmt, setInvestAmt] = useState('100');
  const [quizAnswer, setQuizAnswer] = useState('');
  const [academyResult, setAcademyResult] = useState<string | null>(null);
  const [lpNotice, setLpNotice] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {/* DAO Governance */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-white">DAO Governance (PiRC-10 Auto-Execution)</h2>
          <p className="text-sm text-gray-400">
            Proposals automatically execute on Stellar Soroban once voting ends and quorum (150,000 Pi) is met.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {daoProposals.map((p) => {
            const pct = Math.min(100, Math.round((p.yesVotes / p.quorum) * 100));
            return (
              <div key={p.id} className="rounded-lg border border-white/10 bg-[#171C28] p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-white">{p.title}</h3>
                    <span
                      className={`text-xs font-mono ${
                        p.status === 'AUTO_EXECUTED' ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-gray-400 leading-relaxed">{p.description}</p>
                  <div className="mt-3 text-xs text-gray-300 font-mono tabular-nums">
                    Yes: {p.yesVotes.toLocaleString('en-US')} · No: {p.noVotes.toLocaleString('en-US')} ({pct}% quorum)
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-gray-800 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => voteProposal(p.id, true)}
                    className="min-h-[48px] rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-black hover:bg-amber-400"
                  >
                    Vote Yes (Pi)
                  </button>
                  <button
                    onClick={() => voteProposal(p.id, false)}
                    className="min-h-[48px] rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white"
                  >
                    Vote No
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            createProposal(newTitle, newDesc);
            setNewTitle('');
            setNewDesc('');
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-white/10"
        >
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Proposal Title"
            className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
          />
          <input
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Specification / Treasury Rationale"
            className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white"
          />
          <button
            type="submit"
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25"
          >
            Create Proposal
          </button>
        </form>
      </section>

      {/* Launchpad */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">KOSASIH Launchpad</h2>
            <p className="text-sm text-gray-400">Back global Pioneer infrastructure projects directly with Pi.</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-400">Amount (Pi):</label>
            <input
              type="number"
              min="10"
              value={investAmt}
              onChange={(e) => setInvestAmt(e.target.value)}
              className="w-28 min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-sm text-white font-mono tabular-nums"
            />
          </div>
        </div>

        {lpNotice && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {lpNotice}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {launchpadProjects.map((proj) => {
            const pct = Math.min(100, Math.round((proj.raisedPi / proj.goalPi) * 100));
            return (
              <div key={proj.id} className="rounded-lg border border-white/10 bg-[#171C28] p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-white">{proj.name}</h3>
                  <span className="font-mono text-sm font-bold text-emerald-400">APY {proj.apy}%</span>
                </div>
                <div className="text-xs text-gray-400">
                  {proj.country} · Goal {proj.goalPi.toLocaleString('en-US')} Pi · Raised {proj.raisedPi.toLocaleString('en-US')} Pi
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-800 overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-xs text-amber-300 font-mono">
                  My Investment: {proj.myContributionPi.toLocaleString('en-US')} Pi
                </div>
                <button
                  onClick={() => {
                    const res = investLaunchpad(proj.id, Number(investAmt));
                    setLpNotice(res.message);
                  }}
                  className="min-h-[48px] w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
                >
                  Invest with Pi
                </button>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-gray-400">
          Trading involves risk. Past performance does not guarantee future results.
        </p>
      </section>

      {/* Academy */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">KOSASIH Pi Academy</h2>
            <p className="text-sm text-gray-400">Learn Pi Network & PiRC 1-10 · Complete Quiz to Earn 1 Pi + NFT Certificate</p>
          </div>
          <Award className="w-6 h-6 text-amber-400" />
        </div>
        <div className="rounded-lg border border-white/10 bg-[#171C28] p-5 space-y-3">
          <p className="text-sm font-medium text-white">
            Quiz: Under PiRC-5, how many of the 5 autonomous AI agents must agree for a major banking decision?
          </p>
          <div className="flex flex-wrap gap-3">
            {['1/5 Agents', '3/5 Agents', '5/5 Only'].map((opt) => (
              <button
                key={opt}
                onClick={() => setQuizAnswer(opt)}
                className={`min-h-[48px] rounded-lg border px-4 py-2 text-sm font-medium ${
                  quizAnswer === opt
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/15 bg-[#090B10] text-gray-300'
                }`}
              >
                {opt}
              </button>
            ))}
            <button
              onClick={() => {
                if (quizAnswer === '3/5 Agents') {
                  earnAcademyPi();
                  setAcademyResult('Correct! Earned +1 Pi and minted PiRC Academy NFT Certificate.');
                } else {
                  setAcademyResult('Select 3/5 Agents (PiRC-5 Super Intelligence consensus rule).');
                }
              }}
              className="min-h-[48px] rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              Claim 1 Pi + NFT Certificate
            </button>
          </div>
          {academyResult && <p className="text-sm text-amber-300">{academyResult}</p>}
        </div>
      </section>
    </div>
  );
}
