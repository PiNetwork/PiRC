'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEcosystem } from '@/lib/ecosystem-context';
import { ASSET_RATES_USD } from '@/lib/data';

export function Navbar() {
  const pathname = usePathname();
  const { authMode, username, loginWithPi, piScore, balances } = useEcosystem();

  const demoTotalUsd =
    balances.PI * ASSET_RATES_USD.PI +
    balances.USDT * ASSET_RATES_USD.USDT +
    balances.BTC * ASSET_RATES_USD.BTC +
    balances.ETH * ASSET_RATES_USD.ETH +
    balances.GOLD * ASSET_RATES_USD.GOLD;

  const navItems = [
    { href: '/', label: 'Ecosystem' },
    { href: '/super-intelligence', label: 'Super AI' },
    { href: '/hyper-intelligence', label: 'Hyper AI' },
    { href: '/autonomous-banking', label: 'Banking' },
    { href: '/pirc-protocols', label: 'PiRC 1-50' },
    { href: '/audit-mainnet', label: 'Audit & Mainnet' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/15 bg-[#090B10]/95 backdrop-blur-md">
      <div className="border-b border-white/5 bg-[#0D1017] px-4 sm:px-6 py-1.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">
              GENESIS ETERNAL 1-50 UNTOUCHABLE
            </span>
            <span className="font-mono text-gray-400">
              Runtime: Stellar Soroban Rust WASM + Pi Network Testnet (Mainnet Ready)
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span className="text-amber-300">Pi Score: {piScore}/1000</span>
            <span className="text-gray-300">
              Demo Balance: ${demoTotalUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 py-3">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0"
        >
          KOSASIH PiRC
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-amber-400 underline underline-offset-8 decoration-amber-400'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            onClick={loginWithPi}
            className="min-h-[44px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            {authMode === 'pi' ? `${username} · Pi Auth` : 'Launch App with Pi'}
          </button>
        </div>
      </div>
    </header>
  );
}
