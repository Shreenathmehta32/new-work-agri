import { NextResponse } from 'next/server';
import { getWeatherData } from '@/services/weather-service';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const lat = Number(p.get('lat')); const lon = Number(p.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180)
    return NextResponse.json({ ok: false, error: 'Valid lat and lon are required.' }, { status: 400 });
  try {
    const r = await getWeatherData({ lat, lon });
    return NextResponse.json({ ok: true, weather: r.weather, locationName: r.locationName });
  } catch (e) {
    console.error('api/weather failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: 'Could not load weather right now. Please try again.' }, { status: 502 });
  }
}
