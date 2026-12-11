import { NextResponse } from 'next/server';
import { getCropProductionData } from '@/services/crop-production-service';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: Request) {
  const state = new URL(req.url).searchParams.get('state') || 'All India';
  if (state.length > 60) return NextResponse.json({ ok: false, error: 'Invalid state.' }, { status: 400 });
  try {
    const r = await getCropProductionData(state);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) {
    console.error('api/crop-production failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: 'Could not load crop production data right now.' }, { status: 502 });
  }
}
