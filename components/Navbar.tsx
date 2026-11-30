'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEcosystem } from '@/lib/ecosystem-context';

export function Navbar() {
  const pathname = usePathname();
  const { authMode, username, loginWithPi } = useEcosystem();

  const navItems = [
    { href: '/', label: 'Ecosystem' },
    { href: '/super-intelligence', label: 'Super AI' },
    { href: '/hyper-intelligence', label: 'Hyper AI' },
    { href: '/autonomous-banking', label: 'Banking' },
    { href: '/pirc-protocols', label: 'PiRC 1-10' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/15 bg-[#090B10]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 py-3">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0"
        >
          KOSASIH
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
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
            className="min-h-[48px] rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            {authMode === 'pi' ? `${username} · Pi Auth` : 'Launch App with Pi'}
          </button>
        </div>
      </div>
    </header>
  );
}
