export type AuthMode = 'guest' | 'demo' | 'pi';

export type AssetSymbol = 'PI' | 'USDT' | 'BTC' | 'ETH' | 'GOLD';

export interface WalletBalances {
  PI: number;
  USDT: number;
  BTC: number;
  ETH: number;
  GOLD: number;
}

export interface TransactionRecord {
  id: string;
  txHash: string;
  type:
    | 'SEND'
    | 'RECEIVE'
    | 'WITHDRAW'
    | 'STAKE'
    | 'CLAIM'
    | 'SWAP'
    | 'BUY_RWA'
    | 'REMITTANCE'
    | 'LOAN'
    | 'DIVIDEND'
    | 'BOT_PROFIT'
    | 'LAUNCHPAD'
    | 'ACADEMY'
    | 'INVOICE';
  asset: AssetSymbol;
  amount: number;
  fee: number;
  counterparty: string;
  status: 'CONFIRMED' | 'PENDING_APPROVAL' | 'BLOCKED_FRAUD';
  timestamp: string;
  explorerUrl: string;
}

export interface RwaAsset {
  id: string;
  name: string;
  country: string;
  valuationUsd: number;
  pricePi: number;
  apy: number;
  image: string;
  totalShares: number;
  availableShares: number;
  ownedShares: number;
  certificateId?: string;
}

export interface StakingPosition {
  id: string;
  days: 30 | 90 | 365;
  apy: number;
  amountPi: number;
  accruedRewardPi: number;
  startedAt: string;
}

export interface TradingBotState {
  tier: 'Conservative' | 'Balanced' | 'Aggressive';
  monthlyRate: number;
  risk: 'Low Risk' | 'Medium Risk' | 'High Risk';
  active: boolean;
  allocatedPi: number;
  liveProfitPi: number;
}

export interface DaoProposal {
  id: string;
  title: string;
  description: string;
  yesVotes: number;
  noVotes: number;
  quorum: number;
  status: 'ACTIVE' | 'AUTO_EXECUTED';
}

export interface LaunchpadProject {
  id: string;
  name: string;
  country: string;
  goalPi: number;
  raisedPi: number;
  apy: number;
  myContributionPi: number;
}

export interface AgentNode {
  id: 'trading' | 'risk' | 'compliance' | 'customer' | 'treasury';
  name: string;
  role: string;
  status: 'ONLINE' | 'PAUSED' | 'VOTING';
  lastMessage: string;
  vote: 'APPROVE' | 'REJECT' | 'PENDING';
}

export interface SuspiciousAlert {
  id: string;
  account: string;
  reason: string;
  confidence: number;
  amountPi: number;
  status: 'AUTO_BLOCKED' | 'FROZEN' | 'FLAGGED' | 'CLEARED';
}
