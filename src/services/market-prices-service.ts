'use server';

import type { CropPrice } from '@/lib/types';
import { latestArrivalDate, mapMandiRecords } from '@/lib/mandi-prices';

/**
 * Daily mandi prices from data.gov.in (AGMARKNET):
 * "Current Daily Price of Various Commodities from Various Markets (Mandi)".
 * The dataset is refreshed once a day by the government — this is daily
 * data, not a second-by-second live feed.
 *
 * Query syntax (OGD Platform API): api-key, format=json, offset, limit,
 * and filters[field]=value, e.g. filters[state]=Rajasthan.
 * The API key stays on the server; it is never sent to the client.
 */
const RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const RECORD_LIMIT = 1000;
const CACHE_SECONDS = 3600; // data changes once a day; 1h cache is plenty fresh

export type MarketPricesResult =
  | { ok: true; prices: CropPrice[]; lastUpdated: string | null }
  | { ok: false; reason: 'missing-key' | 'api-error' | 'empty' };

export async function getMarketPrices(state?: string): Promise<MarketPricesResult> {
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: 'missing-key' };
  }

  const params = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    offset: '0',
    limit: String(RECORD_LIMIT),
  });
  if (state && state !== 'all') {
    params.set('filters[state]', state);
  }

  let response: Response;
  try {
    response = await fetch(`https://api.data.gov.in/resource/${RESOURCE_ID}?${params}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'KrishiMitra/1.0 (+https://new-work-agri.vercel.app)' },
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    console.error('data.gov.in mandi fetch failed:', err instanceof Error ? err.message : err);
    return { ok: false, reason: 'api-error' };
  }
  if (!response.ok) {
    console.error('data.gov.in mandi fetch HTTP', response.status);
    return { ok: false, reason: 'api-error' };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return { ok: false, reason: 'api-error' };
  }

  const records =
    data && typeof data === 'object' ? (data as { records?: unknown }).records : undefined;
  let prices = mapMandiRecords(records);

  // If the API ever ignores the state filter, never show another state's
  // prices under this state's name.
  if (state && state !== 'all') {
    const wanted = state.toLowerCase();
    prices = prices.filter((price) => price.mandi.toLowerCase().includes(wanted));
  }

  if (prices.length === 0) {
    return { ok: false, reason: 'empty' };
  }
  return { ok: true, prices, lastUpdated: latestArrivalDate(prices) };
}
