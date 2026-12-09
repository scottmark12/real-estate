"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { saveDraftText } from "@/app/admin/(dashboard)/articles/queue-actions";
import { btnPrimary, btnSecondary } from "@/components/admin/ui";

type Props = {
  id: string;
  kicker: string;
  title: string;
  dek: string;
  body: string;
  faq: [string, string][];
  readTime: string;
  lead: string | null;
  canEdit: boolean;
  live?: boolean;
};

const toolBtn = "border border-navy/15 bg-white px-2.5 py-1 text-xs text-navy hover:border-navy";

// The article as it will read on the site. "Edit article" turns the same page
// into an editor: click any words and type, then save.
export default function DraftEditor(p: Props) {
  const [editing, setEditing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [faq, setFaq] = useState<[string, string][]>(p.faq);
  const [version, setVersion] = useState(0);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const dekRef = useRef<HTMLParagraphElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (editing) try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch {}
  }, [editing]);

  function cmd(name: string, value?: string) {
    document.execCommand(name, false, value);
    setDirty(true);
  }
  function link() {
    const url = window.prompt("Paste the link (https://… or /neighborhoods/…)");
    if (url && /^(https?:\/\/|\/)/i.test(url.trim())) cmd("createLink", url.trim());
  }
  // Pasting from email or Word brings hidden formatting, so paste plain words only.
  function onPaste(e: React.ClipboardEvent) {
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
    setDirty(true);
  }
  function oneLine(e: React.KeyboardEvent) {
    if (e.key === "Enter") e.preventDefault();
  }
  function readFaq(): [string, string][] {
    const out: [string, string][] = [];
    faqRef.current?.querySelectorAll<HTMLElement>("[data-faq]").forEach((el) => {
      const q = el.querySelector<HTMLElement>("h3")?.innerText.trim() ?? "";
      const a = el.querySelector<HTMLElement>("p")?.innerText.trim() ?? "";
      if (q || a) out.push([q, a]);
    });
    return out;
  }

  function save() {
    const fd = new FormData();
    fd.set("id", p.id);
    fd.set("title", titleRef.current?.innerText.trim() ?? p.title);
    fd.set("dek", dekRef.current?.innerText.trim() ?? p.dek);
    fd.set("body", bodyRef.current?.innerHTML ?? p.body);
    fd.set("faq", JSON.stringify(readFaq()));
    setMsg(null);
    start(async () => {
      const r = await saveDraftText(fd);
      if (r.ok) {
        setDirty(false);
        setEditing(false);
        setMsg(r.live ? "Saved. The live page updates within about 5 minutes." : "Saved. This is the version that goes live.");
      } else setMsg(r.error);
    });
  }

  function cancel() {
    if (dirty && !window.confirm("Throw away your changes?")) return;
    setFaq(p.faq);
    setDirty(false);
    setEditing(false);
    setMsg(null);
    setVersion((v) => v + 1);
  }

  const ed = editing
    ? { contentEditable: true as const, suppressContentEditableWarning: true, onInput: () => setDirty(true), onPaste }
    : {};
  const ring = editing ? "outline-dashed outline-1 outline-offset-4 outline-navy/20" : "";

  return (
    <>
      {p.canEdit && (
        <div className="sticky top-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-sand bg-cream py-3">
          {!editing ? (
            <>
              <button type="button" className={btnSecondary} onClick={() => { setEditing(true); setMsg(null); }}>
                Edit article
              </button>
              {msg && <span className="text-sm text-navy/70" role="status">{msg}</span>}
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5" role="toolbar" aria-label="Formatting">
                {([
                  ["Heading", () => cmd("formatBlock", "h2")],
                  ["Small heading", () => cmd("formatBlock", "h3")],
                  ["Normal text", () => cmd("formatBlock", "p")],
                  ["Bold", () => cmd("bold")],
                  ["• List", () => cmd("insertUnorderedList")],
                  ["Link", link],
                  ["Undo", () => cmd("undo")],
                ] as [string, () => void][]).map(([label, fn]) => (
                  <button key={label} type="button" className={toolBtn} onMouseDown={(e) => e.preventDefault()} onClick={fn}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                {msg && <span className="text-sm text-red-600" role="alert">{msg}</span>}
                <button type="button" className="text-sm text-navy/60 underline" onClick={cancel} disabled={pending}>Cancel</button>
                <button type="button" className={btnPrimary} onClick={save} disabled={pending || !dirty}>
                  {pending ? "Saving…" : p.live ? "Save and update live page" : "Save changes"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {editing && (
        <p className="mt-3 text-sm text-navy/60">
          Click any words in the article below and type. Press Enter for a new paragraph. Save when you&apos;re done.
        </p>
      )}

      <article className="mx-auto max-w-3xl py-10" key={version}>
        <p className="eyebrow text-gold">{p.kicker}</p>
        <h1 ref={titleRef} {...ed} onKeyDown={oneLine} className={`mt-2 font-display text-4xl font-semibold leading-tight text-navy ${ring}`}>
          {p.title}
        </h1>
        {(p.dek || editing) && (
          <p ref={dekRef} {...ed} onKeyDown={oneLine} className={`mt-3 text-lg text-navy/70 ${ring}`}>{p.dek}</p>
        )}
        <p className="mt-3 text-sm text-navy/50">By Mark Scott · {p.readTime}</p>
        {p.lead && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="mt-8 aspect-16/9 w-full rounded-2xl object-cover" src={p.lead} alt="" />
        )}
        <div ref={bodyRef} {...ed} className={`article-body mt-8 ${ring}`} dangerouslySetInnerHTML={{ __html: p.body }} />
        {(faq.length > 0 || editing) && (
          <div ref={faqRef} className="article-body mt-10">
            <h2>Common questions</h2>
            {faq.map(([q, a], i) => (
              <div key={`${version}-${i}-${q}`} data-faq className="mb-4">
                <h3 {...ed} className={ring}>{q}</h3>
                <p {...ed} className={ring}>{a}</p>
                {editing && (
                  <button type="button" className="text-xs text-red-600 underline" onClick={() => { setFaq(readFaq().filter((_, j) => j !== i)); setDirty(true); }}>
                    Remove this question
                  </button>
                )}
              </div>
            ))}
            {editing && (
              <button type="button" className={btnSecondary} onClick={() => { setFaq([...readFaq(), ["New question?", "The answer."]]); setDirty(true); }}>
                Add a question
              </button>
            )}
          </div>
        )}
      </article>
    </>
  );
}
