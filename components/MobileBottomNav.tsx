'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Home, Wallet, Building2, BrainCircuit, UserCheck } from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export function MobileBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { setActiveTab } = useEcosystem();

  const navigateTab = (tab: string, route = '/') => {
    setActiveTab(tab);
    if (pathname !== route) {
      router.push(route);
    }
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-amber-500/20 bg-[#090B10]/95 backdrop-blur-md grid grid-cols-5"
    >
      <button
        onClick={() => navigateTab('overview', '/')}
        className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-2 text-xs text-gray-300 hover:text-amber-400"
      >
        <Home className="w-4 h-4" />
        <span>Home</span>
      </button>
      <button
        onClick={() => router.push('/wallet')}
        className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-2 text-xs ${
          pathname === '/wallet' ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400'
        }`}
      >
        <Wallet className="w-4 h-4" />
        <span>Wallet</span>
      </button>
      <button
        onClick={() => router.push('/rwa')}
        className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-2 text-xs ${
          pathname === '/rwa' ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400'
        }`}
      >
        <Building2 className="w-4 h-4" />
        <span>RWA</span>
      </button>
      <button
        onClick={() => router.push('/ai')}
        className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-2 text-xs ${
          pathname === '/ai' || pathname === '/super-intelligence'
            ? 'text-amber-400'
            : 'text-gray-300 hover:text-amber-400'
        }`}
      >
        <BrainCircuit className="w-4 h-4" />
        <span>AI</span>
      </button>
      <button
        onClick={() => router.push('/profile')}
        className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-2 text-xs ${
          pathname === '/profile' ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400'
        }`}
      >
        <UserCheck className="w-4 h-4" />
        <span>Profile</span>
      </button>
    </nav>
  );
}
