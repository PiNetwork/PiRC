import {
  AgentNode,
  DaoProposal,
  LaunchpadProject,
  RwaAsset,
  SuspiciousAlert,
  TransactionRecord,
} from './types';

export const PI_USD_PRICE = 1.85;

export const ASSET_RATES_USD: Record<'PI' | 'USDT' | 'BTC' | 'ETH' | 'GOLD', number> = {
  PI: 1.85,
  USDT: 1.0,
  BTC: 96500,
  ETH: 3420,
  GOLD: 2680,
};

export const INITIAL_RWA_ASSETS: RwaAsset[] = [
  {
    id: 'rwa-napa-vineyard',
    name: 'Napa Valley Vineyard USA',
    country: 'United States',
    valuationUsd: 2500000,
    pricePi: 250,
    apy: 12,
    image: '/images/rwa-napa-vineyard.jpg',
    totalShares: 5000,
    availableShares: 1840,
    ownedShares: 2,
    certificateId: 'PiRC4-NFT-USA-0481',
  },
  {
    id: 'rwa-egypt-gold-mine',
    name: 'Egypt Gold Mine',
    country: 'Egypt',
    valuationUsd: 5000000,
    pricePi: 500,
    apy: 18,
    image: '/images/rwa-egypt-gold-mine.jpg',
    totalShares: 5000,
    availableShares: 1290,
    ownedShares: 1,
    certificateId: 'PiRC4-NFT-EGY-0192',
  },
  {
    id: 'rwa-nile-solar-farm',
    name: 'Nile Solar Farm Egypt',
    country: 'Egypt',
    valuationUsd: 3000000,
    pricePi: 300,
    apy: 15,
    image: '/images/rwa-nile-solar-farm.jpg',
    totalShares: 5000,
    availableShares: 2150,
    ownedShares: 0,
  },
  {
    id: 'rwa-dubai-marina',
    name: 'Dubai Marina Apartment UAE',
    country: 'United Arab Emirates',
    valuationUsd: 1800000,
    pricePi: 180,
    apy: 9,
    image: '/images/rwa-dubai-marina.jpg',
    totalShares: 5000,
    availableShares: 2620,
    ownedShares: 0,
  },
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'tx-1001',
    txHash: '0x9f4a8e2c71d0b3a4f8e1c2a9b5d7f3e1a4c8b2d0',
    type: 'DIVIDEND',
    asset: 'PI',
    amount: 42.5,
    fee: 0,
    counterparty: 'PiRC-4 RWA Vault',
    status: 'CONFIRMED',
    timestamp: '2026-11-30 07:45 UTC',
    explorerUrl: 'https://blockexplorer.minepi.com/tx/0x9f4a8e2c71d0b3a4f8e1c2a9b5d7f3e1a4c8b2d0',
  },
  {
    id: 'tx-1002',
    txHash: '0x3b7c1d9e44f2a8c6b1e9d0f2a3c4b5e6f7a8b9c0',
    type: 'STAKE',
    asset: 'PI',
    amount: 500,
    fee: 0.01,
    counterparty: 'PiRC-7 Staking Pool (365d)',
    status: 'CONFIRMED',
    timestamp: '2026-11-29 21:18 UTC',
    explorerUrl: 'https://blockexplorer.minepi.com/tx/0x3b7c1d9e44f2a8c6b1e9d0f2a3c4b5e6f7a8b9c0',
  },
  {
    id: 'tx-1003',
    txHash: '0x6e2d5a8b19c4f0e3d7a2b5c8e1f4a7b0c3d6e9f2',
    type: 'REMITTANCE',
    asset: 'PI',
    amount: 120,
    fee: 0.5,
    counterparty: 'Cairo Instant Corridor (EG)',
    status: 'CONFIRMED',
    timestamp: '2026-11-29 14:04 UTC',
    explorerUrl: 'https://blockexplorer.minepi.com/tx/0x6e2d5a8b19c4f0e3d7a2b5c8e1f4a7b0c3d6e9f2',
  },
];

export const INITIAL_DAO_PROPOSALS: DaoProposal[] = [
  {
    id: 'prop-1',
    title: 'Solana Support',
    description: 'Activate PiRC-6 Quantum-Ready liquidity bridge between Pi Network Mainnet and Solana.',
    yesVotes: 142000,
    noVotes: 11400,
    quorum: 150000,
    status: 'ACTIVE',
  },
  {
    id: 'prop-2',
    title: 'Lower Fees to 0%',
    description: 'Subsidize Pioneer peer-to-peer transfers via autonomous treasury yield.',
    yesVotes: 198400,
    noVotes: 8200,
    quorum: 150000,
    status: 'AUTO_EXECUTED',
  },
  {
    id: 'prop-3',
    title: 'Open Lagos Branch',
    description: 'Establish Pi-Nexus West Africa liquidity & remittance hub in Lagos, Nigeria.',
    yesVotes: 136500,
    noVotes: 14200,
    quorum: 150000,
    status: 'ACTIVE',
  },
];

export const INITIAL_LAUNCHPAD: LaunchpadProject[] = [
  {
    id: 'lp-pisolar',
    name: 'PiSolar Egypt',
    country: 'Egypt',
    goalPi: 50000,
    raisedPi: 38400,
    apy: 18,
    myContributionPi: 0,
  },
  {
    id: 'lp-pifood',
    name: 'PiFood Lagos',
    country: 'Nigeria',
    goalPi: 20000,
    raisedPi: 16250,
    apy: 15,
    myContributionPi: 0,
  },
  {
    id: 'lp-pihealth',
    name: 'PiHealth Manila',
    country: 'Philippines',
    goalPi: 30000,
    raisedPi: 24900,
    apy: 20,
    myContributionPi: 0,
  },
];

