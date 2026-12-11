'use server';

const CROP_PRODUCTION_RESOURCE_ID = '35be999b-0208-4354-b557-f6ca9a5355de';
const CACHE_SECONDS = 86400; // 24 hours (historical/annual data)

export interface CropYearPoint {
  year: string;
  [cropMetricKey: string]: number | string;
}

export interface CropSummaryItem {
  crop: string;
  latestYear: string;
  latestProductionMT: number;
  latestAreaHa: number;
  yieldTPerHa: number;
  yoyChangePct: number | null;
}

export interface CropProductionResponse {
  state: string;
  isLive: boolean;
  years: CropYearPoint[];
  crops: string[];
  summaries: CropSummaryItem[];
  unitLabel: string;
}

interface RawCropRecord {
  state_name?: string;
  district_name?: string;
  crop_year?: number | string;
  season?: string;
  crop?: string;
  area_?: number | string;
  production_?: number | string;
}

const DEFAULT_CROPS = ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Soyabean', 'Cotton(lint)'];

// Official All-India fallback (Million Tonnes) when All India is selected
// (data.gov.in district table has 246k+ rows so All-India aggregation uses DES national totals)
const ALL_INDIA_FALLBACK: CropYearPoint[] = [
  { year: '2019', Rice: 118.87, Wheat: 107.86, Maize: 28.77, Sugarcane: 370.5, Pulses: 23.03, Rice_area: 43.66, Wheat_area: 31.36, Maize_area: 9.57, Sugarcane_area: 4.6, Pulses_area: 27.99 },
  { year: '2020', Rice: 124.37, Wheat: 109.59, Maize: 31.65, Sugarcane: 405.4, Pulses: 25.46, Rice_area: 45.77, Wheat_area: 31.13, Maize_area: 9.89, Sugarcane_area: 4.85, Pulses_area: 28.78 },
  { year: '2021', Rice: 129.47, Wheat: 107.74, Maize: 33.73, Sugarcane: 439.4, Pulses: 27.3, Rice_area: 46.28, Wheat_area: 30.46, Maize_area: 9.96, Sugarcane_area: 5.17, Pulses_area: 30.73 },
  { year: '2022', Rice: 135.76, Wheat: 110.55, Maize: 38.09, Sugarcane: 490.5, Pulses: 26.06, Rice_area: 47.83, Wheat_area: 31.4, Maize_area: 10.74, Sugarcane_area: 5.88, Pulses_area: 28.9 },
  { year: '2023', Rice: 137.83, Wheat: 113.29, Maize: 37.67, Sugarcane: 453.2, Pulses: 24.25, Rice_area: 47.6, Wheat_area: 31.83, Maize_area: 11.2, Sugarcane_area: 5.74, Pulses_area: 27.5 },
  { year: '2024', Rice: 138.0, Wheat: 114.0, Maize: 36.5, Sugarcane: 446.0, Pulses: 25.2, Rice_area: 47.9, Wheat_area: 32.0, Maize_area: 11.1, Sugarcane_area: 5.65, Pulses_area: 28.1 },
];

function computeSummaries(years: CropYearPoint[], crops: string[], isMillionTonnes: boolean): CropSummaryItem[] {
  if (years.length === 0) return [];
  const latest = years[years.length - 1];
  const prev = years.length >= 2 ? years[years.length - 2] : null;

  return crops
    .map((crop) => {
      const prod = Number(latest[crop] ?? 0);
      const area = Number(latest[`${crop}_area`] ?? 0);
      const prevProd = prev ? Number(prev[crop] ?? 0) : 0;
      const yoyChangePct = prevProd > 0 ? Number((((prod - prevProd) / prevProd) * 100).toFixed(1)) : null;

      // For All India, values are in Million Tonnes & Million Hectares; for States, in Tonnes & Hectares
      const yieldTPerHa = area > 0 ? Number((prod / area).toFixed(2)) : 0;

      return {
        crop,
        latestYear: String(latest.year),
        latestProductionMT: isMillionTonnes ? Number(prod.toFixed(2)) : Number((prod / 1_000_000).toFixed(3)),
        latestAreaHa: isMillionTonnes ? Math.round(area * 1_000_000) : Math.round(area),
        yieldTPerHa,
        yoyChangePct,
      };
    })
    .filter((s) => s.latestProductionMT > 0 || s.latestAreaHa > 0)
    .sort((a, b) => b.latestProductionMT - a.latestProductionMT);
}

