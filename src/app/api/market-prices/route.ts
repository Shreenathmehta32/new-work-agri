import { NextResponse } from 'next/server';
import { getMarketPrices } from '@/services/market-prices-service';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: Request) {
  const state = new URL(req.url).searchParams.get('state') || 'all';
  if (state.length > 60) return NextResponse.json({ ok: false, error: 'Invalid state.' }, { status: 400 });
  const r = await getMarketPrices(state);
  if (!r.ok) {
    const error = r.reason === 'missing-key' ? 'Market prices are not configured on the server yet.'
      : r.reason === 'empty' ? 'No mandi prices were published for this selection yet. Prices update once a day.'
      : 'Could not load mandi prices from data.gov.in right now. Please try again in a little while.';
    return NextResponse.json({ ok: false, error, reason: r.reason }, { status: r.reason === 'empty' ? 404 : 502 });
  }
  return NextResponse.json({ ok: true, prices: r.prices, lastUpdated: r.lastUpdated });
}
