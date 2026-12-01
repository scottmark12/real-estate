// Builds src/lib/sale-medians.json from MLS closed sale exports.
//
//   node scripts/sale-medians-from-mls.mjs --period "Jun to Nov 2026" exports/*.csv
//
// Export closed sales (6 months is a good window) from the MLS as CSV. Any
// number of files is fine, so you can export one search per area if the MLS
// caps the row count. Duplicate listings across files are counted once.
//
// Each sale is matched to neighborhoods with the same city / zip / keyword
// rules the listings feed uses (src/lib/neighborhood-feed.ts), so the
// Encinitas median covers the whole city while Leucadia only counts sales
// whose subdivision or community mentions Leucadia.
//
// Columns are found by name, so the usual CRMLS export headers work:
// Close Price / Sold Price, Close Date, City, Postal Code / Zip,
// Property Sub Type / Property Type, Subdivision Name / Community, MLS #.

import fs from "node:fs";
import { parseCsv } from "../src/lib/csv.ts";
import { NEIGHBORHOOD_FEED } from "../src/lib/neighborhood-feed.ts";

const OUT = new URL("../src/lib/sale-medians.json", import.meta.url);

const args = process.argv.slice(2);
let period = null;
let source = "San Diego MLS closed sales";
const files = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--period") period = args[++i];
  else if (args[i] === "--source") source = args[++i];
  else files.push(args[i]);
}
if (!period || files.length === 0) {
  console.error('Usage: node scripts/sale-medians-from-mls.mjs --period "Jun to Nov 2026" file.csv [more.csv]');
  process.exit(1);
}

const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

function col(header, ...names) {
  const wanted = names.map(norm);
  const i = header.findIndex((h) => wanted.includes(norm(h)));
  return i;
}

const sales = new Map(); // id -> sale
for (const file of files) {
  const rows = parseCsv(fs.readFileSync(file, "utf8")).filter((r) => r.some((c) => c.trim()));
  const header = rows.shift() ?? [];
  const c = {
    id: col(header, "MLS #", "MLS Number", "ListingId", "Listing ID", "MLS"),
    price: col(header, "Close Price", "Sold Price", "ClosePrice", "Sale Price", "Closed Price"),
    city: col(header, "City"),
    zip: col(header, "Postal Code", "Zip", "Zip Code", "PostalCode"),
    type: col(header, "Property Sub Type", "PropertySubType", "Property Type", "Prop Type"),
    sub: col(header, "Subdivision Name", "Subdivision", "Community", "Neighborhood", "Area", "MLS Area Major"),
    addr: col(header, "Address", "Street Address", "Full Address", "UnparsedAddress"),
  };
  if (c.price < 0 || c.city < 0) {
    console.error(`${file}: needs at least a close price and a city column. Found: ${header.join(", ")}`);
    process.exit(1);
  }
  for (const r of rows) {
    const price = Number(String(r[c.price]).replace(/[^0-9.]/g, ""));
    if (!price || price < 50000) continue;
    const id = c.id >= 0 && r[c.id] ? r[c.id] : `${r[c.addr] ?? ""}|${price}`;
    sales.set(id, {
      price,
      city: r[c.city] ?? "",
      zip: String(r[c.zip] ?? "").slice(0, 5),
      type: (r[c.type] ?? "").toLowerCase(),
      text: `${r[c.sub] ?? ""} ${r[c.addr] ?? ""}`.toLowerCase(),
    });
  }
}

function kind(type) {
  if (/condo|town|stock coop|co.?op|loft/.test(type)) return "condo";
  if (/single|detached|sfr|residential|house/.test(type)) return "house";
  return null; // land, mobile homes, multifamily
}

function median(values) {
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : Math.round((v[mid - 1] + v[mid]) / 2);
}

const areas = {};
for (const [slug, area] of Object.entries(NEIGHBORHOOD_FEED)) {
  const prices = { house: [], condo: [] };
  for (const s of sales.values()) {
    if (area.city && norm(s.city) !== norm(area.city)) continue;
    if (area.zip && s.zip !== area.zip) continue;
    if (area.q && !s.text.includes(area.q.toLowerCase())) continue;
    const k = kind(s.type);
    if (k) prices[k].push(s.price);
  }
  const out = {};
  for (const k of ["house", "condo"]) {
    if (prices[k].length) out[k] = { median: median(prices[k]), sales: prices[k].length };
  }
  if (Object.keys(out).length) areas[slug] = out;
}

const result = { period, source, updated: new Date().toISOString().slice(0, 10), areas };
fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + "\n");

console.log(`${sales.size} sales read. Medians (house / condo, with sale counts):`);
for (const slug of Object.keys(NEIGHBORHOOD_FEED)) {
  const a = areas[slug];
  const f = (m) => (m ? `$${m.median.toLocaleString()} (${m.sales})` : "none");
  console.log(`  ${slug.padEnd(18)} ${f(a?.house)} / ${f(a?.condo)}`);
}
