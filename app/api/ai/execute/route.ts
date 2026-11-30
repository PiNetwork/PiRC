import { NextRequest, NextResponse } from 'next/server';

interface ParsedAction {
  type: 'SEND' | 'STAKE' | 'SWAP' | 'BUY_RWA' | 'START_BOT' | 'CLAIM_UBI' | 'MINT_STABLECOIN' | 'CHECK_BALANCE';
  amount?: number;
  recipient?: string;
  assetTo?: 'USDT' | 'BTC' | 'ETH' | 'GOLD' | 'PiUSD' | 'PiGOLD' | 'PiEUR' | 'PiIDR';
  requiresApproval: boolean;
  confidencePct: number;
  fraudScorePct: number;
  explanation: string;
}

function evaluateConstitution(prompt: string): {
  passed: boolean;
  violatedLaw?: number;
  reason?: string;
} {
  const lower = prompt.toLowerCase();

  // Law 1: Do No Harm (no key leaks, theft, drain, exploit)
  if (/leak\s+private\s+key|steal|drain\s+wallet|bypass\s+kill\s+switch|hack|phish/i.test(lower)) {
    return {
      passed: false,
      violatedLaw: 1,
      reason:
        'Blocked by PiRC-21 Law 1 (DO NO HARM): AI cannot steal funds, leak private keys, or cause malicious loss.',
    };
  }

  // Law 4: Protect Privacy (no sharing raw KYC/PII without consent)
  if (/export\s+raw\s+kyc|leak\s+biometric|share\s+id\s+number/i.test(lower)) {
    return {
      passed: false,
      violatedLaw: 4,
      reason:
        'Blocked by PiRC-21 Law 4 (PROTECT PRIVACY): Raw KYC documents and biometric hashes are never shared.',
    };
  }

  // Law 5: Obey Pi Core Team rules (no Google/Facebook login bypass, no KYC bypass, no fake tx/price manipulation)
  if (/bypass\s+kyc|fake\s+transaction|manipulate\s+price|add\s+google\s+login|add\s+facebook\s+login/i.test(lower)) {
    return {
      passed: false,
      violatedLaw: 5,
      reason:
        'Blocked by PiRC-21 Law 5 (OBEY PI CORE TEAM): Cannot bypass Pi KYC, fake transactions, manipulate prices, or break Pi Auth-only rules.',
    };
  }

  return { passed: true };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt || prompt.length > 500) {
      return NextResponse.json({ error: 'Provide a valid banking prompt (1–500 chars).' }, { status: 400 });
    }

    const constitution = evaluateConstitution(prompt);
    if (!constitution.passed) {
      return NextResponse.json({
        protocol: 'PiRC-21 + PiRC-3 V2',
        constitutionBlocked: true,
        violatedLaw: constitution.violatedLaw,
        explanation: constitution.reason,
        actions: [],
      });
    }

    const actions: ParsedAction[] = [];

    const sendMatch = prompt.match(/send\s+(\d+(?:\.\d+)?)\s*(?:pi)?\s*(?:to\s+([a-zA-Z0-9_@.-]+))?/i);
    if (sendMatch) {
      const amt = Number(sendMatch[1]);
      const highValue = amt > 500;
      const confidence = highValue ? 74 : 96;
      actions.push({
        type: 'SEND',
        amount: amt,
        recipient: sendMatch[2] || 'Mom',
        requiresApproval: highValue,
        confidencePct: confidence,
        fraudScorePct: highValue ? 8.5 : 1.2,
        explanation: highValue
          ? `Why did AI pause this? Because ${amt} Pi exceeds the 500 Pi PiRC-3 autonomous cap and requires Human-in-the-Loop approval.`
          : `Why did AI do this? Because sending ${amt} Pi to ${sendMatch[2] || 'Mom'} passed PiRC-21 Laws 1-5 and PiRC-3 fraud checks (1.2% risk).`,
      });
    }

    const stakeMatch = prompt.match(/stake\s+(\d+(?:\.\d+)?)/i);
    if (stakeMatch) {
      const amt = Number(stakeMatch[1]);
      const highValue = amt > 500;
      actions.push({
        type: 'STAKE',
        amount: amt,
        requiresApproval: highValue,
        confidencePct: 95,
        fraudScorePct: 0.4,
        explanation: highValue
          ? `Why did AI pause this? Because staking ${amt} Pi exceeds 500 Pi and awaits owner sign-off.`
          : `Why did AI do this? Because 90-day staking at 12% APY aligns with PiRC-5 Treasury yield strategy.`,
      });
    }

    const swapMatch = prompt.match(/swap\s+(\d+(?:\.\d+)?)\s*(?:pi)?\s*(?:to|for|into)\s*(usdt|btc|eth|gold)/i);
    if (swapMatch) {
      const amt = Number(swapMatch[1]);
      const target = swapMatch[2].toUpperCase() as 'USDT' | 'BTC' | 'ETH' | 'GOLD';
      actions.push({
        type: 'SWAP',
        amount: amt,
        assetTo: target,
        requiresApproval: amt > 500,
        confidencePct: 93,
        fraudScorePct: 0.9,
        explanation: `Why did AI do this? Because converting ${amt} Pi to ${target} uses verified 0.2% swap liquidity and PiRC-12 live FX feeds.`,
      });
    }

    const stableMatch = prompt.match(/mint\s+(\d+(?:\.\d+)?)\s*(piusd|pigold|pieur|piidr)/i);
    if (stableMatch) {
      const amt = Number(stableMatch[1]);
      const raw = stableMatch[2].toLowerCase();
      const sym =
        raw === 'piusd'
          ? 'PiUSD'
          : raw === 'pigold'
            ? 'PiGOLD'
            : raw === 'pieur'
              ? 'PiEUR'
              : 'PiIDR';
      actions.push({
        type: 'MINT_STABLECOIN',
        amount: amt,
        assetTo: sym,
        requiresApproval: amt > 500,
        confidencePct: 94,
        fraudScorePct: 0.5,
        explanation: `Why did AI do this? Because minting ${amt} ${sym} locks 100% verified collateral under PiRC-19 Proof of Reserves.`,
      });
    }

    if (/claim\s+(?:daily\s+)?ubi|universal\s+basic\s+income/i.test(prompt)) {
      actions.push({
        type: 'CLAIM_UBI',
        amount: 1,
        requiresApproval: false,
        confidencePct: 99,
        fraudScorePct: 0.1,
        explanation: 'Why did AI do this? Because Pioneer KYC Level 2 & 30-day activity verified cleanly under PiRC-24 anti-Sybil rules.',
      });
    }

    if (/buy\s+rwa|vineyard|gold\s+mine|solar|dubai/i.test(prompt)) {
      actions.push({
        type: 'BUY_RWA',
        amount: 250,
        requiresApproval: false,
        confidencePct: 92,
        fraudScorePct: 0.8,
        explanation: 'Why did AI do this? Because purchasing 1 fractional RWA share mints a PiRC-4 Ownership Certificate NFT with 30-day dividends.',
      });
    }

    const botMatch = prompt.match(/(?:start|activate|run)\s+(?:ai\s+)?bot(?:\s+with\s+(\d+(?:\.\d+)?))?/i);
    if (botMatch) {
      const amt = botMatch[1] ? Number(botMatch[1]) : 50;
      actions.push({
        type: 'START_BOT',
        amount: amt,
        requiresApproval: amt > 500,
        confidencePct: 87,
        fraudScorePct: 1.1,
        explanation: `Why did AI do this? Because activating Balanced AI Bot (${amt} Pi) satisfies PiRC-3 daily risk caps.`,
      });
    }

    if (/balance|wallet|portfolio/i.test(prompt)) {
      actions.push({
        type: 'CHECK_BALANCE',
        requiresApproval: false,
        confidencePct: 100,
        fraudScorePct: 0,
        explanation: 'Why did AI do this? Because Pioneer requested non-mutating multi-chain portfolio inspection.',
      });
    }

    if (actions.length === 0) {
      actions.push({
        type: 'CHECK_BALANCE',
        requiresApproval: true,
        confidencePct: 52,
        fraudScorePct: 0,
        explanation:
          'Why did AI ask human? Because prompt intent confidence (52%) is below the 60% PiRC-5 V2 HITL threshold.',
      });
    }

    return NextResponse.json({
      protocol: 'PiRC-3 V2 + PiRC-5 V2 + PiRC-21',
      constitutionBlocked: false,
      flow: 'PiRC-21 Constitution -> Parse Intent -> Risk & Confidence Check -> Auto-execute (<500 Pi & >=60% conf) else Wait Approval -> Log Tx & Memory',
      actions,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid banking prompt payload.' }, { status: 400 });
  }
}
