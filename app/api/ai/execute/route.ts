import { NextRequest, NextResponse } from 'next/server';

interface ParsedAction {
  type: 'SEND' | 'STAKE' | 'BUY_RWA' | 'START_BOT' | 'CHECK_BALANCE';
  amount?: number;
  recipient?: string;
  requiresApproval: boolean;
  fraudScorePct: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt || prompt.length > 500) {
      return NextResponse.json({ error: 'Provide a valid banking prompt (1–500 chars).' }, { status: 400 });
    }

    const actions: ParsedAction[] = [];
    const sendMatch = prompt.match(/send\s+(\d+(?:\.\d+)?)\s*(?:pi)?\s*(?:to\s+([a-zA-Z0-9_@.-]+))?/i);
    if (sendMatch) {
      const amt = Number(sendMatch[1]);
      actions.push({
        type: 'SEND',
        amount: amt,
        recipient: sendMatch[2] || 'Mom',
        requiresApproval: amt > 500,
        fraudScorePct: 1.2,
      });
    }

    const stakeMatch = prompt.match(/stake\s+(\d+(?:\.\d+)?)/i);
    if (stakeMatch) {
      const amt = Number(stakeMatch[1]);
      actions.push({
        type: 'STAKE',
        amount: amt,
        requiresApproval: amt > 500,
        fraudScorePct: 0.4,
      });
    }

    if (/buy\s+rwa|vineyard|gold\s+mine|solar|dubai/i.test(prompt)) {
      actions.push({ type: 'BUY_RWA', amount: 250, requiresApproval: false, fraudScorePct: 0.8 });
    }

    const botMatch = prompt.match(/(?:start|activate|run)\s+(?:ai\s+)?bot(?:\s+with\s+(\d+(?:\.\d+)?))?/i);
    if (botMatch) {
      const amt = botMatch[1] ? Number(botMatch[1]) : 50;
      actions.push({ type: 'START_BOT', amount: amt, requiresApproval: amt > 500, fraudScorePct: 1.1 });
    }

    if (/balance|wallet|portfolio/i.test(prompt) || actions.length === 0) {
      actions.push({ type: 'CHECK_BALANCE', requiresApproval: false, fraudScorePct: 0 });
    }

    return NextResponse.json({
      protocol: 'PiRC-3',
      flow: 'Parse Intent -> Risk Check -> Auto-execute if <500 Pi else Wait Approval -> Log Tx Hash',
      actions,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid banking prompt payload.' }, { status: 400 });
  }
}
