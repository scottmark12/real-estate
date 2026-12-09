import Image from "next/image";
import Link from "next/link";
import MarketLetterBand from "@/components/market-letter-band";
import ArticleNextSteps from "@/components/article-next-steps";
import ArticleBlocks from "@/components/article-blocks";
import { CATEGORY_LABELS } from "@/components/article-card";
import { formatDate } from "@/lib/format";
import { marked } from "marked";
import type { Article } from "@/lib/types";

// The article page body, shared by the live page (/insights/[slug]) and the
// admin preview (/insights/preview/[id]) so a preview looks exactly like the real thing.

export async function articleHtml(article: Article) {
  const hasBlocks = article.blocks && article.blocks.length > 0;
  // Drafts from the review queue are stored as HTML; older articles are markdown.
  if (hasBlocks || !article.body) return "";
  return article.body.trimStart().startsWith("<") ? article.body : await marked.parse(article.body);
}

export function articleFaq(article: Article) {
  return (article.faq ?? []).filter(([q, a]) => q && a);
}

export default function ArticleView({
  article,
  related,
  html,
}: {
  article: Article;
  related: Article[];
  html: string;
}) {
  const hasBlocks = article.blocks && article.blocks.length > 0;
  const faq = articleFaq(article);
  return (
    <>
      <article className="mx-auto max-w-3xl px-6 py-16 sm:px-10">
        <Link href="/insights" className="text-sm text-navy/60 hover:text-navy">
          ← Back to Insights
        </Link>

        <p className="eyebrow mt-6 text-gold">
          {article.eyebrow || CATEGORY_LABELS[article.category] || article.category}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-navy max-[600px]:text-[27px] max-[600px]:leading-[1.1]">
          {article.title}
        </h1>
        <p className="mt-3 text-sm text-navy/50">
          {article.category === "neighborhood-guides" ? "By Mark Scott · " : ""}
          {formatDate(article.published_at)}
        </p>

        {article.image_url && (
          <div className="relative mt-8 aspect-16/9 w-full overflow-hidden rounded-2xl bg-sand">
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              sizes="(min-width: 640px) 700px, 100vw"
              className="object-cover"
              preload
            />
          </div>
        )}

        {hasBlocks ? (
          <div className="mt-8">
            <ArticleBlocks blocks={article.blocks} />
          </div>
        ) : (
          <div
            className="article-body mt-8"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
        {faq.length > 0 && (
          <section className="article-body mt-12 border-t border-sand pt-8">
            <h2>Common questions</h2>
            {faq.map(([q, a]) => (
              <div key={q}>
                <h3>{q}</h3>
                <p>{a}</p>
              </div>
            ))}
          </section>
        )}
      </article>
      <ArticleNextSteps related={related} />
      <div className="mx-auto mt-16 max-w-5xl sm:px-10">
        <MarketLetterBand className="mb-16" />
      </div>
    </>
  );
}