export async function getCropProductionData(state: string): Promise<CropProductionResponse> {
  const normalizedState = state?.trim() || 'All India';
  const apiKey = process.env.DATA_GOV_IN_API_KEY;

  if (!apiKey || normalizedState === 'All India') {
    const crops = ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Pulses'];
    return {
      state: 'All India',
      isLive: false,
      years: ALL_INDIA_FALLBACK,
      crops,
      summaries: computeSummaries(ALL_INDIA_FALLBACK, crops, true),
      unitLabel: 'Million Tonnes',
    };
  }

  try {
    // Query top crops for the selected state in parallel
    const responses = await Promise.all(
      DEFAULT_CROPS.map(async (crop) => {
        const url = new URL(`https://api.data.gov.in/resource/${CROP_PRODUCTION_RESOURCE_ID}`);
        url.searchParams.set('api-key', apiKey);
        url.searchParams.set('format', 'json');
        url.searchParams.set('filters[state_name]', normalizedState);
        url.searchParams.set('filters[crop]', crop);
        url.searchParams.set('limit', '1000');

        const res = await fetch(url.toString(), {
          headers: { Accept: 'application/json', 'User-Agent': 'KrishiMitra/1.0 (+https://new-work-agri.vercel.app)' },
          next: { revalidate: CACHE_SECONDS },
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) return { crop, records: [] as RawCropRecord[] };
        const json = await res.json();
        return { crop, records: (json?.records ?? []) as RawCropRecord[] };
      })
    );

    const yearMap = new Map<string, Record<string, number>>();
    const activeCrops: string[] = [];

    for (const { crop, records } of responses) {
      if (records.length === 0) continue;
      let hasProduction = false;

      for (const rec of records) {
        const year = String(rec.crop_year ?? '').trim();
        if (!year) continue;
        const prod = Number(rec.production_) || 0;
        const area = Number(rec.area_) || 0;
        if (prod <= 0 && area <= 0) continue;

        hasProduction = true;
        if (!yearMap.has(year)) yearMap.set(year, {});
        const entry = yearMap.get(year)!;
        entry[crop] = (entry[crop] ?? 0) + prod;
        entry[`${crop}_area`] = (entry[`${crop}_area`] ?? 0) + area;
      }

      if (hasProduction) activeCrops.push(crop);
    }

    if (yearMap.size === 0 || activeCrops.length === 0) {
      // Fallback to All India if state has no records under that exact name
      const crops = ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Pulses'];
      return {
        state: 'All India',
        isLive: false,
        years: ALL_INDIA_FALLBACK,
        crops,
        summaries: computeSummaries(ALL_INDIA_FALLBACK, crops, true),
        unitLabel: 'Million Tonnes',
      };
    }

    // Convert tonnes -> Lakh Tonnes (or Thousand Tonnes) for readable charting, keep raw _area in Ha
    const sortedYears = Array.from(yearMap.keys())
      .sort((a, b) => Number(a) - Number(b))
      .slice(-10); // Last 10 available years

    const years: CropYearPoint[] = sortedYears.map((year) => {
      const raw = yearMap.get(year)!;
      const point: CropYearPoint = { year };
      for (const crop of activeCrops) {
        const prodTonnes = raw[crop] ?? 0;
        const areaHa = raw[`${crop}_area`] ?? 0;
        point[crop] = Number((prodTonnes / 1000).toFixed(1)); // Thousand Tonnes
        point[`${crop}_area`] = Math.round(areaHa);
        point[`${crop}_yield`] = areaHa > 0 ? Number((prodTonnes / areaHa).toFixed(2)) : 0;
      }
      return point;
    });

    // Compute summaries using raw tonnes -> Million Tonnes for display
    const latest = sortedYears[sortedYears.length - 1];
    const prev = sortedYears.length >= 2 ? sortedYears[sortedYears.length - 2] : null;
    const summaries: CropSummaryItem[] = activeCrops
      .map((crop) => {
        const prodTonnes = yearMap.get(latest)?.[crop] ?? 0;
        const areaHa = yearMap.get(latest)?.[`${crop}_area`] ?? 0;
        const prevTonnes = prev ? (yearMap.get(prev)?.[crop] ?? 0) : 0;
        return {
          crop,
          latestYear: latest,
          latestProductionMT: Number((prodTonnes / 1_000_000).toFixed(2)),
          latestAreaHa: Math.round(areaHa),
          yieldTPerHa: areaHa > 0 ? Number((prodTonnes / areaHa).toFixed(2)) : 0,
          yoyChangePct: prevTonnes > 0 ? Number((((prodTonnes - prevTonnes) / prevTonnes) * 100).toFixed(1)) : null,
        };
      })
      .filter((s) => s.latestProductionMT > 0)
      .sort((a, b) => b.latestProductionMT - a.latestProductionMT);

    return {
      state: normalizedState,
      isLive: true,
      years,
      crops: activeCrops,
      summaries,
      unitLabel: 'Thousand Tonnes',
    };
  } catch (error) {
    console.error('Failed to fetch crop production data:', error);
    const crops = ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Pulses'];
    return {
      state: 'All India',
      isLive: false,
      years: ALL_INDIA_FALLBACK,
      crops,
      summaries: computeSummaries(ALL_INDIA_FALLBACK, crops, true),
      unitLabel: 'Million Tonnes',
    };
  }
}
