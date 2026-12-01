// Common questions for each neighborhood page, built from the neighborhood
// data so every page gets them. Also feeds the FAQPage structured data.

import { PRICE_TIERS, type Neighborhood } from "@/lib/neighborhoods";
import { type NeighborhoodDetails } from "@/lib/neighborhood-details";
import { medianSentence, saleMedians } from "@/lib/sale-medians";

export type Faq = { q: string; a: string };

const WALK: Record<number, string> = {
  0: "No. It's car country, and you'll drive for nearly every errand.",
  1: "Mostly not. A few spots are walkable, but you'll drive for most errands.",
  2: "In parts. The core is walkable, and the rest of the area is easier with a car.",
  3: "Yes, it's one of the most walkable places in San Diego County.",
};

const BEACH: Record<number, string> = {
  0: "It's a long drive to the coast, usually 45 minutes or more.",
  1: "It's a drive, usually 20 to 30 minutes depending on traffic.",
  2: "Close. Most homes are a short drive or a bike ride from the sand.",
  3: "Very close. From much of the area you can walk to the sand.",
};

const COMMUTE: Record<number, string> = {
  0: "a long commute",
  1: "a manageable but often slow drive",
  2: "a fairly easy drive",
  3: "an easy drive",
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function buildFaq(n: Neighborhood, d?: NeighborhoodDetails): Faq[] {
  const t = n.traits;
  const medians = saleMedians(n.slug);
  const faq: Faq[] = [
    {
      q: `How much do homes cost in ${n.name}?`,
      a: medians
        ? `${medianSentence(n.name, medians)} Prices vary a lot by street, size and condition, so ask me for the recent sales closest to what you want.`
        : `A typical house runs ${lowerFirst(PRICE_TIERS[n.priceTier])}. That's a rough range, not a median, and prices vary a lot by street, so ask me for the recent sales closest to what you want.`,
    },
    {
      q: `Is ${n.name} walkable?`,
      a: `${WALK[t.urban]}${d ? ` ${d.gettingAround}` : ""}`,
    },
    {
      q: `How close is ${n.name} to the beach?`,
      a: BEACH[t.beach],
    },
    {
      q: `What's the commute like from ${n.name}?`,
      a: `Downtown San Diego is ${COMMUTE[t.commuteDowntown]}, and the North County job centers (Carlsbad, Sorrento Valley, UTC) are ${COMMUTE[t.commuteNorth]}. Rush hour on the 5, 15, 805 and 78 changes everything, so test the drive at the time you'd actually make it.`,
    },
  ];

  if (d) {
    faq.push({
      q: `What schools serve ${n.name}?`,
      a: `${d.schools} Schools are assigned by address, so confirm with the district for any home you're considering.`,
    });
  }

  if (t.surf >= 2) {
    faq.push({
      q: `Is ${n.name} good for surfing?`,
      a:
        t.surf === 3
          ? "Yes. There are real surf breaks right here, and you can check the waves before work."
          : "Yes, with good breaks a short drive or bike ride away.",
    });
  }

  if (t.trails >= 2) {
    faq.push({
      q: `Are there trails and outdoor space near ${n.name}?`,
      a:
        t.trails === 3
          ? "Plenty. Trails, open space and outdoor time are a big part of living here."
          : "Yes, there are good trails and parks nearby.",
    });
  }

  faq.push({
    q: `What should I know before moving to ${n.name}?`,
    a: d ? `${n.tradeoffs} ${d.headsUp}` : n.tradeoffs,
  });

  return faq;
}

export function faqLd(faq: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
