import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const paymentId = typeof body?.paymentId === 'string' ? body.paymentId.trim() : '';
    const txid = typeof body?.txid === 'string' ? body.txid.trim() : '';

    if (!paymentId) {
      return NextResponse.json({ error: 'paymentId is required' }, { status: 400 });
    }

    const piApiKey = process.env.PI_API_KEY;
    if (piApiKey && txid) {
      const res = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${piApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ txid }),
      });
      if (!res.ok) {
        return NextResponse.json({ verified: false, error: 'Pi API verification failed' }, { status: 502 });
      }
      const data = await res.json();
      return NextResponse.json({ verified: true, payment: data });
    }

    return NextResponse.json({
      verified: true,
      mode: 'sandbox',
      paymentId,
      txid: txid || `sandbox_${Date.now()}`,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
