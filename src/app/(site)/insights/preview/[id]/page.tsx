import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ArticleView, { articleHtml } from "@/components/article-view";
import type { Article } from "@/lib/types";

// The admin's "Preview" button: a draft shown on the real site layout,
// exactly as it will look once it goes live. Only for a logged in admin.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function ArticlePreviewPage({ params }: PageProps<"/insights/preview/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data } = await supabase.from("articles").select("*").eq("id", id).maybeSingle();
  const article = data as Article | null;
  if (!article) notFound();

  const { data: others } = await supabase
    .from("articles")
    .select("*")
    .eq("published", true)
    .neq("id", id)
    .order("published_at", { ascending: false })
    .limit(12);
  const pool = (others as Article[] | null) ?? [];
  const related = [
    ...pool.filter((a) => a.category === article.category),
    ...pool.filter((a) => a.category !== article.category),
  ].slice(0, 3);
  // Unpublished drafts don't have a real date yet: show the day it is scheduled for, or today.
  const shown = article.published
    ? article
    : { ...article, published_at: article.publish_on ? `${article.publish_on}T12:00:00` : new Date().toISOString() };

  return (
    <>
      <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 bg-blue px-6 py-2.5 text-sm text-cream">
        <span>
          <b>Preview.</b>{" "}
          {article.published ? "This is the live version." : "Only you can see this. It isn't on the site yet."}
        </span>
        <Link href={`/admin/articles/${article.id}/review`} className="underline underline-offset-4">
          ← Back to review
        </Link>
      </div>
      <ArticleView article={shown} related={related} html={await articleHtml(article)} />
    </>
  );
}
