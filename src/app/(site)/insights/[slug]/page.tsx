import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPublicClient as createClient } from "@/lib/supabase/public";
import ArticleView, { articleFaq, articleHtml } from "@/components/article-view";
import type { Article } from "@/lib/types";
import { JsonLd, SITE_URL, breadcrumbLd, clip, seoTitle } from "@/lib/site";

export const revalidate = 300;

// Render each page on first visit, then serve it cached (ISR).
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select("title, excerpt, image_url")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!data) return { title: "Market Research" };
  return {
    // Long research titles drop the brand suffix so Google doesn't cut them off.
    title: { absolute: seoTitle(data.title) },
    description: clip(data.excerpt),
    alternates: { canonical: `/insights/${slug}` },
    openGraph: data.image_url
      ? { type: "article", images: [data.image_url] }
      : { type: "article" },
  };
}

export default async function ArticleDetailPage({
  params,
}: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  const article = data as Article | null;
  if (!article) notFound();

  // Three more to read: same topic first, then the newest.
  const { data: others } = await supabase
    .from("articles")
    .select("*")
    .eq("published", true)
    .neq("slug", slug)
    .order("published_at", { ascending: false })
    .limit(12);
  const pool = (others as Article[] | null) ?? [];
  const related = [
    ...pool.filter((a) => a.category === article.category),
    ...pool.filter((a) => a.category !== article.category),
  ].slice(0, 3);

  const html = await articleHtml(article);
  const faq = articleFaq(article);

  return (
    <>
    <JsonLd
      data={breadcrumbLd([
        { name: "Market Research", path: "/insights" },
        { name: article.title, path: `/insights/${article.slug}` },
      ])}
    />
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.excerpt ?? undefined,
        image: article.image_url ?? undefined,
        datePublished: article.published_at ?? undefined,
        dateModified: article.updated_at ?? article.published_at ?? undefined,
        mainEntityOfPage: `${SITE_URL}/insights/${article.slug}`,
        author: { "@type": "Person", name: "Mark Scott", url: `${SITE_URL}/about` },
        publisher: { "@id": `${SITE_URL}/#agent` },
      }}
    />
    {faq.length > 0 && (
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
    )}
    <ArticleView article={article} related={related} html={html} />
    </>
  );
}
