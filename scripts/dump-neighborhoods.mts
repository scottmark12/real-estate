// @ts-nocheck -- run with: node --experimental-strip-types scripts/dump-neighborhoods.mts (Node needs the .ts paths)
import { NEIGHBORHOODS, PRICE_TIERS } from "../src/lib/neighborhoods.ts";
import { detailsFor, airports, tradeoffBullets } from "../src/lib/neighborhood-details.ts";
import { NEIGHBORHOOD_PHOTOS, photoUrl } from "../src/lib/neighborhood-photos.ts";
const out = NEIGHBORHOODS.map(n => ({ slug:n.slug,name:n.name,region:n.region,tier:n.priceTier,price:PRICE_TIERS[n.priceTier],tagline:n.tagline,highlights:n.highlights,tradeoffs:tradeoffBullets(n),tags:n.tags,t:n.traits,air:airports(n),d:detailsFor(n.slug),photo:NEIGHBORHOOD_PHOTOS[n.slug]?photoUrl(NEIGHBORHOOD_PHOTOS[n.slug],1600):null, ph:NEIGHBORHOOD_PHOTOS[n.slug]?.placeholder??false, photoBy:NEIGHBORHOOD_PHOTOS[n.slug]?.by??null, photoUser:NEIGHBORHOOD_PHOTOS[n.slug]?.user??null}));
process.stdout.write(JSON.stringify(out,null,1));
