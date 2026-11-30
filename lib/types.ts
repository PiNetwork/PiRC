export type AuthMode = 'guest' | 'demo' | 'pi';

export type AssetSymbol = 'PI' | 'USDT' | 'BTC' | 'ETH' | 'GOLD';

export type StablecoinSymbol = 'PiUSD' | 'PiGOLD' | 'PiEUR' | 'PiIDR';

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
    | 'INVOICE'
    | 'UBI'
    | 'STABLECOIN'
    | 'CREDIT_LINE'
    | 'PAYROLL'
    | 'INSURANCE'
    | 'MARKETPLACE';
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

export interface AgentMemoryRecord {
  id: string;
  decision: string;
  outcome: 'EXECUTED' | 'QUEUED_HITL' | 'BLOCKED_CONSTITUTION' | 'RECALIBRATED';
  accuracy: number;
  confidence: number;
  explanation: string;
  timestamp: string;
}

export interface PendingApprovalAction {
  id: string;
  prompt: string;
  actionType: 'SEND' | 'STAKE' | 'SWAP' | 'BUY_RWA' | 'START_BOT' | 'MINT_STABLECOIN';
  amount: number;
  recipient?: string;
  assetTo?: AssetSymbol | StablecoinSymbol;
  confidence: number;
  fraudScorePct: number;
  explanation: string;
  createdAt: string;
}

export interface MiniAppItem {
  appId: string;
  name: string;
  category: 'Banking' | 'Shop' | 'Travel' | 'Academy' | 'Games';
  developer: string;
  auditScore: number;
  description: string;
  installed: boolean;
  consentAllowed: boolean;
  dataType: string;
}

export interface StablecoinPosition {
  symbol: StablecoinSymbol;
  pegLabel: string;
  balance: number;
  reservesBacked: string;
  pegDeviationBps: number;
  lastProofTs: string;
}

export interface MarketplaceAgent {
  id: string;
  name: string;
  agentType: 'TRADING' | 'BANKING' | 'COMPLIANCE' | 'CUSTOMER' | 'TREASURY';
  description: string;
  developer: string;
  pricePi: number;
  isSubscription: boolean;
  auditScore: number;
  rating: number;
  installed: boolean;
}
