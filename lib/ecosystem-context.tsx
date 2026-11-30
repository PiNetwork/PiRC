'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AgentNode,
  AssetSymbol,
  AuthMode,
  DaoProposal,
  LaunchpadProject,
  RwaAsset,
  StakingPosition,
  SuspiciousAlert,
  TradingBotState,
  TransactionRecord,
  WalletBalances,
} from './types';
import {
  ASSET_RATES_USD,
  INITIAL_AGENTS,
  INITIAL_DAO_PROPOSALS,
  INITIAL_LAUNCHPAD,
  INITIAL_RWA_ASSETS,
  INITIAL_SUSPICIOUS_ALERTS,
  INITIAL_TRANSACTIONS,
} from './data';
import { authenticateWithPi } from './pi-sdk';

interface EcosystemContextValue {
  authMode: AuthMode;
  username: string;
  walletAddress: string;
  piScore: number;
  balances: WalletBalances;
  transactions: TransactionRecord[];
  rwaAssets: RwaAsset[];
  stakingPositions: StakingPosition[];
  bot: TradingBotState;
  daoProposals: DaoProposal[];
  launchpadProjects: LaunchpadProject[];
  agents: AgentNode[];
  suspiciousAlerts: SuspiciousAlert[];
  globalPaused: boolean;
  aiBrainOnline: boolean;
  decisionsToday: number;
  aiAccuracy: number;
  copiedTraders: string[];
  founderUnlocked: boolean;
  securityScore: number;
  twoFactorEnabled: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  loginWithPi: () => Promise<void>;
  enterDemo: () => void;
  logout: () => void;
  sendPi: (recipient: string, amount: number, type?: TransactionRecord['type']) => { ok: boolean; message: string };
  receivePi: (amount: number) => void;
  withdrawExternal: (address: string, amount: number) => { ok: boolean; message: string };
  swapAsset: (from: AssetSymbol, to: AssetSymbol, amount: number) => { ok: boolean; message: string };
  stakePi: (days: 30 | 90 | 365, amount: number) => { ok: boolean; message: string };
  claimStakingRewards: () => number;
  buyRwa: (assetId: string, shares: number) => { ok: boolean; message: string };
  startBot: (tier: TradingBotState['tier'], amountPi: number) => { ok: boolean; message: string };
  stopBot: () => void;
  withdrawBotProfit: () => number;
  voteProposal: (id: string, support: boolean) => void;
  createProposal: (title: string, description: string) => void;
  investLaunchpad: (id: string, amountPi: number) => { ok: boolean; message: string };
  toggleCopyTrader: (handle: string) => void;
  earnAcademyPi: () => void;
  executeNaturalLanguage: (prompt: string) => Promise<{ ok: boolean; summary: string }>;
  toggleAiBrain: () => void;
  retrainAi: () => void;
  toggleGlobalKillSwitch: () => void;
  updateAlertStatus: (id: string, status: SuspiciousAlert['status']) => void;
  unlockFounder: (pin: string) => Promise<{ ok: boolean; message: string }>;
  toggleTwoFactor: () => void;
  exportCsvData: () => void;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

function makeTxHash(): string {
  const chars = '0123456789abcdef';
  let out = '0x';
  for (let i = 0; i < 40; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function EcosystemProvider({ children }: { children: React.ReactNode }) {
  const [authMode, setAuthMode] = useState<AuthMode>('demo');
  const [username, setUsername] = useState('@demo_user');
  const [walletAddress, setWalletAddress] = useState('GBDEMO7KOSASIH88412PIONEER');
  const [piScore, setPiScore] = useState(842);
  const [balances, setBalances] = useState<WalletBalances>({
    PI: 12500,
    USDT: 4200,
    BTC: 0.18,
    ETH: 2.45,
    GOLD: 1.5,
  });
  const [transactions, setTransactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [rwaAssets, setRwaAssets] = useState<RwaAsset[]>(INITIAL_RWA_ASSETS);
  const [stakingPositions, setStakingPositions] = useState<StakingPosition[]>([
    { id: 'stk-1', days: 365, apy: 25, amountPi: 500, accruedRewardPi: 14.2, startedAt: '2026-11-01' },
  ]);
  const [bot, setBot] = useState<TradingBotState>({
    tier: 'Balanced',
    monthlyRate: 15,
    risk: 'Medium Risk',
    active: true,
    allocatedPi: 250,
    liveProfitPi: 18.42,
  });
  const [daoProposals, setDaoProposals] = useState<DaoProposal[]>(INITIAL_DAO_PROPOSALS);
  const [launchpadProjects, setLaunchpadProjects] = useState<LaunchpadProject[]>(INITIAL_LAUNCHPAD);
  const [agents, setAgents] = useState<AgentNode[]>(INITIAL_AGENTS);
  const [suspiciousAlerts, setSuspiciousAlerts] = useState<SuspiciousAlert[]>(INITIAL_SUSPICIOUS_ALERTS);
  const [globalPaused, setGlobalPaused] = useState(false);
  const [aiBrainOnline, setAiBrainOnline] = useState(true);
  const [decisionsToday, setDecisionsToday] = useState(1428);
  const [aiAccuracy, setAiAccuracy] = useState(96.8);
  const [copiedTraders, setCopiedTraders] = useState<string[]>(['@cairo_whale']);
  const [founderUnlocked, setFounderUnlocked] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [securityScore, setSecurityScore] = useState(95);
  const [activeTab, setActiveTab] = useState('overview');

  // Live 5-second AI Trading Bot profit updates
  useEffect(() => {
    if (!bot.active || globalPaused || !aiBrainOnline) return;
    const timer = setInterval(() => {
      setBot((prev) => {
        const tick = (prev.allocatedPi * (prev.monthlyRate / 100)) / 1200;
        return { ...prev, liveProfitPi: Number((prev.liveProfitPi + tick).toFixed(4)) };
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [bot.active, globalPaused, aiBrainOnline]);

  const appendTx = useCallback((entry: Omit<TransactionRecord, 'id' | 'txHash' | 'timestamp' | 'explorerUrl'>) => {
    const hash = makeTxHash();
    const record: TransactionRecord = {
      ...entry,
      id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      txHash: hash,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      explorerUrl: `https://blockexplorer.minepi.com/tx/${hash}`,
    };
    setTransactions((prev) => [record, ...prev]);
    return record;
  }, []);

  const loginWithPi = useCallback(async () => {
    const res = await authenticateWithPi();
    setAuthMode('pi');
    setUsername(res.username);
    setWalletAddress(res.walletAddress);
  }, []);

  const enterDemo = useCallback(() => {
    setAuthMode('demo');
    setUsername('@demo_user');
    setWalletAddress('GBDEMO7KOSASIH88412PIONEER');
  }, []);

  const logout = useCallback(() => {
    setAuthMode('guest');
    setFounderUnlocked(false);
  }, []);

  const sendPi = useCallback(
    (recipient: string, amount: number, type: TransactionRecord['type'] = 'SEND') => {
      if (globalPaused) return { ok: false, message: 'Protocol paused by Global Kill Switch.' };
      if (!recipient.trim() || amount <= 0) return { ok: false, message: 'Enter a valid recipient and amount.' };
      const fee = type === 'REMITTANCE' ? 0.5 : 0.01;
      if (balances.PI < amount + fee) return { ok: false, message: 'Insufficient Pi balance.' };
      setBalances((b) => ({ ...b, PI: Number((b.PI - amount - fee).toFixed(4)) }));
      const tx = appendTx({ type, asset: 'PI', amount, fee, counterparty: recipient, status: 'CONFIRMED' });
      setDecisionsToday((d) => d + 1);
      return { ok: true, message: `Sent ${amount} Pi (${tx.txHash.slice(0, 12)}...)` };
    },
    [globalPaused, balances.PI, appendTx]
  );

  const receivePi = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      setBalances((b) => ({ ...b, PI: Number((b.PI + amount).toFixed(4)) }));
      appendTx({ type: 'RECEIVE', asset: 'PI', amount, fee: 0, counterparty: 'Pi Mainnet Ingress', status: 'CONFIRMED' });
    },
    [appendTx]
  );

  const withdrawExternal = useCallback(
    (address: string, amount: number) => {
      if (globalPaused) return { ok: false, message: 'Withdrawals paused by Global Kill Switch.' };
      if (!address.trim() || address.trim().length < 10) return { ok: false, message: 'Enter a valid external wallet address.' };
      const fee = 0.05;
      if (amount <= 0 || balances.PI < amount + fee) return { ok: false, message: 'Insufficient Pi balance for withdrawal.' };
      setBalances((b) => ({ ...b, PI: Number((b.PI - amount - fee).toFixed(4)) }));
      const tx = appendTx({ type: 'WITHDRAW', asset: 'PI', amount, fee, counterparty: address.trim(), status: 'CONFIRMED' });
      return { ok: true, message: `Withdrew ${amount} Pi to external wallet (${tx.txHash.slice(0, 12)}...)` };
    },
    [globalPaused, balances.PI, appendTx]
  );

  const swapAsset = useCallback(
    (from: AssetSymbol, to: AssetSymbol, amount: number) => {
      if (globalPaused) return { ok: false, message: 'Swaps paused by Global Kill Switch.' };
      if (from === to || amount <= 0) return { ok: false, message: 'Choose two distinct assets and a positive amount.' };
      if (balances[from] < amount) return { ok: false, message: `Insufficient ${from} balance.` };
      const usdValue = amount * ASSET_RATES_USD[from];
      const received = Number(((usdValue * 0.998) / ASSET_RATES_USD[to]).toFixed(6));
      setBalances((b) => ({
        ...b,
        [from]: Number((b[from] - amount).toFixed(6)),
        [to]: Number((b[to] + received).toFixed(6)),
      }));
      appendTx({ type: 'SWAP', asset: from, amount, fee: 0.002 * amount, counterparty: `${from} -> ${to} (${received} ${to})`, status: 'CONFIRMED' });
      return { ok: true, message: `Swapped ${amount} ${from} for ${received} ${to}.` };
    },
    [globalPaused, balances, appendTx]
  );

  const stakePi = useCallback(
    (days: 30 | 90 | 365, amount: number) => {
      if (globalPaused) return { ok: false, message: 'Staking paused by Global Kill Switch.' };
      if (amount <= 0 || balances.PI < amount) return { ok: false, message: 'Insufficient Pi balance to stake.' };
      const apy = days === 30 ? 5 : days === 90 ? 12 : 25;
      setBalances((b) => ({ ...b, PI: Number((b.PI - amount).toFixed(4)) }));
      setStakingPositions((prev) => [
        { id: `stk-${Date.now()}`, days, apy, amountPi: amount, accruedRewardPi: Number(((amount * apy) / 100 / 365).toFixed(4)), startedAt: new Date().toISOString().slice(0, 10) },
        ...prev,
      ]);
      setPiScore((s) => Math.min(1000, s + 5));
      appendTx({ type: 'STAKE', asset: 'PI', amount, fee: 0, counterparty: `PiRC-7 Pool (${days}d @ ${apy}% APY)`, status: 'CONFIRMED' });
      return { ok: true, message: `Staked ${amount} Pi for ${days} days at ${apy}% APY.` };
    },
    [globalPaused, balances.PI, appendTx]
  );

  const claimStakingRewards = useCallback(() => {
    const total = stakingPositions.reduce((acc, s) => acc + s.accruedRewardPi, 0);
    if (total <= 0) return 0;
    setBalances((b) => ({ ...b, PI: Number((b.PI + total).toFixed(4)) }));
    setStakingPositions((prev) => prev.map((s) => ({ ...s, accruedRewardPi: 0 })));
    appendTx({ type: 'CLAIM', asset: 'PI', amount: Number(total.toFixed(4)), fee: 0, counterparty: '24h Auto-Staking Rewards', status: 'CONFIRMED' });
    return Number(total.toFixed(4));
  }, [stakingPositions, appendTx]);

  const buyRwa = useCallback(
    (assetId: string, shares: number) => {
      if (globalPaused) return { ok: false, message: 'Marketplace paused by Global Kill Switch.' };
      const target = rwaAssets.find((a) => a.id === assetId);
      if (!target || shares <= 0 || shares > target.availableShares) return { ok: false, message: 'Invalid RWA share quantity.' };
      const cost = target.pricePi * shares;
      if (balances.PI < cost) return { ok: false, message: `Need ${cost} Pi to buy ${shares} share(s).` };
      setBalances((b) => ({ ...b, PI: Number((b.PI - cost).toFixed(4)) }));
      const certId = target.certificateId || `PiRC4-NFT-${Math.floor(1000 + Math.random() * 9000)}`;
      setRwaAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? { ...a, availableShares: a.availableShares - shares, ownedShares: a.ownedShares + shares, certificateId: certId }
            : a
        )
      );
      appendTx({ type: 'BUY_RWA', asset: 'PI', amount: cost, fee: 0.1, counterparty: `${target.name} (${shares} shares)`, status: 'CONFIRMED' });
      return { ok: true, message: `Acquired ${shares} fractional share(s) + NFT ${certId}` };
    },
    [globalPaused, rwaAssets, balances.PI, appendTx]
  );

  const startBot = useCallback(
    (tier: TradingBotState['tier'], amountPi: number) => {
      if (globalPaused) return { ok: false, message: 'Trading bots paused by Global Kill Switch.' };
      if (amountPi < 50) return { ok: false, message: 'Minimum 50 Pi required to activate AI Trading Bot.' };
      if (balances.PI < amountPi) return { ok: false, message: 'Insufficient Pi balance.' };
      const monthlyRate = tier === 'Conservative' ? 8 : tier === 'Balanced' ? 15 : 30;
      const risk = tier === 'Conservative' ? 'Low Risk' : tier === 'Balanced' ? 'Medium Risk' : 'High Risk';
      setBalances((b) => ({ ...b, PI: Number((b.PI - amountPi).toFixed(4)) }));
      setBot((prev) => ({ tier, monthlyRate, risk, active: true, allocatedPi: prev.allocatedPi + amountPi, liveProfitPi: prev.liveProfitPi }));
      appendTx({ type: 'STAKE', asset: 'PI', amount: amountPi, fee: 0, counterparty: `AI Bot (${tier} ${monthlyRate}%/mo)`, status: 'CONFIRMED' });
      return { ok: true, message: `Activated ${tier} AI Bot with ${amountPi} Pi.` };
    },
    [globalPaused, balances.PI, appendTx]
  );

  const stopBot = useCallback(() => {
    setBot((prev) => ({ ...prev, active: false }));
  }, []);

  const withdrawBotProfit = useCallback(() => {
    const profit = Number(bot.liveProfitPi.toFixed(4));
    if (profit <= 0) return 0;
    setBalances((b) => ({ ...b, PI: Number((b.PI + profit).toFixed(4)) }));
    setBot((prev) => ({ ...prev, liveProfitPi: 0 }));
    appendTx({ type: 'BOT_PROFIT', asset: 'PI', amount: profit, fee: 0, counterparty: `AI Bot (${bot.tier}) Profit`, status: 'CONFIRMED' });
    return profit;
  }, [bot.liveProfitPi, bot.tier, appendTx]);

  const voteProposal = useCallback((id: string, support: boolean) => {
    setDaoProposals((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const yesVotes = support ? p.yesVotes + 5000 : p.yesVotes;
        const noVotes = !support ? p.noVotes + 5000 : p.noVotes;
        const status = yesVotes >= p.quorum && yesVotes > noVotes ? 'AUTO_EXECUTED' : p.status;
        return { ...p, yesVotes, noVotes, status };
      })
    );
  }, []);

  const createProposal = useCallback((title: string, description: string) => {
    if (!title.trim()) return;
    setDaoProposals((prev) => [
      { id: `prop-${Date.now()}`, title: title.trim(), description: description.trim() || 'Pioneer governance upgrade proposal.', yesVotes: 5000, noVotes: 0, quorum: 150000, status: 'ACTIVE' },
      ...prev,
    ]);
  }, []);

  const investLaunchpad = useCallback(
    (id: string, amountPi: number) => {
      if (globalPaused) return { ok: false, message: 'Launchpad paused by Global Kill Switch.' };
      if (amountPi <= 0 || balances.PI < amountPi) return { ok: false, message: 'Insufficient Pi balance.' };
      const proj = launchpadProjects.find((p) => p.id === id);
      if (!proj) return { ok: false, message: 'Project not found.' };
      setBalances((b) => ({ ...b, PI: Number((b.PI - amountPi).toFixed(4)) }));
      setLaunchpadProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, raisedPi: p.raisedPi + amountPi, myContributionPi: p.myContributionPi + amountPi } : p))
      );
      appendTx({ type: 'LAUNCHPAD', asset: 'PI', amount: amountPi, fee: 0, counterparty: proj.name, status: 'CONFIRMED' });
      return { ok: true, message: `Invested ${amountPi} Pi in ${proj.name}.` };
    },
    [globalPaused, balances.PI, launchpadProjects, appendTx]
  );

