import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import NeighborhoodCard from "@/components/neighborhood-card";
import { NEIGHBORHOOD_PHOTOS, photoCredit, photoUrl } from "@/lib/neighborhood-photos";
import RecentSalesForm from "@/components/recent-sales-form";
import FeedListingCard from "@/components/feed-listing-card";
import SaveSearchForm from "@/components/save-search-form";
import { searchListings } from "@/lib/premier-feed";
import { NEIGHBORHOOD_FEED, buyHref } from "@/lib/neighborhood-feed";
import { notFound } from "next/navigation";
import {
  NEIGHBORHOODS,
  PRICE_TIERS,
  TRAIT_LABELS,
  getNeighborhood,
  nearbyNeighborhoods,
} from "@/lib/neighborhoods";
import { JsonLd, breadcrumbLd } from "@/lib/site";
import {
  airports,
  detailsFor,
  feesFor,
  nearestHospital,
  toBullets,
  tradeoffBullets,
  weatherFor,
} from "@/lib/neighborhood-details";
import { buildFaq, faqLd } from "@/lib/neighborhood-faq";
import { quickStats } from "@/lib/neighborhood-stats";
import { MEDIAN_PERIOD, MEDIAN_SOURCE, saleMedians, shortPrice } from "@/lib/sale-medians";

export function generateStaticParams() {
  return NEIGHBORHOODS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/neighborhoods/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = getNeighborhood(slug);
  if (!n) return {};
  return {
    title: { absolute: `${n.name} Homes for Sale & Guide | Mark Scott` },
    description: `${n.tagline}${n.alsoCovers ? ` Also covers ${n.alsoCovers.map((a) => a.name).join(" and ")}.` : ""} Homes for sale, prices and the honest trade offs from a local agent.`,
    alternates: { canonical: `/neighborhoods/${n.slug}` },
    openGraph: NEIGHBORHOOD_PHOTOS[n.slug]
      ? { images: [{ url: photoUrl(NEIGHBORHOOD_PHOTOS[n.slug], 1200), width: 1200 }] }
      : undefined,
  };
}

const SCORE_WORDS = ["Not really", "Some", "Good", "Great"];

const ICON_PATHS: Record<string, React.ReactNode> = {
  home: (
    <>
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3l9.5 17h-19z" />
      <path d="M12 10v4M12 17v.5" />
    </>
  ),
  check: <path d="M4 12l5 5L20 6" />,
  minus: <path d="M5 12h14" />,
};

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

function DetailCard({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-sand p-7 [&>*+*]:border-t [&>*+*]:border-sand/70 [&>*+*]:pt-5">
      <div className="flex items-center gap-3 !border-t-0 !pt-0">
        <Icon name={icon} className="text-blue" />
        <h3 className="text-lg font-semibold text-navy">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function DetailItem({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-semibold text-navy">{label}</p>
      <p className="mt-1 leading-relaxed text-navy/75">{children}</p>
      {note && <p className="mt-1.5 text-sm text-navy/55">{note}</p>}
    </div>
  );
}

function BigNumber({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <p className="eyebrow text-navy/50">{label}</p>
      <p className="mt-1 font-georgia text-[30px] leading-tight text-navy">{value}</p>
      {note && <p className="mt-1 text-sm text-navy/60">{note}</p>}
    </div>
  );
}

function Score({ value }: { value: number }) {
  return (
    <div className="flex gap-1" aria-label={`${value} out of 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-2 w-7 rounded-full ${i <= value ? "bg-blue" : "bg-sand"}`} />
      ))}
    </div>
  );
}

