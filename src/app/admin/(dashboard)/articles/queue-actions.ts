"use server";

// The review queue, modeled on the Florida Coastal admin (Dec 2026).
// Claude writes drafts into `articles` with published = false and
// draft_status = "built". Mark reads them, edits or asks for changes,
// then approves. Approved drafts get a go live date (one a day) and the
// daily cron (/api/cron/articles) publishes them that morning.

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const STATUSES = ["built", "approved", "changes", "cut"] as const;
type Status = (typeof STATUSES)[number];

function refresh(id?: string) {
  revalidatePath("/admin/articles");
  if (id) revalidatePath(`/admin/articles/${id}/review`);
  revalidatePath("/insights");
  revalidatePath("/");
}

/** Today in San Diego, as YYYY-MM-DD. */
function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
}
function addDays(day: string, n: number) {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The first morning from tomorrow on with nothing else scheduled. */
async function nextOpenDay(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase
    .from("articles")
    .select("publish_on")
    .eq("draft_status", "approved")
    .not("publish_on", "is", null);
  const taken = new Set((data ?? []).map((r) => r.publish_on as string));
  let day = addDays(today(), 1);
  while (taken.has(day)) day = addDays(day, 1);
  return day;
}

export async function setDraftStatus(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "") as Status;
  if (!id || !STATUSES.includes(status)) return;
  const supabase = await createClient();
  const row: Record<string, unknown> = { draft_status: status, updated_at: new Date().toISOString() };
  if (status === "approved") {
    const { data: cur } = await supabase.from("articles").select("publish_on").eq("id", id).maybeSingle();
    if (!cur?.publish_on || cur.publish_on <= today()) row.publish_on = await nextOpenDay(supabase);
  } else {
    row.publish_on = null;
  }
  if (status === "changes") row.change_notes = String(fd.get("notes") ?? "").trim() || null;
  if (status === "built") row.change_notes = null;
  await supabase.from("articles").update(row).eq("id", id).eq("published", false);
  refresh(id);
}

export async function setPublishDate(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const day = String(fd.get("publish_on") ?? "");
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  const supabase = await createClient();
  await supabase.from("articles").update({ publish_on: day }).eq("id", id).eq("draft_status", "approved");
  refresh(id);
}

export async function publishNow(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  const now = new Date().toISOString();
  await supabase
    .from("articles")
    .update({ published: true, published_at: now, updated_at: now, draft_status: null, publish_on: null })
    .eq("id", id);
  refresh(id);
}

export async function takeDown(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("articles").update({ published: false, draft_status: "built" }).eq("id", id);
  refresh(id);
}

export async function saveDraftText(
  fd: FormData
): Promise<{ ok: true; live: boolean } | { ok: false; error: string }> {
  const id = String(fd.get("id") ?? "");
  const title = String(fd.get("title") ?? "").trim();
  if (!id || !title) return { ok: false, error: "The article needs a title." };
  let faq: [string, string][] = [];
  try {
    faq = (JSON.parse(String(fd.get("faq") ?? "[]")) as [string, string][]).filter(([q, a]) => q && a);
  } catch {
    return { ok: false, error: "Couldn't read the questions. Try again." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .update({
      title,
      excerpt: String(fd.get("dek") ?? "").trim() || null,
      body: String(fd.get("body") ?? ""),
      faq,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id, published, slug");
  if (error || !data?.length) return { ok: false, error: "Couldn't save. Check that you're still logged in." };
  refresh(id);
  if (data[0].published) revalidatePath(`/insights/${data[0].slug}`);
  return { ok: true, live: Boolean(data[0].published) };
}