  const toggleCopyTrader = useCallback((handle: string) => {
    setCopiedTraders((prev) => (prev.includes(handle) ? prev.filter((h) => h !== handle) : [...prev, handle]));
  }, []);

  const earnAcademyPi = useCallback(() => {
    setBalances((b) => ({ ...b, PI: Number((b.PI + 1).toFixed(4)) }));
    appendTx({ type: 'ACADEMY', asset: 'PI', amount: 1, fee: 0, counterparty: 'PiRC Academy Quiz Reward + NFT', status: 'CONFIRMED' });
  }, [appendTx]);

  const executeNaturalLanguage = useCallback(
    async (prompt: string) => {
      if (globalPaused) return { ok: false, summary: 'Global Kill Switch is active.' };
      const res = await fetch('/api/ai/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.actions)) {
        return { ok: false, summary: data.error || 'Could not parse banking intent.' };
      }

      const summaries: string[] = [];
      for (const act of data.actions) {
        if (act.type === 'SEND') {
          const r = sendPi(act.recipient || 'Mom', Number(act.amount) || 10, 'SEND');
          summaries.push(r.message);
        } else if (act.type === 'STAKE') {
          const r = stakePi(90, Number(act.amount) || 50);
          summaries.push(r.message);
        } else if (act.type === 'BUY_RWA') {
          const r = buyRwa(rwaAssets[0].id, 1);
          summaries.push(r.message);
        } else if (act.type === 'START_BOT') {
          const r = startBot('Balanced', Math.max(50, Number(act.amount) || 50));
          summaries.push(r.message);
        } else if (act.type === 'CHECK_BALANCE') {
          summaries.push(`Balances: ${balances.PI} PI, ${balances.USDT} USDT, ${balances.BTC} BTC`);
        }
      }
      setDecisionsToday((d) => d + 1);
      return { ok: true, summary: summaries.join(' · ') };
    },
    [globalPaused, sendPi, stakePi, buyRwa, rwaAssets, startBot, balances]
  );

