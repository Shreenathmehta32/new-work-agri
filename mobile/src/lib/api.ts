import { API_BASE_URL } from './config';

/**
 * Client for the Krishi Mitra web backend (Next.js /api/* routes).
 * Contract (agreed with the backend agent):
 *  GET  /api/market-prices?state=<name|all>  -> {ok,prices,lastUpdated}
 *  GET  /api/weather?lat=&lon=               -> {ok,weather,locationName}
 *  POST /api/crop-doctor {question,language?,location?,crop?}
 *  POST /api/scan-crop   {photoDataUri,language?}
 *  POST /api/chat        {prompt}
 *  GET  /api/crop-production?state=
 * Failures come back as {ok:false,error} (or a non-JSON error page while a
 * route is still deploying) — every case is turned into a plain Error the
 * screens can show with a Retry button. Nothing is faked on failure.
 */

export type CropPrice = {
  id: string;
  name: string;
  variety: string;
  mandi: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  date: string;
};
export type MarketPrices = { prices: CropPrice[]; lastUpdated: string | null };

export type WeatherData = {
  current: {
    temp: number | string;
    description: string;
    icon?: string;
    humidity: number | string;
    wind: number | string;
    recommendation?: string;
  };
  forecast: { day: string; temp: number | string; description: string; icon?: string }[];
};
export type WeatherResult = { weather: WeatherData; locationName: string };

export type Solution = { name: string; instructions: string };
export type PossibleIssue = {
  issue: string;
  recommendation: string;
  organic_solutions: Solution[];
  chemical_solutions: Solution[];
};

export class ApiError extends Error {}

async function request<T>(path: string, init?: RequestInit, timeoutMs = 30000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(init?.headers ?? {}) },
    });
  } catch (e) {
    throw new ApiError(
      (e as Error)?.name === 'AbortError'
        ? 'The server took too long to reply. Please try again.'
        : 'No connection to the Krishi Mitra server. Check your internet and try again.',
    );
  } finally {
    clearTimeout(timer);
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // HTML error page etc. — treat as unavailable, never crash.
  }
  const body = (data ?? {}) as Record<string, unknown>;
  if (!res.ok || body.ok === false) {
    const msg =
      typeof body.error === 'string' && body.error
        ? body.error
        : res.status === 404
          ? 'This service is not live on the server yet. Please try again in a little while.'
          : `Server error (${res.status}). Please try again.`;
    throw new ApiError(msg);
  }
  return body as T;
}

const post = (path: string, payload: unknown, timeoutMs?: number) =>
  request<Record<string, any>>(
    path,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
    timeoutMs,
  );

export async function fetchMarketPrices(state: string): Promise<MarketPrices> {
  const d = await request<Record<string, any>>(`/api/market-prices?state=${encodeURIComponent(state)}`, undefined, 45000);
  return { prices: Array.isArray(d.prices) ? d.prices : [], lastUpdated: d.lastUpdated ?? null };
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherResult> {
  const d = await request<Record<string, any>>(`/api/weather?lat=${lat}&lon=${lon}`);
  if (!d.weather?.current) throw new ApiError('Weather data was incomplete. Please try again.');
  return { weather: d.weather, locationName: d.locationName ?? '' };
}

export async function askCropDoctor(input: {
  question: string;
  language: string;
  crop?: string;
  location?: string;
}): Promise<{ englishAdvice: string; translatedAdvice: string }> {
  const d = await post('/api/crop-doctor', input, 90000);
  return { englishAdvice: d.englishAdvice ?? '', translatedAdvice: d.translatedAdvice ?? '' };
}

export async function scanCrop(photoDataUri: string, language: string): Promise<PossibleIssue[]> {
  const d = await post('/api/scan-crop', { photoDataUri, language }, 120000);
  return Array.isArray(d.possibleIssues) ? d.possibleIssues : [];
}

export async function chat(prompt: string): Promise<string> {
  const d = await post('/api/chat', { prompt }, 90000);
  return d.response ?? '';
}

/** State names exactly as used by AGMARKNET / data.gov.in (copied from web src/lib/mandi-prices.ts). */
export const MANDI_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

export const rupees = (n: number) =>
  '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
