'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Award,
  Check,
  Edit3,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useEcosystem } from '@/lib/ecosystem-context';

export default function ProfilePage() {
  const { piScore, balances, walletAddress, rwaAssets } = useEcosystem();

  const [displayName, setDisplayName] = useState('Kosasih');
  const [did] = useState('did:pi:kosasih');
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('Kosasih');
  const [profileAlert, setProfileAlert] = useState<string | null>(null);

  const ownedAssets = rwaAssets.filter((a) => a.ownedShares > 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'Kosasih';
    setDisplayName(cleaned);
    setEditing(false);
    setProfileAlert(
      `TESTNET ONLY - Demo · Profile updated locally for ${cleaned} (${did}).`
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

      {/* Profile Header */}
      <section className="rounded-xl border border-amber-500/25 bg-[#11151E] p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
              <UserCheck className="w-4 h-4" />
              <span>PiRC-8 &amp; PiRC-15 Identity Standard · Demo Mode</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Profile - Pioneer Profile
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-300">
              <span>
                Name: <strong className="text-white">{displayName}</strong>
              </span>
              <span aria-hidden="true" className="text-gray-600">·</span>
              <span className="font-mono text-amber-300">DID: {did}</span>
            </div>
            <p className="text-xs font-mono text-gray-400 break-all">
              Bound Sovereign Address: {walletAddress}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-lg border border-amber-500/30 bg-[#090B10] px-4 py-3">
              <div className="text-xs text-gray-400">Pi Score</div>
              <div className="text-2xl font-bold text-amber-300 font-mono tabular-nums">
                {piScore}/1000
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#090B10] px-4 py-3">
              <div className="text-xs text-gray-400">Wallet</div>
              <div className="text-2xl font-bold text-white font-mono tabular-nums">
                {balances.PI.toLocaleString('en-US', { maximumFractionDigits: 2 })} Pi
              </div>
            </div>
          </div>
        </div>

        {/* Profile Actions */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-gray-400">
              Pioneer Identity Controls (Demo simulation only)
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              KYC Level 2 · Pi Auth Verified (Demo)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing((prev) => !prev);
                setDraftName(displayName);
              }}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-black hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Edit3 className="w-4 h-4" />
              Edit Profile (Demo)
            </button>

            <Link
              href="/rwa"
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#171C28] px-5 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/15 transition-colors whitespace-nowrap shrink-0"
            >
              <Award className="w-4 h-4" />
              View My RWA (Demo)
            </Link>

            <Link
              href="/wallet"
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#171C28] px-5 py-2.5 text-sm font-semibold text-white hover:border-amber-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Wallet className="w-4 h-4" />
              Open Sovereign Wallet
            </Link>
          </div>

          {editing && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-lg border border-white/10 bg-[#090B10] p-4 flex flex-col sm:flex-row sm:items-end gap-3"
            >
              <div className="flex-1 space-y-1">
                <label className="block text-xs text-gray-400">
                  Pioneer Display Name (Demo)
                </label>
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-white/15 bg-[#11151E] px-3 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-black hover:bg-amber-400 whitespace-nowrap shrink-0"
              >
                <Check className="w-4 h-4" />
                Save Profile (Demo)
              </button>
            </form>
          )}

          {profileAlert && (
            <div
              role="alert"
              className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-xs font-mono text-amber-200 flex items-center justify-between gap-3"
            >
              <span>{profileAlert}</span>
              <button
                type="button"
                onClick={() => setProfileAlert(null)}
                className="text-amber-300 hover:text-white underline underline-offset-4 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Owned RWA Portfolio Snapshot */}
      <section className="rounded-xl border border-white/10 bg-[#11151E] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="text-lg font-semibold text-white">
            My RWA Ownership Certificates (Demo)
          </h2>
          <Link
            href="/rwa"
            className="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200 underline underline-offset-4"
          >
            View My RWA (Demo)
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ownedAssets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-lg border border-white/10 bg-[#171C28] p-4 flex items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-white">{asset.name}</div>
                <div className="text-xs font-mono text-amber-300">
                  {asset.certificateId ?? 'PiRC-4 Certificate'}
                </div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-sm font-bold text-white">
                  {asset.ownedShares} Shares
                </div>
                <div className="text-xs text-emerald-400">{asset.apy}% APY</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
