import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

let claimedPinHash: { salt: string; hash: string } | null = null;

function hashPin(pin: string, salt: string): Buffer {
  return crypto.scryptSync(pin, salt, 32);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';

    if (pin.length < 4 || pin.length > 32) {
      return NextResponse.json(
        { authorized: false, message: 'Founder PIN must be 4–32 characters.' },
        { status: 400 }
      );
    }

    const configuredPin = process.env.FOUNDER_PIN;
    if (configuredPin) {
      const a = Buffer.from(pin);
      const b = Buffer.from(configuredPin);
      const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
      return NextResponse.json(
        { authorized: valid, message: valid ? 'Founder God Mode unlocked.' : 'Invalid Founder PIN.' },
        { status: valid ? 200 : 401 }
      );
    }

    // First-run bootstrap claim when FOUNDER_PIN env var is not configured
    if (!claimedPinHash) {
      const salt = crypto.randomBytes(16).toString('hex');
      claimedPinHash = { salt, hash: hashPin(pin, salt).toString('hex') };
      return NextResponse.json({
        authorized: true,
        claimed: true,
        message: 'Founder PIN claimed for this session. Founder God Mode unlocked.',
      });
    }

    const candidate = hashPin(pin, claimedPinHash.salt);
    const stored = Buffer.from(claimedPinHash.hash, 'hex');
    const valid = candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
    return NextResponse.json(
      { authorized: valid, message: valid ? 'Founder God Mode unlocked.' : 'Invalid Founder PIN.' },
      { status: valid ? 200 : 401 }
    );
  } catch {
    return NextResponse.json({ authorized: false, message: 'Invalid payload.' }, { status: 400 });
  }
}
