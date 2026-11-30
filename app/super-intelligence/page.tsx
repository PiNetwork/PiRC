'use client';

import React, { useState } from 'react';
import { BrainCircuit, RefreshCw, PauseCircle, PlayCircle, Send } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export default function SuperIntelligencePage() {
  const {
    aiBrainOnline,
    decisionsToday,
    aiAccuracy,
    agents,
    toggleAiBrain,
    retrainAi,
    executeNaturalLanguage,
  } = useEcosystem();

  const [nlPrompt, setNlPrompt] = useState('Send 10 Pi to Mom and stake 50 Pi');
  const [nlOutput, setNlOutput] = useState<string | null>(null);
  const [decisionLog, setDecisionLog] = useState<string[]>([
    'Auto-rebalanced 12% treasury into XAU/PI hedge following PiRC-5 4/5 consensus.',
    'Auto-adjusted 90d Staking APY target to 12.0% based on liquidity velocity.',
    'Auto-detected and blocked anomalous withdrawal attempt in 0.42 seconds.',
  ]);
  const [voteCount, setVoteCount] = useState(4);

  const handleNL = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await executeNaturalLanguage(nlPrompt);
    setNlOutput(res.summary);
    if (res.ok) {
      setDecisionLog((prev) => [`NL Banking Executed: ${res.summary}`, ...prev]);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Control */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-amber-400" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Super Intelligence Engine — Core Brain</h1>
              <p className="text-sm text-gray-400">
                Central AI Brain controlling predictive analytics, 5-agent consensus (PiRC-5), and autonomous banking.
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
                setDecisionLog((prev) => ['Self-Learning cycle completed: Win Rate & Accuracy improved.', ...prev]);
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              <RefreshCw className="w-4 h-4" />
              Retrain AI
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

      {/* Natural Language Banking */}
      <section className="rounded-xl border border-amber-500/20 bg-[#11151E] p-6 space-y-4">
        <h2 className="text-xl font-bold text-white">Natural Language Banking (PiRC-3 Execution Flow)</h2>
        <p className="text-sm text-gray-400">
          Parse Intent → Risk Check → Auto-execute if &lt;500 Pi else Wait Approval → Log Tx Hash
        </p>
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
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {nlOutput}
          </div>
        )}
      </section>

      {/* 5-Agent Multi-Agent Consensus System */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Multi-Agent System (PiRC-5 · 3/5 Voting Consensus)</h2>
            <p className="text-sm text-gray-400">
              Current Proposal: Rebalance 10% Yield Reserve to Nile Solar Farm · Consensus: {voteCount}/5 Agree
            </p>
          </div>
          <button
            onClick={() => {
              setVoteCount(5);
              setDecisionLog((prev) => ['Multi-Agent 5/5 Consensus reached: Treasury & Risk aligned.', ...prev]);
            }}
            className="min-h-[48px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            Run 5-Agent Vote Cycle
          </button>
        </div>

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

      {/* Predictive Analytics & Self-Learning Autonomous Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Predictive Analytics</h3>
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
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Autonomous Decisions & Self-Learning Log</h3>
          <ul className="space-y-2 text-xs text-gray-300 font-mono">
            {decisionLog.map((item, idx) => (
              <li key={idx} className="rounded-lg bg-[#171C28] p-3 border border-white/10">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
