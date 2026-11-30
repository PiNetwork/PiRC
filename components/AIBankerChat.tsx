'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export function AIBankerChat() {
  const {
    balances,
    sendPi,
    claimDailyUbi,
    mintStablecoin,
    executeNaturalLanguage,
    pendingApprovals,
  } = useEcosystem();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    {
      role: 'ai',
      text: 'Welcome to KOSASIH AI Banker (PiRC-21 Guarded). Try "Send 10 Pi to Mom and stake 50 Pi", "Swap 25 Pi to USDT", or "Claim daily UBI".',
    },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const pushAi = (text: string) => {
    setMessages((prev) => [...prev, { role: 'ai', text }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;
    setMessages((prev) => [...prev, { role: 'user', text: cmd }]);
    setInput('');
    const result = await executeNaturalLanguage(cmd);
    pushAi(result.summary);
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="min-h-[48px] flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#11151E] px-4 py-3 text-sm font-semibold text-amber-300 shadow-xl hover:bg-[#171C28] transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          AI Banker{pendingApprovals.length > 0 ? ` (${pendingApprovals.length})` : ''}
        </button>
      ) : (
        <div className="w-80 sm:w-96 rounded-xl border border-amber-500/30 bg-[#11151E] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-amber-500/20 px-4 py-3 bg-[#171C28]">
            <span className="text-sm font-semibold text-amber-300">KOSASIH AI Banker · PiRC-21</span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close AI Banker"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 border-b border-white/10 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                const res = sendPi('@pioneer_contact', 10);
                pushAi(res.message);
              }}
              className="min-h-[42px] rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
            >
              Send 10 Pi
            </button>
            <button
              onClick={() =>
                pushAi(
                  `Balances: ${balances.PI.toLocaleString('en-US')} PI · ${balances.USDT.toLocaleString('en-US')} USDT · ${balances.BTC} BTC · ${balances.ETH} ETH · ${balances.GOLD} GOLD`
                )
              }
              className="min-h-[42px] rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
            >
              Check Balance
            </button>
            <button
              onClick={() => {
                const res = claimDailyUbi();
                pushAi(res.message);
              }}
              className="min-h-[42px] rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
            >
              Claim Daily UBI
            </button>
            <button
              onClick={() => {
                const res = mintStablecoin('PiUSD', 50);
                pushAi(res.message);
              }}
              className="min-h-[42px] rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
            >
              Mint 50 PiUSD
            </button>
          </div>

          <div ref={listRef} className="h-56 overflow-y-auto p-3 space-y-2 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-lg p-2.5 ${
                  m.role === 'ai'
                    ? 'bg-[#171C28] text-gray-200 border border-white/10'
                    : 'bg-amber-500/20 text-amber-100 ml-6 border border-amber-500/30'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/10 p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Send 10 Pi to Mom and stake 50 Pi"
              className="flex-1 min-h-[48px] rounded-lg bg-[#090B10] border border-white/15 px-3 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              aria-label="Send command"
              className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg bg-amber-500 text-black hover:bg-amber-400"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
