import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Article } from "@/lib/types";
import { Decide, statusTag } from "@/components/admin/article-queue";
import DraftEditor from "@/components/admin/draft-editor";
import { btnSecondary } from "@/components/admin/ui";

export const revalidate = 0;

// Read a draft the way it will look, edit it in place, then decide.
export default async function ReviewArticlePage({ params }: PageProps<"/admin/articles/[id]/review">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("articles").select("*").eq("id", id).maybeSingle();
  const a = data as Article | null;
  if (!a) notFound();

  return (
    <div>
      <p className="text-sm">
        <Link href="/admin/articles" className="text-navy/60 hover:text-navy">← All articles</Link>
      </p>
      <div className="mt-4 grid gap-6 border border-sand bg-white p-5 lg:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          {statusTag(a)}
          {a.why && <p className="text-sm text-navy/70">{a.why}</p>}
          {a.check_note && !a.published && (
            <p className="text-sm text-navy/80"><b>Check before you approve:</b> {a.check_note}</p>
          )}
          <p className="flex flex-wrap gap-3 pt-1">
            <a className={btnSecondary} href={`/insights/preview/${a.id}`} target="_blank" rel="noopener">
              Preview on the site ↗
            </a>
            {a.published && (
              <a className="self-center text-sm underline decoration-gold decoration-2 underline-offset-4" href={`/insights/${a.slug}`} target="_blank" rel="noopener">
                See it live ↗
              </a>
            )}
          </p>
          <p className="text-sm">
            <Link className="text-navy/50 underline underline-offset-4" href={`/admin/articles/${a.id}/edit`}>
              Photo, category and other settings
            </Link>
          </p>
        </div>
        <div className="lg:max-w-sm">
          <Decide a={a} full />
        </div>
      </div>
      <DraftEditor
        id={a.id}
        kicker={a.eyebrow ?? "Neighborhood Guides"}
        title={a.title}
        dek={a.excerpt ?? ""}
        body={a.body ?? ""}
        faq={a.faq ?? []}
        readTime={a.read_time ?? "5 min read"}
        lead={a.image_url}
        canEdit={a.draft_status !== "cut"}
        live={a.published}
      />
    </div>
  );
}
