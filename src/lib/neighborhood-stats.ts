// The six at-a-glance facts shown along the bottom of each neighborhood's
// cover photo. Everything comes from data the page already has.

import { NEIGHBORHOODS, PRICE_TIERS, type Neighborhood, type Traits } from "@/lib/neighborhoods";
import { airports, detailsFor } from "@/lib/neighborhood-details";
import { saleMedians, shortPrice } from "@/lib/sale-medians";

export type Stat = { label: string; value: string; note: string };

const BEACH = ["45+ min drive", "20 to 30 min", "Short drive", "Walk to it"];
const WALK = ["Car needed", "Some", "Good", "Great"];
const COMMUTE = ["Long", "Slow", "Fair", "Easy"];

/** "Top 12 of 41" for a trait, counting every place rated at least this high. */
function topOf(key: keyof Traits, value: number) {
  const count = NEIGHBORHOODS.filter((o) => o.traits[key] >= value).length;
  return `Top ${count} of ${NEIGHBORHOODS.length}`;
}

/** "Encinitas Union for kindergarten..." -> "Encinitas Union" */
function mainDistrict(schools: string) {
  return schools.split(/ for |\s\(|\.|,/)[0].trim();
}

export function quickStats(n: Neighborhood): Stat[] {
  const t = n.traits;
  const medians = saleMedians(n.slug);
  const details = detailsFor(n.slug);
  const [near, far] = airports(n);
  const short = (name: string) => (name.startsWith("San Diego") ? "SAN" : "Palomar");

  const price: Stat = medians?.house
    ? { label: "House median", value: shortPrice(medians.house.median), note: `${medians.house.sales} recent sales` }
    : { label: "Typical house", value: PRICE_TIERS[n.priceTier].replace(/^About /, ""), note: "Rough range" };

  const northIsEasier = t.commuteNorth > t.commuteDowntown;
  const commute: Stat =
    t.commuteNorth === t.commuteDowntown
      ? { label: "Commute", value: `${COMMUTE[t.commuteNorth]} either way`, note: "Downtown and North County" }
      : northIsEasier
    ? {
        label: "Commute",
        value: `${COMMUTE[t.commuteNorth]} north`,
        note: `${COMMUTE[t.commuteDowntown]} drive downtown`,
      }
    : {
        label: "Commute",
        value: `${COMMUTE[t.commuteDowntown]} downtown`,
        note: `${COMMUTE[t.commuteNorth]} drive north`,
      };

  const stats: Stat[] = [
    price,
    {
      label: "Beach",
      value: BEACH[t.beach],
      note: t.beach >= 2 ? topOf("beach", t.beach) : "From the coast",
    },
    {
      label: "Walkability",
      value: WALK[t.urban],
      note: t.urban >= 2 ? topOf("urban", t.urban) : "Plan on driving",
    },
    commute,
    {
      label: "Airport",
      value: `${near.miles} mi`,
      note: `${short(near.name)}. ${short(far.name)} ${far.miles} mi`,
    },
  ];
  if (details) {
    stats.push({ label: "Schools", value: mainDistrict(details.schools), note: "Confirm by address" });
  }
  return stats;
}
