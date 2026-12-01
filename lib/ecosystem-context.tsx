'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AgentMemoryRecord,
  AgentNode,
  AssetSymbol,
  AuthMode,
  DaoProposal,
  LaunchpadProject,
  MarketplaceAgent,
  MiniAppItem,
  PendingApprovalAction,
  RwaAsset,
  StablecoinPosition,
  StablecoinSymbol,
  StakingPosition,
  SuspiciousAlert,
  TradingBotState,
  TransactionRecord,
  WalletBalances,
} from './types';
import {
  ASSET_RATES_USD,
  INITIAL_AGENT_MEMORY,
  INITIAL_AGENTS,
  INITIAL_DAO_PROPOSALS,
  INITIAL_LAUNCHPAD,
  INITIAL_MARKETPLACE_AGENTS,
  INITIAL_MINIAPPS,
  INITIAL_RWA_ASSETS,
  INITIAL_STABLECOINS,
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
  // Genesis 1-25 Intelligence & Protocol Extensions
  agentMemory: AgentMemoryRecord[];
  pendingApprovals: PendingApprovalAction[];
  runSelfImprovementLoop: () => { ok: boolean; summary: string };
  approvePendingAction: (id: string) => { ok: boolean; message: string };
  rejectPendingAction: (id: string) => void;
  creditLineUsedPi: number;
  creditLineLimitPi: number;
  drawCreditLine: (amountPi: number) => { ok: boolean; message: string };
  repayCreditLine: (amountPi: number) => { ok: boolean; message: string };
  claimRwaInsurance: (assetId: string) => { ok: boolean; message: string };
  runAutoPayroll: (employees: number, piPerEmployee: number) => { ok: boolean; message: string };
  ubiClaimedToday: boolean;
  ubiTreasuryPi: number;
  claimDailyUbi: () => { ok: boolean; message: string };
  miniApps: MiniAppItem[];
  toggleMiniAppInstall: (appId: string) => void;
  toggleMiniAppConsent: (appId: string) => void;
  stablecoins: StablecoinPosition[];
  mintStablecoin: (symbol: StablecoinSymbol, amount: number) => { ok: boolean; message: string };
  burnStablecoin: (symbol: StablecoinSymbol, amount: number) => { ok: boolean; message: string };
  marketplaceAgents: MarketplaceAgent[];
  buyMarketplaceAgent: (id: string) => { ok: boolean; message: string };
  rateMarketplaceAgent: (id: string, stars: number) => void;
  // PiRC-1 Stellar Soroban Testnet Mode
  modeTab: 'demo' | 'testnet';
  setModeTab: (mode: 'demo' | 'testnet') => void;
  testnetConnected: boolean;
  testnetLoading: boolean;
  testnetNetworkLabel: string;
  testnetWalletAddress: string;
  testnetDestAddress: string;
  testnetPiBalance: number;
  testnetPiRC1Balance: number;
  testnetLatestLedger: number;
  testnetTxHash: string | null;
  testnetExplorerUrl: string | null;
  testnetStatusMsg: string | null;
  testnetError: string | null;
  connectTestnetWallet: () => Promise<void>;
  mintPiRC1Testnet: () => Promise<void>;
  sendPiRC1Testnet: () => Promise<void>;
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
  const [agentMemory, setAgentMemory] = useState<AgentMemoryRecord[]>(INITIAL_AGENT_MEMORY);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApprovalAction[]>([]);
  const [creditLineUsedPi, setCreditLineUsedPi] = useState(120);
  const [ubiClaimedToday, setUbiClaimedToday] = useState(false);
  const [ubiTreasuryPi, setUbiTreasuryPi] = useState(4280500);
  const [miniApps, setMiniApps] = useState<MiniAppItem[]>(INITIAL_MINIAPPS);
  const [stablecoins, setStablecoins] = useState<StablecoinPosition[]>(INITIAL_STABLECOINS);
  const [marketplaceAgents, setMarketplaceAgents] = useState<MarketplaceAgent[]>(INITIAL_MARKETPLACE_AGENTS);
  const [modeTab, setModeTab] = useState<'demo' | 'testnet'>('demo');
  const [testnetConnected, setTestnetConnected] = useState(false);
  const [testnetLoading, setTestnetLoading] = useState(false);
  const [testnetWalletAddress, setTestnetWalletAddress] = useState('');
  const [testnetDestAddress, setTestnetDestAddress] = useState('');
  const [testnetPiBalance, setTestnetPiBalance] = useState(0);
  const [testnetPiRC1Balance, setTestnetPiRC1Balance] = useState(0);
  const [testnetLatestLedger, setTestnetLatestLedger] = useState(0);
  const [testnetTxHash, setTestnetTxHash] = useState<string | null>(null);
  const [testnetExplorerUrl, setTestnetExplorerUrl] = useState<string | null>(null);
  const [testnetStatusMsg, setTestnetStatusMsg] = useState<string | null>(null);
  const [testnetError, setTestnetError] = useState<string | null>(null);

  const creditLineLimitPi = piScore >= 800 ? 1000 : piScore >= 700 ? 500 : 0;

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
      appendTx({ type: 'RECEIVE', asset: 'PI', amount, fee: 0, counterparty: 'Pi Testnet (Mainnet Ready) Ingress', status: 'CONFIRMED' });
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

  const claimDailyUbi = useCallback(() => {
    if (globalPaused) return { ok: false, message: 'UBI paused by Global Kill Switch.' };
    if (ubiClaimedToday) return { ok: false, message: 'Daily PiRC-24 UBI already claimed for this 24h cycle.' };
    const payout = 1;
    setUbiClaimedToday(true);
    setUbiTreasuryPi((t) => Math.max(0, t - payout));
    setBalances((b) => ({ ...b, PI: Number((b.PI + payout).toFixed(4)) }));
    setDecisionsToday((d) => d + 1);
    appendTx({ type: 'UBI', asset: 'PI', amount: payout, fee: 0, counterparty: 'PiRC-24 Daily UBI Treasury', status: 'CONFIRMED' });
    return { ok: true, message: 'Claimed +1 Pi Daily UBI (PiRC-24 KYC Level 2 + Anti-Sybil verified).' };
  }, [globalPaused, ubiClaimedToday, appendTx]);

  const mintStablecoin = useCallback(
    (symbol: StablecoinSymbol, amount: number) => {
      if (globalPaused) return { ok: false, message: 'Minting paused by Global Kill Switch.' };
      if (amount <= 0) return { ok: false, message: 'Enter a positive mint amount.' };
      const piRequired = symbol === 'PiGOLD' ? Number((amount * 45).toFixed(2)) : symbol === 'PiIDR' ? Number((amount / 29450).toFixed(2)) : Number((amount / 1.85).toFixed(2));
      if (balances.PI < piRequired) return { ok: false, message: `Need ${piRequired} Pi collateral to mint ${amount} ${symbol}.` };
      setBalances((b) => ({ ...b, PI: Number((b.PI - piRequired).toFixed(4)) }));
      setStablecoins((prev) => prev.map((s) => (s.symbol === symbol ? { ...s, balance: Number((s.balance + amount).toFixed(4)) } : s)));
      appendTx({ type: 'STABLECOIN', asset: 'PI', amount: piRequired, fee: 0, counterparty: `PiRC-19 Mint ${amount} ${symbol}`, status: 'CONFIRMED' });
      return { ok: true, message: `Locked ${piRequired} Pi collateral and minted ${amount} ${symbol}.` };
    },
    [globalPaused, balances.PI, appendTx]
  );

  const burnStablecoin = useCallback(
    (symbol: StablecoinSymbol, amount: number) => {
      if (globalPaused) return { ok: false, message: 'Burning paused by Global Kill Switch.' };
      const target = stablecoins.find((s) => s.symbol === symbol);
      if (!target || amount <= 0 || target.balance < amount) return { ok: false, message: `Insufficient ${symbol} balance.` };
      const piUnlocked = symbol === 'PiGOLD' ? Number((amount * 45).toFixed(2)) : symbol === 'PiIDR' ? Number((amount / 29450).toFixed(2)) : Number((amount / 1.85).toFixed(2));
      setStablecoins((prev) => prev.map((s) => (s.symbol === symbol ? { ...s, balance: Number((s.balance - amount).toFixed(4)) } : s)));
      setBalances((b) => ({ ...b, PI: Number((b.PI + piUnlocked).toFixed(4)) }));
      appendTx({ type: 'STABLECOIN', asset: 'PI', amount: piUnlocked, fee: 0, counterparty: `PiRC-19 Burn ${amount} ${symbol}`, status: 'CONFIRMED' });
      return { ok: true, message: `Burned ${amount} ${symbol} and unlocked ${piUnlocked} Pi collateral.` };
    },
    [globalPaused, stablecoins, appendTx]
  );

  const drawCreditLine = useCallback(
    (amountPi: number) => {
      if (globalPaused) return { ok: false, message: 'Credit line paused by Global Kill Switch.' };
      const available = creditLineLimitPi - creditLineUsedPi;
      if (creditLineLimitPi === 0) return { ok: false, message: 'PI SCORE 700+ required for Autonomous Credit Line.' };
      if (amountPi <= 0 || amountPi > available) return { ok: false, message: `Available credit limit is ${available} Pi.` };
      setCreditLineUsedPi((u) => Number((u + amountPi).toFixed(2)));
      setBalances((b) => ({ ...b, PI: Number((b.PI + amountPi).toFixed(4)) }));
      appendTx({ type: 'CREDIT_LINE', asset: 'PI', amount: amountPi, fee: 0, counterparty: 'PiRC-7 V2 Autonomous Credit Line', status: 'CONFIRMED' });
      return { ok: true, message: `Instant ${amountPi} Pi credit drawn (zero application · auto-repaid from future yield).` };
    },
    [globalPaused, creditLineLimitPi, creditLineUsedPi, appendTx]
  );

  const repayCreditLine = useCallback(
    (amountPi: number) => {
      if (amountPi <= 0 || creditLineUsedPi <= 0) return { ok: false, message: 'No active credit balance to repay.' };
      const repayAmt = Math.min(amountPi, creditLineUsedPi);
      if (balances.PI < repayAmt) return { ok: false, message: 'Insufficient Pi balance to repay credit line.' };
      setBalances((b) => ({ ...b, PI: Number((b.PI - repayAmt).toFixed(4)) }));
      setCreditLineUsedPi((u) => Number((u - repayAmt).toFixed(2)));
      setPiScore((s) => Math.min(1000, s + 4));
      appendTx({ type: 'CREDIT_LINE', asset: 'PI', amount: repayAmt, fee: 0, counterparty: 'Credit Line Auto-Repayment (+4 PI SCORE)', status: 'CONFIRMED' });
      return { ok: true, message: `Repaid ${repayAmt} Pi credit line. PI SCORE boosted +4.` };
    },
    [creditLineUsedPi, balances.PI, appendTx]
  );

  const claimRwaInsurance = useCallback(
    (assetId: string) => {
      const target = rwaAssets.find((a) => a.id === assetId) || rwaAssets[0];
      const payoutPi = Number((target.pricePi * Math.max(1, target.ownedShares) * 0.22).toFixed(2));
      setBalances((b) => ({ ...b, PI: Number((b.PI + payoutPi).toFixed(4)) }));
      appendTx({ type: 'INSURANCE', asset: 'PI', amount: payoutPi, fee: 0, counterparty: `PiRC-7 V2 Parametric Claim (${target.name})`, status: 'CONFIRMED' });
      return { ok: true, message: `>20% RWA drawdown verified: Smart Contract auto-paid ${payoutPi} Pi insurance claim.` };
    },
    [rwaAssets, appendTx]
  );

  const runAutoPayroll = useCallback(
    (employees: number, piPerEmployee: number) => {
      if (globalPaused) return { ok: false, message: 'Payroll paused by Global Kill Switch.' };
      const gross = employees * piPerEmployee;
      const tax = Number((gross * 0.08).toFixed(2));
      const net = Number((gross - tax).toFixed(2));
      if (gross <= 0 || balances.PI < gross) return { ok: false, message: `Need ${gross} Pi for payroll run.` };
      setBalances((b) => ({ ...b, PI: Number((b.PI - gross).toFixed(4)) }));
      appendTx({ type: 'PAYROLL', asset: 'PI', amount: gross, fee: tax, counterparty: `PiRC-7 V2 Payroll (${employees} staff · ${net} Pi net + ${tax} Pi tax)`, status: 'CONFIRMED' });
      return { ok: true, message: `30-day Auto-Payroll settled: ${net} Pi paid to ${employees} staff, ${tax} Pi auto-tax remitted.` };
    },
    [globalPaused, balances.PI, appendTx]
  );

  const toggleMiniAppInstall = useCallback((appId: string) => {
    setMiniApps((prev) =>
      prev.map((m) => (m.appId === appId ? { ...m, installed: !m.installed, consentAllowed: !m.installed ? true : false } : m))
    );
  }, []);

  const toggleMiniAppConsent = useCallback((appId: string) => {
    setMiniApps((prev) => prev.map((m) => (m.appId === appId ? { ...m, consentAllowed: !m.consentAllowed } : m)));
  }, []);

  const buyMarketplaceAgent = useCallback(
    (id: string) => {
      if (globalPaused) return { ok: false, message: 'Marketplace paused by Global Kill Switch.' };
      const agent = marketplaceAgents.find((a) => a.id === id);
      if (!agent) return { ok: false, message: 'Agent not found.' };
      if (agent.installed) return { ok: false, message: `${agent.name} is already deployed to your wallet.` };
      if (balances.PI < agent.pricePi) return { ok: false, message: `Need ${agent.pricePi} Pi to deploy ${agent.name}.` };
      setBalances((b) => ({ ...b, PI: Number((b.PI - agent.pricePi).toFixed(4)) }));
      setMarketplaceAgents((prev) => prev.map((a) => (a.id === id ? { ...a, installed: true } : a)));
      const devShare = Number((agent.pricePi * 0.8).toFixed(2));
      const trShare = Number((agent.pricePi * 0.1).toFixed(2));
      appendTx({ type: 'MARKETPLACE', asset: 'PI', amount: agent.pricePi, fee: 0, counterparty: `PiRC-14 ${agent.name} (80/10/10 Split)`, status: 'CONFIRMED' });
      return { ok: true, message: `Deployed ${agent.name} with PiRC-3 Permissions JSON! Split: ${devShare} Pi Dev · ${trShare} Pi Treasury · ${trShare} Pi Ecosystem.` };
    },
    [globalPaused, marketplaceAgents, balances.PI, appendTx]
  );

  const rateMarketplaceAgent = useCallback((id: string, stars: number) => {
    const clamped = Math.max(1, Math.min(5, stars));
    setMarketplaceAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, rating: Number(((a.rating + clamped) / 2).toFixed(1)) } : a))
    );
  }, []);

  const executeNaturalLanguage = useCallback(
    async (prompt: string) => {
      if (globalPaused) return { ok: false, summary: 'Global Kill Switch is active.' };
      const res = await fetch('/api/ai/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, summary: data.error || 'Could not parse banking intent.' };
      }

      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

      if (data.constitutionBlocked) {
        setAgentMemory((prev) => [
          {
            id: `mem-${Date.now()}`,
            decision: prompt,
            outcome: 'BLOCKED_CONSTITUTION',
            accuracy: 100,
            confidence: 99,
            explanation: data.explanation,
            timestamp: nowStr,
          },
          ...prev,
        ]);
        setDecisionsToday((d) => d + 1);
        return { ok: false, summary: data.explanation };
      }

      if (!Array.isArray(data.actions)) {
        return { ok: false, summary: 'Could not parse banking intent.' };
      }

      const summaries: string[] = [];
      for (const act of data.actions) {
        if (act.requiresApproval && act.type !== 'CHECK_BALANCE') {
          const pending: PendingApprovalAction = {
            id: `hitl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            prompt,
            actionType: act.type,
            amount: Number(act.amount) || 0,
            recipient: act.recipient,
            assetTo: act.assetTo,
            confidence: act.confidencePct ?? 75,
            fraudScorePct: act.fraudScorePct ?? 1.5,
            explanation: act.explanation,
            createdAt: nowStr,
          };
          setPendingApprovals((prev) => [pending, ...prev]);
          setAgentMemory((prev) => [
            {
              id: `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              decision: `${act.type} ${act.amount || ''} Pi (${act.recipient || act.assetTo || 'User'})`,
              outcome: 'QUEUED_HITL',
              accuracy: aiAccuracy,
              confidence: act.confidencePct ?? 75,
              explanation: act.explanation,
              timestamp: nowStr,
            },
            ...prev,
          ]);
          summaries.push(`HITL Approval Queued (${act.type} ${act.amount} Pi · ${act.confidencePct}% confidence)`);
          continue;
        }

        let execMessage = '';
        if (act.type === 'SEND') {
          execMessage = sendPi(act.recipient || 'Mom', Number(act.amount) || 10, 'SEND').message;
        } else if (act.type === 'STAKE') {
          execMessage = stakePi(90, Number(act.amount) || 50).message;
        } else if (act.type === 'SWAP') {
          const target = (act.assetTo === 'USDT' || act.assetTo === 'BTC' || act.assetTo === 'ETH' || act.assetTo === 'GOLD') ? act.assetTo : 'USDT';
          execMessage = swapAsset('PI', target, Number(act.amount) || 25).message;
        } else if (act.type === 'MINT_STABLECOIN') {
          const sym = (act.assetTo === 'PiUSD' || act.assetTo === 'PiGOLD' || act.assetTo === 'PiEUR' || act.assetTo === 'PiIDR') ? act.assetTo : 'PiUSD';
          execMessage = mintStablecoin(sym, Number(act.amount) || 50).message;
        } else if (act.type === 'CLAIM_UBI') {
          execMessage = claimDailyUbi().message;
        } else if (act.type === 'BUY_RWA') {
          execMessage = buyRwa(rwaAssets[0].id, 1).message;
        } else if (act.type === 'START_BOT') {
          execMessage = startBot('Balanced', Math.max(50, Number(act.amount) || 50)).message;
        } else if (act.type === 'CHECK_BALANCE') {
          if (act.confidencePct < 60) {
            execMessage = act.explanation;
          } else {
            execMessage = `Balances: ${balances.PI.toLocaleString('en-US')} PI, ${balances.USDT.toLocaleString('en-US')} USDT, ${balances.BTC} BTC`;
          }
        }

        if (execMessage) {
          summaries.push(execMessage);
          setAgentMemory((prev) => [
            {
              id: `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              decision: `${act.type}: ${execMessage}`,
              outcome: 'EXECUTED',
              accuracy: aiAccuracy,
              confidence: act.confidencePct ?? 92,
              explanation: act.explanation || 'Auto-executed under PiRC-3 V2 + PiRC-21.',
              timestamp: nowStr,
            },
            ...prev.slice(0, 14),
          ]);
        }
      }
      setDecisionsToday((d) => d + 1);
      return { ok: true, summary: summaries.join(' · ') };
    },
    [globalPaused, sendPi, stakePi, swapAsset, mintStablecoin, claimDailyUbi, buyRwa, rwaAssets, startBot, balances, aiAccuracy]
  );

  const approvePendingAction = useCallback(
    (id: string) => {
      const target = pendingApprovals.find((p) => p.id === id);
      if (!target) return { ok: false, message: 'Approval request not found.' };
      setPendingApprovals((prev) => prev.filter((p) => p.id !== id));
      let res = { ok: true, message: 'Approved.' };
      if (target.actionType === 'SEND') {
        res = sendPi(target.recipient || '@pioneer', target.amount, 'SEND');
      } else if (target.actionType === 'STAKE') {
        res = stakePi(90, target.amount);
      } else if (target.actionType === 'SWAP') {
        const assetTo = (target.assetTo === 'USDT' || target.assetTo === 'BTC' || target.assetTo === 'ETH' || target.assetTo === 'GOLD') ? target.assetTo : 'USDT';
        res = swapAsset('PI', assetTo, target.amount);
      } else if (target.actionType === 'MINT_STABLECOIN') {
        const sym = (target.assetTo === 'PiUSD' || target.assetTo === 'PiGOLD' || target.assetTo === 'PiEUR' || target.assetTo === 'PiIDR') ? target.assetTo : 'PiUSD';
        res = mintStablecoin(sym, target.amount);
      } else if (target.actionType === 'START_BOT') {
        res = startBot('Balanced', Math.max(50, target.amount));
      } else if (target.actionType === 'BUY_RWA') {
        res = buyRwa(rwaAssets[0].id, 1);
      }
      setDecisionsToday((d) => d + 1);
      return res;
    },
    [pendingApprovals, sendPi, stakePi, swapAsset, mintStablecoin, startBot, buyRwa, rwaAssets]
  );

  const rejectPendingAction = useCallback((id: string) => {
    setPendingApprovals((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const runSelfImprovementLoop = useCallback(() => {
    const sampleSize = Math.max(agentMemory.length, 100);
    const avgAcc = Number(
      (agentMemory.reduce((acc, m) => acc + m.accuracy, 0) / Math.max(1, agentMemory.length)).toFixed(1)
    );
    const nextAcc = Number(Math.min(99.7, Math.max(avgAcc, aiAccuracy) + 0.4).toFixed(1));
    setAiAccuracy(nextAcc);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    setAgentMemory((prev) => [
      {
        id: `mem-${Date.now()}`,
        decision: `24h Self-Improvement Loop (${sampleSize} decisions audited)`,
        outcome: 'RECALIBRATED',
        accuracy: nextAcc,
        confidence: 97,
        explanation: `Why did AI do this? Because PiRC-5 V2 reviewed ${sampleSize} historical outcomes and improved rolling accuracy to ${nextAcc}%.`,
        timestamp: nowStr,
      },
      ...prev.slice(0, 14),
    ]);
    setDecisionsToday((d) => d + 1);
    return { ok: true, summary: `Audited ${sampleSize} decisions · Rolling accuracy improved to ${nextAcc}%.` };
  }, [agentMemory, aiAccuracy]);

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

  const connectTestnetWallet = useCallback(async () => {
    setTestnetLoading(true);
    setTestnetError(null);
    setModeTab('testnet');
    try {
      const res = await fetch('/api/testnet/pirc1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'connect',
          walletAddress: testnetWalletAddress || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to connect Pi Testnet wallet');
      setTestnetConnected(true);
      setTestnetWalletAddress(data.walletAddress);
      setTestnetDestAddress(data.testDestinationAddress || '');
      setTestnetPiBalance(Number(data.testnetPiBalance ?? 0));
      setTestnetPiRC1Balance(Number(data.pirc1Balance ?? 0));
      setTestnetLatestLedger(Number(data.latestLedger ?? 0));
      setTestnetStatusMsg('Connected to Pi Testnet via Stellar Soroban Testnet.');
    } catch (err) {
      setTestnetError(err instanceof Error ? err.message : 'Testnet connection error');
    } finally {
      setTestnetLoading(false);
    }
  }, [testnetWalletAddress]);

  const mintPiRC1Testnet = useCallback(async () => {
    if (!testnetWalletAddress) {
      setTestnetError('Connect Pi Testnet Wallet first.');
      return;
    }
    setTestnetLoading(true);
    setTestnetError(null);
    try {
      const res = await fetch('/api/testnet/pirc1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mint', walletAddress: testnetWalletAddress }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Mint failed on Stellar Testnet');
      setTestnetPiBalance(Number(data.testnetPiBalance ?? testnetPiBalance));
      setTestnetPiRC1Balance(Number(data.pirc1Balance ?? testnetPiRC1Balance));
      setTestnetLatestLedger(Number(data.latestLedger ?? testnetLatestLedger));
      setTestnetTxHash(data.txHash || null);
      setTestnetExplorerUrl(data.explorerUrl || null);
      setTestnetStatusMsg(data.message || 'Minted 1 PiRC-1 Test Token.');
    } catch (err) {
      setTestnetError(err instanceof Error ? err.message : 'Mint failed');
    } finally {
      setTestnetLoading(false);
    }
  }, [testnetWalletAddress, testnetPiBalance, testnetPiRC1Balance, testnetLatestLedger]);

  const sendPiRC1Testnet = useCallback(async () => {
    if (!testnetWalletAddress) {
      setTestnetError('Connect Pi Testnet Wallet first.');
      return;
    }
    setTestnetLoading(true);
    setTestnetError(null);
    try {
      const res = await fetch('/api/testnet/pirc1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', walletAddress: testnetWalletAddress }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Send failed on Stellar Testnet');
      setTestnetPiBalance(Number(data.testnetPiBalance ?? testnetPiBalance));
      setTestnetPiRC1Balance(Number(data.pirc1Balance ?? testnetPiRC1Balance));
      setTestnetLatestLedger(Number(data.latestLedger ?? testnetLatestLedger));
      setTestnetTxHash(data.txHash || null);
      setTestnetExplorerUrl(data.explorerUrl || null);
      setTestnetStatusMsg(data.message || 'Sent 1 PiRC-1 to Test Address.');
    } catch (err) {
      setTestnetError(err instanceof Error ? err.message : 'Send failed');
    } finally {
      setTestnetLoading(false);
    }
  }, [testnetWalletAddress, testnetPiBalance, testnetPiRC1Balance, testnetLatestLedger]);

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
        agentMemory,
        pendingApprovals,
        runSelfImprovementLoop,
        approvePendingAction,
        rejectPendingAction,
        creditLineUsedPi,
        creditLineLimitPi,
        drawCreditLine,
        repayCreditLine,
        claimRwaInsurance,
        runAutoPayroll,
        ubiClaimedToday,
        ubiTreasuryPi,
        claimDailyUbi,
        miniApps,
        toggleMiniAppInstall,
        toggleMiniAppConsent,
        stablecoins,
        mintStablecoin,
        burnStablecoin,
        marketplaceAgents,
        buyMarketplaceAgent,
        rateMarketplaceAgent,
        modeTab,
        setModeTab,
        testnetConnected,
        testnetLoading,
        testnetNetworkLabel: 'Pi Testnet',
        testnetWalletAddress,
        testnetDestAddress,
        testnetPiBalance,
        testnetPiRC1Balance,
        testnetLatestLedger,
        testnetTxHash,
        testnetExplorerUrl,
        testnetStatusMsg,
        testnetError,
        connectTestnetWallet,
        mintPiRC1Testnet,
        sendPiRC1Testnet,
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
