// Closed sale medians for each neighborhood, from Mark's MLS export.
// Built by scripts/sale-medians-from-mls.mjs into sale-medians.json. A
// neighborhood only shows a median once it has enough sales to mean
// something (MIN_SALES); until then the page shows the rough range.

import data from "@/lib/sale-medians.json";

export const MIN_SALES = 8;

export type TypeMedian = { median: number; sales: number };
export type AreaMedians = { house?: TypeMedian; condo?: TypeMedian };

type SaleMedianFile = {
  period: string | null; // e.g. "Jun to Nov 2026"
  source: string | null; // e.g. "San Diego MLS (CRMLS) closed sales"
  updated: string | null;
  areas: Record<string, AreaMedians>;
};

const file = data as SaleMedianFile;

export const MEDIAN_PERIOD = file.period;
export const MEDIAN_SOURCE = file.source;

/** Medians with enough sales to show, or null when there's nothing to show. */
export function saleMedians(slug: string): AreaMedians | null {
  const a = file.areas[slug];
  if (!a || !file.period) return null;
  const ok = (m?: TypeMedian) => (m && m.sales >= MIN_SALES ? m : undefined);
  const house = ok(a.house);
  const condo = ok(a.condo);
  return house || condo ? { house, condo } : null;
}

/** $1,950,000 -> "$1.95M", $875,000 -> "$875K" */
export function shortPrice(n: number) {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `$${m >= 10 ? m.toFixed(1) : m.toFixed(2).replace(/0$/, "")}M`;
  }
  return `$${Math.round(n / 1000)}K`;
}

/** One sentence for the details table and the FAQ. */
export function medianSentence(name: string, m: AreaMedians) {
  const parts: string[] = [];
  if (m.house) parts.push(`${shortPrice(m.house.median)} for a house (${m.house.sales} sales)`);
  if (m.condo) parts.push(`${shortPrice(m.condo.median)} for a condo or townhome (${m.condo.sales} sales)`);
  return `The median closed sale in ${name} was ${parts.join(" and ")}, ${MEDIAN_PERIOD}. Source: ${MEDIAN_SOURCE}.`;
}