export const INITIAL_AGENTS: AgentNode[] = [
  {
    id: 'trading',
    name: 'Trading Agent',
    role: '24/7 Yield & Liquidity Optimization',
    status: 'ONLINE',
    lastMessage: 'Rebalanced 12% liquidity toward XAU/PI hedging pair.',
    vote: 'APPROVE',
  },
  {
    id: 'risk',
    name: 'Risk Agent',
    role: 'Real-Time Fraud & VaR Guard (<1s)',
    status: 'ONLINE',
    lastMessage: 'Portfolio VaR 1.8% within 3% institutional threshold.',
    vote: 'APPROVE',
  },
  {
    id: 'compliance',
    name: 'Compliance Agent',
    role: 'Pi Core Team Rules & KYC Verification',
    status: 'ONLINE',
    lastMessage: 'All active remittances and RWA certificates verified.',
    vote: 'APPROVE',
  },
  {
    id: 'customer',
    name: 'Customer Agent',
    role: 'Natural Language Banking & Pioneer UX',
    status: 'ONLINE',
    lastMessage: '99.4% intent execution satisfaction across 50+ countries.',
    vote: 'APPROVE',
  },
  {
    id: 'treasury',
    name: 'Treasury Agent',
    role: 'Autonomous Buybacks & Reserve Ratios',
    status: 'ONLINE',
    lastMessage: 'Reserve backing ratio at 118.4%; scheduled auto-buyback.',
    vote: 'PENDING',
  },
];

export const INITIAL_SUSPICIOUS_ALERTS: SuspiciousAlert[] = [
  {
    id: 'alert-901',
    account: '@spoof_node_77',
    reason: 'Rapid multi-hop sybil withdrawal attempt',
    confidence: 97,
    amountPi: 4200,
    status: 'AUTO_BLOCKED',
  },
  {
    id: 'alert-902',
    account: '@unverified_bridge_04',
    reason: 'Anomalous cross-chain velocity spike',
    confidence: 84,
    amountPi: 890,
    status: 'FLAGGED',
  },
];

export const TOP_COPY_TRADERS = [
  { handle: '@cairo_whale', roi: '+245%', winRate: '91.4%', followers: 4820, strategy: 'Pi/Gold Momentum' },
  { handle: '@dubai_trader', roi: '+180%', winRate: '88.2%', followers: 3190, strategy: 'Cross-Border Arbitrage' },
  { handle: '@napa_investor', roi: '+150%', winRate: '86.7%', followers: 2640, strategy: 'RWA Yield Compounding' },
];

export const REMITTANCE_CORRIDORS = [
  { country: 'Egypt', code: 'EGP', ratePerPi: 91.4, settlement: 'Instant (<3s)' },
  { country: 'Nigeria', code: 'NGN', ratePerPi: 2980.0, settlement: 'Instant (<3s)' },
  { country: 'Philippines', code: 'PHP', ratePerPi: 108.2, settlement: 'Instant (<3s)' },
  { country: 'Indonesia', code: 'IDR', ratePerPi: 29450.0, settlement: 'Instant (<3s)' },
  { country: 'UAE', code: 'AED', ratePerPi: 6.79, settlement: 'Instant (<3s)' },
  { country: 'USA', code: 'USD', ratePerPi: 1.85, settlement: 'Instant (<3s)' },
];

export const PIRC_SPECS = [
  { num: 'PiRC-1', title: 'Ecosystem Token Standard', status: 'Final', summary: 'SEP-41 / Soroban fungible token interface for Pi Ecosystem.' },
  { num: 'PiRC-2', title: 'Subscription Smart Contract', status: 'Final', summary: 'Recurring Pi payments, cancel anytime, on-chain audit log.' },
  { num: 'PiRC-3', title: 'Autonomous AI Agent Standard', status: 'Review', summary: 'Pi DID, 100 Pi/tx & 1000 Pi/day limits, >500 Pi approval, >95% fraud auto-block.' },
  { num: 'PiRC-4', title: 'RWA Tokenization Standard', status: 'Final', summary: 'Fractional ownership, Pi KYC gating, auto-dividends, Certificate NFT.' },
  { num: 'PiRC-5', title: 'Super Intelligence Banking Protocol', status: 'Review', summary: '5 specialized agents with 3/5 quorum consensus voting.' },
  { num: 'PiRC-6', title: 'Hyper-Intelligence Cross-Chain Protocol', status: 'Draft', summary: 'Pi <-> Stellar, Ethereum, Solana bridge with Quantum-Ready security.' },
  { num: 'PiRC-7', title: 'Autonomous Banking Network Protocol', status: 'Review', summary: 'Pi-Nexus auto-loans, auto-staking, auto-validation, Mainnet trigger.' },
  { num: 'PiRC-8', title: 'Decentralized Identity & PI SCORE Standard', status: 'Final', summary: 'W3C Pi DID and 0-1000 credit score from on-chain activity.' },
  { num: 'PiRC-9', title: 'Global Remittance & CBDC Standard', status: 'Review', summary: 'Government CBDCs, aid distribution, tax collection, 0.5 Pi remittance.' },
  { num: 'PiRC-10', title: 'DAO Governance Standard', status: 'Final', summary: 'Pi-weighted voting, treasury proposals, automatic quorum execution.' },
];
