import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

// Early each morning: publish the approved drafts whose go live date has come
// (see admin/articles/queue-actions.ts), then refresh the pages that list them.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
  const { data, error } = await supabase.rpc("publish_due_articles");
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  if (data) {
    revalidatePath("/insights");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
  }
  return Response.json({ ok: true, published: data });
}
