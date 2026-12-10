'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bot,
  BrainCircuit,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

const AGENT_ACCURACY: Record<string, string> = {
  trading: '97.4%',
  risk: '99.1%',
  compliance: '99.6%',
  customer: '99.4%',
  treasury: '98.2%',
};

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

function getLocalAiDemoReply(rawInput: string): string {
  const input = rawInput.toLowerCase();
  if (input.includes('pi score') || input.includes('score')) {
    return 'Pi Score Anda 842/1000 - Tier: Excellent. 30% Transaction, 25% Staking, 25% Loan, 20% Community. (Demo data)';
  }
  if (input.includes('wallet') || input.includes('balance') || input.includes('saldo')) {
    return 'Wallet Anda: 12,500 Pi, 4,200 USDT, 0.18 BTC, 2.45 ETH. Total $57,094. (Demo data)';
  }
  if (input.includes('rwa')) {
    return 'RWA Anda: Napa Valley Vineyard 2 Shares 12% APY, Egypt Gold Mine 1 Share 18% APY. (Demo data)';
  }
  if (input.includes('pirc')) {
    return 'PiRC 1-50 FROZEN. Genesis Eternal Locked. 6 Hash Verified. (Demo data)';
  }
  if (input.includes('price') || input.includes('harga')) {
    return 'Harga Pi Demo: $10.24 / Pi. TESTNET ONLY - No Real Value. (Demo data)';
  }
  return 'Saya AI Demo PiRC. Saya bisa jawab: Pi Score, Wallet, RWA, PiRC, Harga Pi. Coba ketik salah satu. (Demo - No Real AI)';
}

export default function AiPage() {
  const {
    agents,
    aiBrainOnline,
    toggleAiBrain,
    aiAccuracy,
    executeNaturalLanguage,
  } = useEcosystem();

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-ai',
      sender: 'ai',
      text: 'Halo! Saya AI Demo PiRC. Tanyakan tentang Pi Score, Wallet, RWA, PiRC, atau Harga Pi. (Demo - No Real AI)',
    },
  ]);
  const [prompt, setPrompt] = useState('Analyze PiRC-13 Treasury & PiRC-4 yield balance');
  const [aiAlert, setAiAlert] = useState<string | null>(null);

  const handleSendChat = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const reply = getLocalAiDemoReply(trimmed);
    const ts = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `user-${ts}`, sender: 'user', text: trimmed },
      { id: `ai-${ts + 1}`, sender: 'ai', text: reply },
    ]);
    setChatInput('');
  };

  const handleAskAi = async () => {
    const res = await executeNaturalLanguage(prompt);
    setAiAlert(`TESTNET ONLY - Demo · ${res.summary}`);
  };

  const handlePauseAll = () => {
    const nextPaused = aiBrainOnline;
    toggleAiBrain();
    setAiAlert(
      nextPaused
        ? 'TESTNET ONLY - Demo · All 5 AI Agents paused by Guardian control.'
        : 'TESTNET ONLY - Demo · All 5 AI Agents resumed and ACTIVE.'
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
          GENESIS ETERNAL 1-50 · FROZEN
        </span>
      </section>

      {/* AI Chat Box AT TOP */}
      <section className="rounded-xl border border-purple-500/35 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="inline-flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-300" />
            <h2 className="text-lg font-bold text-white">Ask PiRC AI (Demo)</h2>
          </div>
          <span className="text-xs font-mono text-purple-300">
            Local Rules · Demo Only
          </span>
        </div>

        {/* Chat History */}
        <div className="max-h-80 overflow-y-auto space-y-3 rounded-lg border border-white/10 bg-[#090B10] p-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed border ${
                    isUser
                      ? 'bg-blue-600/25 border-blue-400/45 text-blue-100'
                      : 'bg-purple-600/25 border-purple-400/45 text-purple-100'
                  }`}
                >
                  <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-mono opacity-80">
                    {isUser ? (
                      <>
                        <User className="w-3 h-3" />
                        <span>User</span>
                      </>
                    ) : (
                      <>
                        <Bot className="w-3 h-3" />
                        <span>PiRC AI (Demo)</span>
                      </>
                    )}
                  </div>
                  <div>{msg.text}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chat Input + Send Button */}
        <form onSubmit={handleSendChat} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask AI: Berapa Pi Score Saya? ..."
            className="flex-1 min-h-[44px] rounded-lg border border-white/15 bg-[#090B10] px-3.5 text-sm text-white placeholder:text-gray-500"
          />
          <button
            type="submit"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>

        <p className="text-xs font-mono text-gray-400">
          Demo Only - Local Rules, No Real LLM, No Real Pi
        </p>
      </section>

      {/* Header & Controls */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
              <BrainCircuit className="w-4 h-4" />
              <span>PiRC-5 &amp; PiRC-21 Constitutional Multi-Agent Quorum</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              AI Agent - Super Intelligence
            </h1>
            <p className="text-sm text-gray-400">
              5 autonomous agents (Trading, Risk, Compliance, Customer, Treasury) operating under 3/5 quorum consensus and Law 1 Do No Harm.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleAskAi}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-4 h-4" />
              Ask AI
            </button>

            <button
              type="button"
              onClick={handlePauseAll}
              className={`min-h-[48px] inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                aiBrainOnline
                  ? 'border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25'
                  : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
              }`}
            >
              {aiBrainOnline ? (
                <PauseCircle className="w-4 h-4" />
              ) : (
                <PlayCircle className="w-4 h-4" />
              )}
              {aiBrainOnline ? 'Pause All Agents (Demo)' : 'Resume All Agents (Demo)'}
            </button>
          </div>
        </div>

        {/* Prompt Bar for Ask AI (Demo) */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Super Intelligence in Demo mode..."
            className="flex-1 min-h-[44px] rounded-lg border border-white/15 bg-[#090B10] px-3.5 text-sm text-white placeholder:text-gray-500"
          />
          <Link
            href="/super-intelligence"
            className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#171C28] px-4 py-2 text-xs font-semibold text-gray-200 hover:border-amber-400/50 hover:text-white whitespace-nowrap shrink-0"
          >
            Open Full Brain V2
          </Link>
        </div>

        {aiAlert && (
          <div
            role="alert"
            className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200 flex items-center justify-between gap-3"
          >
            <span>{aiAlert}</span>
            <button
              type="button"
              onClick={() => setAiAlert(null)}
              className="text-amber-300 hover:text-white underline underline-offset-4 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* 5 Agents Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map((agent) => {
          const accuracy = AGENT_ACCURACY[agent.id] ?? `${aiAccuracy}%`;
          const activeStatus = aiBrainOnline ? 'ACTIVE' : 'PAUSED';

          return (
            <article
              key={agent.id}
              className="rounded-xl border border-white/10 bg-[#11151E] p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-white">{agent.name}</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{agent.role}</p>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold whitespace-nowrap shrink-0 ${
                      aiBrainOnline ? 'text-emerald-400' : 'text-red-300'
                    }`}
                  >
                    Status: {activeStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-[#090B10] p-3 text-xs">
                  <div>
                    <div className="text-gray-400">Accuracy %</div>
                    <div className="mt-0.5 text-base font-bold font-mono tabular-nums text-amber-300">
                      {accuracy}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400">Consensus Vote</div>
                    <div className="mt-0.5 text-base font-bold font-mono text-white">
                      {agent.vote}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-gray-400">
                    Last Decision
                  </div>
                  <p className="text-xs text-gray-200 leading-relaxed">
                    {agent.lastMessage}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  PiRC-21 Compliant
                </span>
                <span className="font-mono">Demo Mode</span>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