export default async function NeighborhoodPage({
  params,
}: PageProps<"/neighborhoods/[slug]">) {
  const { slug } = await params;
  const n = getNeighborhood(slug);
  if (!n) notFound();

  const nearby = nearbyNeighborhoods(n);
  const photo = NEIGHBORHOOD_PHOTOS[n.slug];
  const credit = photo ? photoCredit(photo) : null;
  const area = NEIGHBORHOOD_FEED[n.slug] ?? { q: n.name };
  const homes = await searchListings({ ...area, sort: "recent", limit: 6 });
  const homesHref = buyHref(n.slug, n.name);
  const details = detailsFor(n.slug);
  const medians = saleMedians(n.slug);
  const faq = buildFaq(n, details);
  const places = [...airports(n), nearestHospital(n)];
  const headsUp = details ? toBullets(details.headsUp) : [];
  const tradeoffs = tradeoffBullets(n);
  const stats = quickStats(n);
  const hasHomes = Boolean(homes && homes.listings.length > 0);
  const sectionLinks = [
    ["about", "Overview"],
    ["scorecard", "Scorecard"],
    ["details", "The details"],
    ["homes", "Homes for sale"],
    ["love", "What people love"],
    ["questions", "Questions"],
  ].filter(([id]) => id !== "homes" || hasHomes);

  return (
    <div className="mx-auto max-w-[1500px] px-12 pb-20 max-[600px]:px-6 max-[600px]:pb-12">
      <JsonLd data={faqLd(faq)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Neighborhoods", path: "/neighborhoods" },
          { name: n.name, path: `/neighborhoods/${n.slug}` },
        ])}
      />
      {/* Cover: photo with the name on it. On desktop the at-a-glance facts
          sit along the bottom of the photo; on phones they move below it so
          the photo stays visible and the facts are easy to read. */}
      <section className="relative -mx-12 max-[600px]:-mx-6">
        <div className="relative h-[440px] w-full overflow-hidden bg-navy sm:h-auto sm:min-h-[680px]">
          {photo && (
            <Image
              src={photoUrl(photo, 2400)}
              alt={n.name}
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/75 sm:from-black/10 sm:via-black/25 sm:to-black/80" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-7 px-6 pb-6 text-white sm:px-14 sm:pb-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="eyebrow text-[11px] text-white/85 sm:text-xs">
                  <Link href="/neighborhoods" className="hover:text-white">
                    Neighborhoods
                  </Link>{" "}
                  / {n.region}
                </p>
                <h1 className="mt-2 font-display text-[52px] font-normal leading-[0.95] sm:text-[96px] lg:text-[120px]">
                  {n.name}
                </h1>
                <p className="mt-3 font-georgia text-base italic leading-snug text-white/95 sm:mt-4 sm:text-[22px]">
                  {n.tagline}
                </p>
              </div>
              <Link
                href={homesHref}
                className="hidden rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-navy transition-colors hover:bg-white/90 sm:inline-block"
              >
                See homes for sale
              </Link>
            </div>
            <dl className="hidden grid-cols-3 gap-x-5 gap-y-4 border-t border-white/45 pt-5 sm:grid lg:grid-cols-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="eyebrow text-[11px] text-white/80">{s.label}</dt>
                  <dd className="mt-1.5 font-display text-2xl leading-tight">{s.value}</dd>
                  <dd className="mt-1 text-[13px] text-white/80">{s.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {credit && (
          <p className="px-6 pt-2 text-right text-[11px] text-navy/40 sm:px-12">
            Photo by{" "}
            <a href={credit.href} target="_blank" rel="noreferrer" className="underline">
              {credit.name}
            </a>{" "}
            on{" "}
            <a href={credit.unsplash} target="_blank" rel="noreferrer" className="underline">
              Unsplash
            </a>
          </p>
        )}

        {/* Phones: facts below the photo */}
        <div className="px-6 pt-4 sm:hidden">
          <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-sand">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`px-4 py-3.5 ${i % 2 === 1 ? "border-l border-sand" : ""} ${i >= 2 ? "border-t border-sand" : ""}`}
              >
                <dt className="eyebrow text-[10px] text-navy/55">{s.label}</dt>
                <dd className="mt-1 font-display text-[19px] leading-tight text-navy">{s.value}</dd>
                <dd className="mt-0.5 text-xs text-navy/60">{s.note}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={homesHref}
            className="mt-4 block rounded-full bg-navy px-6 py-3.5 text-center text-[15px] font-semibold text-white"
          >
            See homes for sale
          </Link>
        </div>
      </section>

      {/* Jump links */}
      <nav
        aria-label="On this page"
        className="sticky top-[79px] z-40 -mx-12 mt-6 flex gap-7 overflow-x-auto border-b border-sand bg-white/95 px-14 backdrop-blur max-[600px]:-mx-6 max-[600px]:gap-5 max-[600px]:px-6 lg:top-[98px]"
      >
        {sectionLinks.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="shrink-0 border-b-2 border-transparent py-4 text-[15px] font-medium text-navy/65 transition-colors hover:border-blue hover:text-navy"
          >
            {label}
          </a>
        ))}
      </nav>

      {/* About */}
      <section id="about" className="mt-12 scroll-mt-[150px] lg:scroll-mt-[170px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-12">
          <div className="lg:w-[40%]">
            <p className="eyebrow text-gold">About {n.name}</p>
          </div>
          <div className="flex max-w-2xl flex-col gap-4 text-lg leading-relaxed text-navy/80 lg:flex-1">
            {n.about.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {n.markTake && (
              <blockquote className="mt-2 border-l-2 border-blue pl-4 font-georgia text-lg text-navy">
                {n.markTake}
                <span className="eyebrow mt-2 block text-navy/50">Mark&apos;s take</span>
              </blockquote>
            )}
            {n.alsoCovers?.map((a) => (
              <div key={a.name} className="mt-4">
                <h2 className="font-display text-2xl font-normal text-navy">{a.name}</h2>
                <p className="mt-2">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scorecard */}
      <section id="scorecard" className="mt-12 scroll-mt-[150px] lg:scroll-mt-[170px] border-t border-sand pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-gold">The scorecard</p>
            <h2 className="mt-2 font-display text-3xl font-normal text-navy">
              How {n.name} stacks up
            </h2>
          </div>
          <p className="max-w-sm text-sm text-navy/60">
            My read of each place on a 0 to 3 scale. It describes the place,
            not the people who live there.
          </p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          {TRAIT_LABELS.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-4 rounded-xl border border-sand px-5 py-4">
              <span className="flex-1 font-medium text-navy">{label}</span>
              <Score value={n.traits[key]} />
              <span
                className={`w-20 text-right text-sm font-semibold ${
                  n.traits[key] >= 2 ? "text-blue" : "text-navy/60"
                }`}
              >
                {SCORE_WORDS[n.traits[key]]}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* The details */}
      <section id="details" className="mt-12 scroll-mt-[150px] lg:scroll-mt-[170px] border-t border-sand pt-12">
        <p className="eyebrow text-gold">The details</p>
        <h2 className="mt-2 font-display text-3xl font-normal text-navy">
          What it&apos;s like to live here
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {/* Cost */}
          <DetailCard icon="home" title="Cost">
            {medians ? (
              <div className="flex flex-wrap gap-x-10 gap-y-4">
                {medians.house && (
                  <BigNumber label="House median" value={shortPrice(medians.house.median)} note={`${medians.house.sales} sales`} />
                )}
                {medians.condo && (
                  <BigNumber label="Condo median" value={shortPrice(medians.condo.median)} note={`${medians.condo.sales} sales`} />
                )}
                <p className="w-full text-sm text-navy/60">
                  Closed sales, {MEDIAN_PERIOD}. Source: {MEDIAN_SOURCE}.
                </p>
              </div>
            ) : (
              <BigNumber label="Typical house" value={PRICE_TIERS[n.priceTier]} note="A rough range, not a median." />
            )}
            {details && <DetailItem label="HOA and taxes">{feesFor(details)}</DetailItem>}
          </DetailCard>

          {/* Daily life */}
          {details && (
            <DetailCard icon="sun" title="Daily life">
              <DetailItem label="Schools" note="Assigned by address. Confirm with the district before you buy.">
                {details.schools}
              </DetailItem>
              <DetailItem label="Getting around">{details.gettingAround}</DetailItem>
              <DetailItem label="Weather">{weatherFor(n, details)}</DetailItem>
            </DetailCard>
          )}

          {/* Nearby */}
          <DetailCard icon="pin" title="Nearby">
            {places.map((p) => (
              <div key={p.name} className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-navy">{p.name}</p>
                  <p className="text-sm text-navy/60">{p.note}</p>
                </div>
                <span className="shrink-0 rounded-full bg-blue/10 px-3 py-1.5 text-sm font-semibold text-blue">
                  {p.miles} mi
                </span>
              </div>
            ))}
            <p className="text-sm text-navy/60">Straight line distances. Drive times run longer.</p>
          </DetailCard>

          {/* Before you buy */}
          {details && (
            <div className="flex flex-col gap-5 rounded-2xl bg-cream-deep p-7 md:col-span-2 xl:col-span-3">
              <div className="flex items-center gap-3">
                <Icon name="alert" className="text-navy" />
                <h3 className="text-lg font-semibold text-navy">Before you buy</h3>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <ul className="flex flex-col gap-3 text-navy/80">
                  {headsUp.map((h) => (
                    <li key={h} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="border-t border-sand pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <p className="eyebrow text-navy/50">Think twice if</p>
                  <p className="mt-2 text-lg font-medium text-navy">{details.thinkTwice}</p>
                </div>
              </div>
              <p className="text-sm text-navy/60">
                Check fire and flood zones, insurance and school assignment for
                any specific address.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* What people love + trade offs */}
      <section id="love" className="mt-12 grid scroll-mt-[150px] lg:scroll-mt-[170px] gap-5 border-t border-sand pt-12 lg:grid-cols-2">
        <div className="rounded-2xl border border-sand p-7">
          <p className="eyebrow text-gold">What people love</p>
          <ul className="mt-4 flex flex-col gap-3">
            {n.highlights.map((h) => (
              <li key={h} className="flex items-center gap-3 font-georgia text-[20px] text-navy">
                <Icon name="check" className="shrink-0 text-blue" />
                {h}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-sand p-7">
          <p className="eyebrow text-navy/50">The honest trade offs</p>
          <ul className="mt-4 flex flex-col gap-3 text-lg text-navy/80">
            {tradeoffs.map((t) => (
              <li key={t} className="flex items-center gap-3">
                <Icon name="minus" className="shrink-0 text-navy/50" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Homes for sale here, from the live feed */}
      {homes && homes.listings.length > 0 && (
        <section id="homes" className="mt-12 scroll-mt-[150px] border-t border-sand pt-12 lg:scroll-mt-[170px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-gold">For Sale Now</p>
              <h2 className="mt-2 font-display text-3xl font-normal text-navy">
                Homes for sale in {n.name}
              </h2>
            </div>
            <Link
              href={homesHref}
              className="eyebrow text-navy underline decoration-gold decoration-2 underline-offset-4"
            >
              See All Homes in {n.name} &rarr;
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {homes.listings.slice(0, 3).map((listing) => (
              <FeedListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          <div className="mt-10">
            <SaveSearchForm
              params={{ ...area, area: n.name }}
              label={`Homes in ${n.name}`}
            />
          </div>
        </section>
      )}

      {/* Recent sales — lead capture */}
      <section className="mt-12 bg-cream-deep px-12 py-12 max-[600px]:-mx-6 max-[600px]:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-gold">Thinking about {n.name}?</p>
            <h2 className="mt-3 max-w-xl font-georgia text-[30px] leading-[1.2] text-navy">
              Get the recent sales in {n.name}.
            </h2>
            <p className="mt-3 max-w-md text-navy/70">
              What actually sold, for how much, and how fast. Straight from me,
              not an automated alert.
            </p>
            <p className="mt-4 text-sm text-navy/60">
              Or{" "}
              <Link
                href={`/contact?intent=buying&location=${encodeURIComponent(n.name)}`}
                className="underline decoration-gold decoration-2 underline-offset-4"
              >
                ask me anything
              </Link>{" "}
              about living here, or{" "}
              <Link href="/quiz" className="underline decoration-gold decoration-2 underline-offset-4">
                take the quiz
              </Link>
              .
            </p>
          </div>
          <RecentSalesForm place={n.name} />
        </div>
      </section>

      {/* Nearby */}
      {nearby.length > 0 && (
        <section className="mt-12 border-t border-sand pt-12">
          <p className="eyebrow text-gold">Nearby in {n.region}</p>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-3">
            {nearby.map((o) => (
              <NeighborhoodCard key={o.slug} n={o} />
            ))}
          </div>
        </section>
      )}

      {/* Common questions */}
      <section id="questions" className="mt-12 scroll-mt-[150px] lg:scroll-mt-[170px] border-t border-sand pt-12">
        <p className="eyebrow text-gold">Common questions</p>
        <h2 className="mt-2 font-display text-3xl font-normal text-navy">
          Living in {n.name}
        </h2>
        <div className="mt-6 divide-y divide-sand border-y border-sand">
          {faq.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-georgia text-[20px] text-navy [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-2xl leading-none text-navy/40 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-navy/80">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