  const toggleAiBrain = useCallback(() => {
    setAiBrainOnline((online) => {
      const next = !online;
      setAgents((prev) => prev.map((a) => ({ ...a, status: next ? 'ONLINE' : 'PAUSED' })));
      return next;
    });
  }, []);

  const retrainAi = useCallback(() => {
    setAiAccuracy((acc) => Number(Math.min(99.6, acc + 0.3).toFixed(1)));
    setDecisionsToday((d) => d + 12);
  }, []);

  const toggleGlobalKillSwitch = useCallback(() => {
    setGlobalPaused((p) => !p);
  }, []);

  const updateAlertStatus = useCallback((id: string, status: SuspiciousAlert['status']) => {
    setSuspiciousAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const unlockFounder = useCallback(async (pin: string) => {
    const res = await fetch('/api/founder/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const data = await res.json();
    if (res.ok && data.authorized) {
      setFounderUnlocked(true);
      return { ok: true, message: 'Founder God Mode activated.' };
    }
    return { ok: false, message: data.message || 'Invalid Founder PIN.' };
  }, []);

  const toggleTwoFactor = useCallback(() => {
    setTwoFactorEnabled((v) => {
      const next = !v;
      setSecurityScore(next ? 95 : 78);
      return next;
    });
  }, []);

  const exportCsvData = useCallback(() => {
    const header = 'id,txHash,type,asset,amount,fee,counterparty,status,timestamp\n';
    const rows = transactions
      .map((t) => `${t.id},${t.txHash},${t.type},${t.asset},${t.amount},${t.fee},"${t.counterparty}",${t.status},${t.timestamp}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kosasih-pirc-ecosystem-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [transactions]);

  return (
    <EcosystemContext.Provider
      value={{
        authMode,
        username,
        walletAddress,
        piScore,
        balances,
        transactions,
        rwaAssets,
        stakingPositions,
        bot,
        daoProposals,
        launchpadProjects,
        agents,
        suspiciousAlerts,
        globalPaused,
        aiBrainOnline,
        decisionsToday,
        aiAccuracy,
        copiedTraders,
        founderUnlocked,
        securityScore,
        twoFactorEnabled,
        activeTab,
        setActiveTab,
        loginWithPi,
        enterDemo,
        logout,
        sendPi,
        receivePi,
        withdrawExternal,
        swapAsset,
        stakePi,
        claimStakingRewards,
        buyRwa,
        startBot,
        stopBot,
        withdrawBotProfit,
        voteProposal,
        createProposal,
        investLaunchpad,
        toggleCopyTrader,
        earnAcademyPi,
        executeNaturalLanguage,
        toggleAiBrain,
        retrainAi,
        toggleGlobalKillSwitch,
        updateAlertStatus,
        unlockFounder,
        toggleTwoFactor,
        exportCsvData,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
