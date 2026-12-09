import Link from "next/link";
import Image from "next/image";
import type { Article } from "@/lib/types";
import { btnPrimary, btnSecondary, input, tag } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import {
  publishNow,
  setDraftStatus,
  setPublishDate,
  takeDown,
} from "@/app/admin/(dashboard)/articles/queue-actions";

type Draft = Article & { draft_status: NonNullable<Article["draft_status"]> };

export const QUEUE_LABEL: Record<Draft["draft_status"] | "live", string> = {
  built: "Ready to read",
  changes: "Needs changes",
  approved: "Scheduled",
  cut: "Not publishing",
  live: "Live",
};

const GROUPS: { status: Draft["draft_status"]; head: string }[] = [
  { status: "built", head: "Ready to read" },
  { status: "changes", head: "Being revised" },
  { status: "approved", head: "Scheduled to go live" },
  { status: "cut", head: "Not publishing" },
];

const linkCls =
  "text-sm text-navy/70 underline decoration-gold decoration-2 underline-offset-4 hover:text-navy";

export function niceDay(d: string | null | undefined) {
  if (!d) return "";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function statusTag(a: Article) {
  const key = a.published ? "live" : a.draft_status ?? "built";
  const color =
    key === "live"
      ? "border-navy bg-navy text-cream"
      : key === "approved"
        ? "border-blue bg-blue text-cream"
        : key === "built"
          ? "border-gold text-gold"
          : "border-navy/20 text-navy/50";
  return <span className={`${tag} ${color}`}>{QUEUE_LABEL[key]}</span>;
}

/** Approve, schedule, ask for changes, publish now. `full` is the review page version. */
export function Decide({ a, full = false }: { a: Article; full?: boolean }) {
  if (a.published) {
    return full ? (
      <div className="space-y-3">
        <p className="text-sm text-navy/70">Live on markscott.co. Edits you save here show on the site within about 5 minutes.</p>
        <form action={takeDown}>
          <input type="hidden" name="id" value={a.id} />
          <ConfirmButton className={linkCls} ask="Take this article off markscott.co? It goes back to Ready to read.">
            Take it off the site
          </ConfirmButton>
        </form>
      </div>
    ) : null;
  }
  const st = a.draft_status ?? "built";
  return (
    <div className="space-y-3">
      {st === "approved" && (
        <form action={setPublishDate} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={a.id} />
          <span className="text-sm text-navy/70">
            Goes live <b className="text-navy">{niceDay(a.publish_on) || "next open morning"}</b>
          </span>
          {full && (
            <>
              <input className={`${input} mt-0 w-auto`} type="date" name="publish_on" defaultValue={a.publish_on ?? ""} required />
              <button className={btnSecondary} type="submit">Change date</button>
            </>
          )}
        </form>
      )}
      <form action={setDraftStatus} className="flex flex-wrap items-center gap-4">
        <input type="hidden" name="id" value={a.id} />
        {st !== "approved" && st !== "cut" && (
          <button className={btnPrimary} name="status" value="approved" type="submit">Approve</button>
        )}
        {st !== "built" && (
          <button className={btnSecondary} name="status" value="built" type="submit">
            {st === "approved" ? "Unschedule" : "Undo"}
          </button>
        )}
        {st !== "cut" && (
          <button className={linkCls} name="status" value="cut" type="submit">Don&apos;t publish</button>
        )}
      </form>
      {st !== "cut" && (
        <form action={publishNow}>
          <input type="hidden" name="id" value={a.id} />
          <ConfirmButton className={linkCls} ask="Publish this article on markscott.co now?">
            Publish now instead
          </ConfirmButton>
        </form>
      )}
      {full && st !== "approved" && st !== "cut" && (
        <form action={setDraftStatus} className="space-y-2 pt-2">
          <input type="hidden" name="id" value={a.id} />
          <input type="hidden" name="status" value="changes" />
          <label className="text-sm font-medium text-navy/70" htmlFor={`n-${a.id}`}>
            Rather Claude made the changes?
          </label>
          <textarea
            className={input}
            id={`n-${a.id}`}
            name="notes"
            rows={3}
            defaultValue={a.change_notes ?? ""}
            placeholder="Cut the commute section, swap the photo, check the Carlsbad price…"
          />
          <button className={btnSecondary} type="submit">Ask for changes</button>
        </form>
      )}
    </div>
  );
}

function fmt(d: string | null | undefined) {
  return d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
}

/** The review queue shown above the full article table. */
export default function ArticleQueue({ articles }: { articles: Article[] }) {
  const drafts = articles.filter((a): a is Draft => !a.published && !!a.draft_status);
  const waiting = drafts.filter((d) => d.draft_status === "built").length;
  if (!drafts.length) return null;
  return (
    <section className="mt-8 space-y-8">
      <div>
        <p className="max-w-2xl text-sm text-navy/70">
          Claude drafts the neighborhood guides. Read one, edit it yourself or ask for changes, then approve it.
          Approved articles go live one a day, early each morning, on the date shown.
        </p>
        {waiting > 0 && <p className="mt-2 text-sm font-medium text-blue">{waiting} waiting on you</p>}
      </div>
      {GROUPS.map(({ status, head }) => {
        const list = drafts.filter((d) => d.draft_status === status);
        if (status === "approved") list.sort((a, b) => (a.publish_on ?? "9").localeCompare(b.publish_on ?? "9"));
        if (!list.length) return null;
        return (
          <div key={status}>
            <h2 className="eyebrow border-b border-sand pb-2 text-navy/60">
              {head} <span className="text-navy/40">{list.length}</span>
            </h2>
            <ul className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {list.map((d) => (
                <li key={d.id} className="flex flex-col border border-sand bg-white">
                  <Link href={`/admin/articles/${d.id}/review`} className="relative block aspect-16/9 bg-sand" tabIndex={-1} aria-hidden>
                    {d.image_url && (
                      <Image src={d.image_url} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw" className="object-cover" />
                    )}
                    <span className="absolute left-3 top-3 bg-white">{statusTag(d)}</span>
                  </Link>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <p className="eyebrow text-gold">
                      {d.eyebrow ?? "Neighborhood Guides"} · {d.read_time ?? "5 min"} · drafted {fmt(d.built_on)}
                    </p>
                    <h3 className="font-display text-xl font-semibold leading-snug text-navy">
                      <Link href={`/admin/articles/${d.id}/review`}>{d.title}</Link>
                    </h3>
                    {d.excerpt && <p className="line-clamp-3 text-sm text-navy/70">{d.excerpt}</p>}
                    {d.check_note && status === "built" && (
                      <p className="text-sm text-navy/80"><b>Check:</b> {d.check_note}</p>
                    )}
                    {d.change_notes && status === "changes" && (
                      <p className="text-sm text-navy/80"><b>Your note:</b> {d.change_notes}</p>
                    )}
                    <div className="mt-auto space-y-3 pt-3">
                      <p className="flex gap-4">
                        <Link className={linkCls} href={`/admin/articles/${d.id}/review`}>Read it</Link>
                        <a className={linkCls} href={`/insights/preview/${d.id}`} target="_blank" rel="noopener">Preview ↗</a>
                      </p>
                      <Decide a={d} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <h2 className="eyebrow border-b border-sand pb-2 pt-4 text-navy/60">All articles</h2>
    </section>
  );
}
