import type { CropPrice } from "@/lib/types";

/**
 * Pure helpers for the data.gov.in mandi price resource
 * ("Current Daily Price of Various Commodities from Various Markets (Mandi)",
 * sourced from AGMARKNET). No API key or network access lives here — see
 * src/services/market-prices-service.ts for the server-side fetch.
 *
 * Record fields returned by the API: state, district, market, commodity,
 * variety, grade, arrival_date, min_price, max_price, modal_price.
 * Prices are ₹ per quintal and may arrive as strings; arrival_date is
 * typically DD/MM/YYYY. The dataset is updated once a day, not live.
 */

export interface MandiRecord {
  state?: unknown;
  district?: unknown;
  market?: unknown;
  commodity?: unknown;
  variety?: unknown;
  grade?: unknown;
  arrival_date?: unknown;
  min_price?: unknown;
  max_price?: unknown;
  modal_price?: unknown;
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asPrice(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Map one API record to CropPrice, or null if the row is malformed. */
export function mapMandiRecord(record: MandiRecord, index: number): CropPrice | null {
  const name = asText(record.commodity);
  const market = asText(record.market);
  const minPrice = asPrice(record.min_price);
  const maxPrice = asPrice(record.max_price);
  const modalPrice = asPrice(record.modal_price);
  if (!name || !market || minPrice === null || maxPrice === null || modalPrice === null) {
    return null;
  }

  const district = asText(record.district);
  const state = asText(record.state);
  const place = [district, state].filter(Boolean).join(", ");
  const date = asText(record.arrival_date);

  return {
    id: `${state}-${market}-${name}-${asText(record.variety)}-${date}-${index}`,
    name,
    variety: asText(record.variety) || "—",
    mandi: place ? `${market} (${place})` : market,
    minPrice,
    maxPrice,
    modalPrice,
    date,
  };
}

export function mapMandiRecords(records: unknown): CropPrice[] {
  if (!Array.isArray(records)) return [];
  return records
    .map((record, index) =>
      record && typeof record === "object" ? mapMandiRecord(record as MandiRecord, index) : null
    )
    .filter((price): price is CropPrice => price !== null);
}

/** Parse DD/MM/YYYY (API format) or YYYY-MM-DD into a Date, else null. */
export function parseArrivalDate(value: string): Date | null {
  const dmy = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    const date = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

/**
 * Latest arrival_date actually present in the data (never "today" by
 * assumption). Returns a display string, or null if no row has a date.
 */
export function latestArrivalDate(prices: CropPrice[]): string | null {
  let latest: Date | null = null;
  let latestRaw: string | null = null;
  for (const price of prices) {
    if (!price.date) continue;
    const parsed = parseArrivalDate(price.date);
    if (parsed && (!latest || parsed > latest)) {
      latest = parsed;
      latestRaw = price.date;
    } else if (!parsed && !latestRaw) {
      latestRaw = price.date;
    }
  }
  if (!latest) return latestRaw;
  return latest.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * State names as used by AGMARKNET / data.gov.in, for the filter dropdown.
 * "all" means no state filter.
 */
export const MANDI_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;
