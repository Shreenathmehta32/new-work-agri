'use server';

import { CropPrice } from '@/lib/types';
import { mockCropPrices } from '@/lib/data';

const MANDI_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const CACHE_SECONDS = 1800; // 30 minutes

export interface LiveMandiResponse {
  prices: (CropPrice & { state: string; district: string })[];
  isLive: boolean;
  stateUsed: string;
  totalAvailable: number;
}

interface RawMandiRecord {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

export async function getLiveMandiPrices(params?: {
  state?: string;
  limit?: number;
}): Promise<LiveMandiResponse> {
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  const requestedState = params?.state?.trim() || 'All India';
  const limit = params?.limit ?? 30;

  if (!apiKey) {
    return {
      prices: mockCropPrices.map((p) => ({ ...p, state: 'All India', district: p.mandi })),
      isLive: false,
      stateUsed: requestedState,
      totalAvailable: mockCropPrices.length,
    };
  }

  const buildUrl = (stateFilter?: string) => {
    const url = new URL(`https://api.data.gov.in/resource/${MANDI_RESOURCE_ID}`);
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', String(limit));
    if (stateFilter && stateFilter !== 'All India') {
      url.searchParams.set('filters[state]', stateFilter);
    }
    return url.toString();
  };

  try {
    let res = await fetch(buildUrl(requestedState), {
      headers: { Accept: 'application/json', 'User-Agent': 'KrishiMitra/1.0 (+https://new-work-agri.vercel.app)' },
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(10000),
    });
    let json = res.ok ? await res.json() : null;
    let stateUsed = requestedState;

    // If a state has no mandi arrivals today, fall back to All India live feed
    if ((!json?.records || json.records.length === 0) && requestedState !== 'All India') {
      res = await fetch(buildUrl('All India'), {
        headers: { Accept: 'application/json', 'User-Agent': 'KrishiMitra/1.0 (+https://new-work-agri.vercel.app)' },
      next: { revalidate: CACHE_SECONDS },
        signal: AbortSignal.timeout(10000),
      });
      json = res.ok ? await res.json() : null;
      stateUsed = 'All India';
    }

    const records: RawMandiRecord[] = json?.records ?? [];
    if (records.length === 0) {
      throw new Error('No live mandi records returned');
    }

    const prices = records.map((rec, idx) => ({
      id: `${rec.market ?? 'mandi'}-${rec.commodity ?? 'crop'}-${idx}`,
      name: rec.commodity || 'Unknown',
      variety: rec.variety || 'Standard',
      mandi: `${rec.market || 'APMC'}${rec.district ? `, ${rec.district}` : ''}`,
      state: rec.state || stateUsed,
      district: rec.district || '',
      minPrice: Number(rec.min_price) || 0,
      maxPrice: Number(rec.max_price) || 0,
      modalPrice: Number(rec.modal_price) || 0,
      date: rec.arrival_date || new Date().toLocaleDateString('en-IN'),
    }));

    return {
      prices,
      isLive: true,
      stateUsed,
      totalAvailable: Number(json?.total) || prices.length,
    };
  } catch (error) {
    console.error('Failed to fetch live mandi prices:', error);
    return {
      prices: mockCropPrices.map((p) => ({ ...p, state: 'All India', district: p.mandi })),
      isLive: false,
      stateUsed: requestedState,
      totalAvailable: mockCropPrices.length,
    };
  }
}
