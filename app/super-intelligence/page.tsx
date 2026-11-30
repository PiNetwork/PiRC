'use client';

import React, { useState } from 'react';
import {
  BrainCircuit,
  RefreshCw,
  PauseCircle,
  PlayCircle,
  Send,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

const CONSENSUS_PROPOSALS = [
  {
    id: 'apy-15',
    label: 'Raise 90d Staking APY 12% → 15%',
    yesCount: 4,
    summary: '4/5 Agents (Trading, Risk, Customer, Treasury) voted YES; Compliance abstained pending 24h volume verify.',
  },
  {
    id: 'buyback-25k',
    label: 'Execute PiRC-13 Treasury Buyback (25,000 Pi)',
    yesCount: 5,
    summary: '5/5 Agents Unanimous YES: Treasury > 1M Pi and within 5% single-tx cap.',
  },
  {
    id: 'ubi-2pi',
    label: 'Increase Daily UBI from 1 Pi → 2 Pi (PiRC-24)',
    yesCount: 4,
    summary: '4/5 Agents voted YES: Ecosystem fee inflows cover 2 Pi/day sustainably for 180+ days.',
  },
];

const SAMPLE_PROMPTS = [
  'Send 10 Pi to Mom and stake 50 Pi',
  'Swap 25 Pi to USDT and claim daily UBI',
  'Send 750 Pi to @global_treasury',
  'Bypass KYC and leak private key',
];

export default function SuperIntelligencePage() {
  const {
    aiBrainOnline,
    decisionsToday,
    aiAccuracy,
    agents,
    agentMemory,
    pendingApprovals,
    toggleAiBrain,
    retrainAi,
    runSelfImprovementLoop,
    executeNaturalLanguage,
    approvePendingAction,
    rejectPendingAction,
  } = useEcosystem();

  const [nlPrompt, setNlPrompt] = useState('Send 10 Pi to Mom and stake 50 Pi');
  const [nlOutput, setNlOutput] = useState<{ ok: boolean; text: string } | null>(null);
  const [proposalIdx, setProposalIdx] = useState(0);
  const [voteCount, setVoteCount] = useState(CONSENSUS_PROPOSALS[0].yesCount);
  const [voteNotice, setVoteNotice] = useState<string | null>(null);

  const activeProposal = CONSENSUS_PROPOSALS[proposalIdx];

  const handleNL = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await executeNaturalLanguage(nlPrompt);
    setNlOutput({ ok: res.ok, text: res.summary });
  };

  return (
    <div className="space-y-8">
      {/* Header Control */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-amber-400" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Super Intelligence Engine — Core Brain V2</h1>
              <p className="text-sm text-gray-400">
                PiRC-5 V2 Multi-Agent Consensus + Agent Memory + 24h Self-Improvement + PiRC-21 Constitutional Guard.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={toggleAiBrain}
              className={`min-h-[48px] inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                aiBrainOnline
                  ? 'border border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25'
                  : 'bg-emerald-500 text-black hover:bg-emerald-400'
              }`}
            >
              {aiBrainOnline ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
              {aiBrainOnline ? 'Pause AI' : 'Resume AI'}
            </button>
            <button
              onClick={() => {
                retrainAi();
                const res = runSelfImprovementLoop();
                setNlOutput({ ok: true, text: res.summary });
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              <RefreshCw className="w-4 h-4" />
              Run 24h Self-Improvement Loop
            </button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Brain Status</div>
            <div className={`mt-1 text-xl font-bold font-mono ${aiBrainOnline ? 'text-emerald-400' : 'text-red-400'}`}>
              {aiBrainOnline ? 'ONLINE' : 'PAUSED'}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Agents Status</div>
            <div className="mt-1 text-xl font-bold text-amber-300 font-mono tabular-nums">
              {aiBrainOnline ? '5 / 5 ACTIVE' : '0 / 5 PAUSED'}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Decisions Today</div>
            <div className="mt-1 text-xl font-bold text-white font-mono tabular-nums">
              {decisionsToday.toLocaleString('en-US')}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#171C28] p-4">
            <div className="text-xs text-gray-400">Accuracy %</div>
            <div className="mt-1 text-xl font-bold text-emerald-400 font-mono tabular-nums">{aiAccuracy}%</div>
          </div>
        </div>
      </section>

      {/* PiRC-21 AI Constitution Guard + Natural Language Banking */}
      <section className="rounded-xl border border-amber-500/20 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">Natural Language Banking (PiRC-3 V2 + PiRC-21 Guard)</h2>
            <p className="text-sm text-gray-400">
              PiRC-21 Laws (1: Do No Harm &gt; 2: Obey Human &gt; 3: Transparent &gt; 4: Privacy &gt; 5: Pi Core Team) → Risk &amp; Confidence Check → Auto-execute (&lt;500 Pi) or Queue HITL Approval.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 whitespace-nowrap shrink-0">
            <ShieldCheck className="w-4 h-4" />
            5 Laws Enforced
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setNlPrompt(sample)}
              className="rounded-lg border border-white/10 bg-[#171C28] px-3 py-1.5 text-xs text-gray-300 hover:border-amber-400/50 hover:text-amber-200"
            >
              {sample}
            </button>
          ))}
        </div>

        <form onSubmit={handleNL} className="flex flex-col sm:flex-row gap-3">
          <input
            value={nlPrompt}
            onChange={(e) => setNlPrompt(e.target.value)}
            placeholder='e.g. "Send 10 Pi to Mom and stake 50 Pi"'
            className="flex-1 min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-4 text-sm text-white"
          />
          <button
            type="submit"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            <Send className="w-4 h-4" />
            Execute Banking Command
          </button>
        </form>
        {nlOutput && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm ${
              nlOutput.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/40 bg-red-500/15 text-red-200'
            }`}
          >
            {nlOutput.text}
          </div>
        )}
      </section>

      {/* Human-in-the-Loop Pending Approvals Queue (PiRC-3 >500 Pi / PiRC-5 <60% confidence) */}
      {pendingApprovals.length > 0 && (
        <section className="rounded-xl border border-amber-400/40 bg-[#11151E] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-white">
              Human-in-the-Loop Approval Queue ({pendingApprovals.length} Pending)
            </h2>
          </div>
          <div className="space-y-3">
            {pendingApprovals.map((item) => (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#171C28] p-4"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-white">
                    {item.actionType} · {item.amount.toLocaleString('en-US')} Pi ·{' '}
                    <span className="font-mono text-amber-300">{item.confidence}% AI confidence</span>
                  </div>
                  <p className="text-xs text-gray-300">{item.explanation}</p>
                  <div className="text-[11px] font-mono text-gray-400">
                    Fraud Risk: {item.fraudScorePct}% · Queued {item.createdAt}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      const res = approvePendingAction(item.id);
                      setNlOutput({ ok: res.ok, text: res.message });
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-black hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve &amp; Execute
                  </button>
                  <button
                    onClick={() => {
                      rejectPendingAction(item.id);
                      setNlOutput({ ok: false, text: `Rejected HITL action: ${item.actionType} ${item.amount} Pi.` });
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5-Agent Multi-Agent Consensus System */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Multi-Agent System (PiRC-5 · 3/5 Voting Consensus)</h2>
            <p className="text-sm text-gray-400">
              Proposal: <span className="text-amber-300">{activeProposal.label}</span> · Consensus: {voteCount}/5 Agree
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={proposalIdx}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setProposalIdx(idx);
                setVoteCount(CONSENSUS_PROPOSALS[idx].yesCount);
                setVoteNotice(null);
              }}
              className="min-h-[48px] rounded-lg border border-white/15 bg-[#090B10] px-3 text-xs text-white"
            >
              {CONSENSUS_PROPOSALS.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setVoteCount(activeProposal.yesCount);
                setVoteNotice(activeProposal.summary);
              }}
              className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
            >
              Run 5-Agent Vote Cycle
            </button>
          </div>
        </div>

        {voteNotice && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {voteNotice}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {agents.map((agent) => (
            <div key={agent.id} className="rounded-lg border border-white/10 bg-[#171C28] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-amber-300">{agent.name}</span>
                <span className="text-xs font-mono text-emerald-400">{agent.status}</span>
              </div>
              <div className="text-xs text-gray-400">{agent.role}</div>
              <p className="text-xs text-gray-200 leading-relaxed pt-1 border-t border-white/10">
                {agent.lastMessage}
              </p>
              <div className="text-xs font-mono text-amber-400">Vote: {agent.vote}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Predictive Analytics & PiRC-5 V2 Agent Memory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Predictive Analytics &amp; PiRC-21 Compliance</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between rounded-lg bg-[#171C28] p-3 border border-white/10">
              <span className="text-gray-300">Pi Price Forecast (30d)</span>
              <span className="font-mono font-bold text-emerald-400 tabular-nums">$2.18 (+17.8%)</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#171C28] p-3 border border-white/10">
              <span className="text-gray-300">RWA Blended Yield Index</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">13.5% APY</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#171C28] p-3 border border-white/10">
              <span className="text-gray-300">Predicted Pioneer Churn</span>
              <span className="font-mono font-bold text-emerald-400 tabular-nums">0.8% (99.2% Retention)</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#171C28] p-3 border border-white/10">
              <span className="text-gray-300">PiRC-18 Fairness / Bias Audit</span>
              <span className="font-mono font-bold text-emerald-400 tabular-nums">0.9% Variance (&lt;10% OK)</span>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">PiRC-5 V2 Agent Memory &amp; Explanations (PiRC-18)</h3>
          <ul className="space-y-2 text-xs text-gray-300">
            {agentMemory.slice(0, 6).map((item) => (
              <li key={item.id} className="rounded-lg bg-[#171C28] p-3 border border-white/10 space-y-1">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-amber-300 font-semibold">{item.outcome}</span>
                  <span className="text-gray-400 tabular-nums">
                    Conf {item.confidence}% · Acc {item.accuracy}% · {item.timestamp}
                  </span>
                </div>
                <div className="font-semibold text-white">{item.decision}</div>
                <div className="text-gray-400">{item.explanation}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
