"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, newSlug, Proposal, ProposalResponse, emptyStory } from "@/lib/supabase";
import { templates } from "@/lib/templates";
import { ls } from "@/lib/format";
import { getPageAnim } from "@/lib/animations";
import {
  createLocalBook,
  deleteLocalBook,
  isLocalMode,
  listLocalBooksSynced,
  setLocalMode,
} from "@/lib/localBooks";

type Item = Pick<Proposal, "id" | "slug" | "title" | "published" | "updated_at">;
type Row = Item & { responses: ProposalResponse[] };

const CACHE = "pq:dashboard";

export default function Dashboard() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);

  const load = useCallback(async () => {
    const showCache = () => {
      const raw = ls.get(CACHE);
      if (!raw) return false;
      try {
        setRows(JSON.parse(raw) as Row[]);
        setFromCache(true);
        return true;
      } catch {
        return false;
      }
    };

    try {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        if (isLocalMode()) {
          const locals = await listLocalBooksSynced();
          setRows(locals.map((b) => ({ id: b.id, slug: b.slug, title: b.title, published: b.published, updated_at: b.updated_at, responses: [] })));
          setLocalOnly(true);
          setFromCache(false);
          setError(null);
          return setLoading(false);
        }
        if (!navigator.onLine && showCache()) return setLoading(false);
        return router.replace("/");
      }
      setLocalOnly(false);
      setLocalMode(false);
      const { data: props, error: e1 } = await supabase
        .from("proposals")
        .select("id,slug,title,published,updated_at")
        .order("updated_at", { ascending: false });
      if (e1) throw e1;
      const { data: resps } = await supabase
        .from("responses")
        .select("id,proposal_id,answer,name,signature,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      const merged = ((props as Item[]) || []).map((p) => ({
        ...p,
        responses: ((resps as ProposalResponse[]) || []).filter((r) => r.proposal_id === p.id),
      }));
      setRows(merged);
      setFromCache(false);
      setError(null);
      ls.set(CACHE, JSON.stringify(merged));
    } catch (e) {
      if (!showCache()) setError(e instanceof Error ? e.message : "Could not load proposals");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
    window.addEventListener("online", load);
    return () => window.removeEventListener("online", load);
  }, [load]);

  async function create(templateId: string) {
    const t = templates.find((x) => x.id === templateId)!;
    if (localOnly) {
      const book = createLocalBook(t.title, t.build());
      return router.push(`/editor/${book.id}`);
    }
    // Retry if a generated link is already taken (unique constraint on slug)
    for (let i = 0; i < 5; i++) {
      const { data, error } = await supabase
        .from("proposals")
        .insert({ slug: newSlug(), title: t.title, sections: t.build(), ...emptyStory })
        .select("id")
        .single();
      if (!error) return router.push(`/editor/${data.id}`);
      if (error.code !== "23505") return setError(error.message);
    }
    setError("Could not create a unique link. Please try again.");
  }

  async function remove(id: string) {
    if (!confirm("Delete this proposal and its responses?")) return;
    if (localOnly) {
      deleteLocalBook(id);
      return load();
    }
    await supabase.from("proposals").delete().eq("id", id);
    load();
  }

  async function copyLink(slug: string) {
    await navigator.clipboard.writeText(`${window.location.origin}/p/${slug}`);
    alert("Link copied! 💙");
  }

  async function logout() {
    setLocalMode(false);
    await supabase.auth.signOut();
    ls.remove(CACHE);
    router.replace("/");
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="anim-copter-float mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl">💙 Your Love Books</h1>
        <div className="flex gap-2">
          <button className="btn-primary" onClick={() => setPicking(true)}>
            + New proposal
          </button>
          <button className="btn-ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      {localOnly && (
        <p className="mb-4 rounded-2xl border-2 border-bell-400/60 bg-bell-400/20 p-3 text-xs font-semibold sm:text-sm">
          💾 <strong>Device Mode (No Rate Limits):</strong> Your Love Books are saved right on this
          browser. Sign in with Supabase to publish shareable online links for others.
        </p>
      )}
      {fromCache && (
        <p className="mb-4 rounded-2xl bg-bell-400/30 p-3 text-sm font-semibold">
          📡 Showing the last saved list from this device.
        </p>
      )}
      {error && <p className="mb-4 rounded-2xl bg-white p-3 text-sm font-semibold text-heart-600">{error}</p>}

      {picking && (
        <section className="card anim-door-swing mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl">Choose a template ✨</h2>
            <button className="text-sm underline" onClick={() => setPicking(false)}>
              Cancel
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => create(t.id)}
                className={`rounded-2xl border-2 p-4 text-left transition hover:-translate-y-0.5 hover:border-bubble-500 hover:bg-bubble-50 ${
                  t.id === "lovebook20" ? "border-bell-400 bg-bell-400/15" : "border-bubble-100 bg-white"
                }`}
              >
                <div className="font-bold">{t.name}</div>
                <div className="mt-1 text-sm text-ink/70">{t.description}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {loading ? (
        <div className="card p-8 text-center text-sm font-bold text-bubble-700">
          💙 Loading your Love Books…
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-bubble-300 bg-white/70 p-10 text-center text-ink/60">
          No proposals yet. Click “New proposal” to start ☁️
        </p>
      ) : (
        <ul className="space-y-4">
          {rows.map((p, idx) => (
            <li
              key={p.id}
              className={`card ${getPageAnim(idx).className}`}
              style={{ animationDelay: `${Math.min(idx * 90, 450)}ms` }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/editor/${p.id}`} className="font-serif text-xl hover:underline">
                    {p.title}
                  </Link>
                  <div className="mt-1 text-sm text-ink/60">
                    {p.published ? "🟢 Published" : "📝 Draft"} · updated{" "}
                    {new Date(p.updated_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/editor/${p.id}`} className="btn-ghost">
                    Edit
                  </Link>
                  {p.published && (
                    <button className="btn-ghost" onClick={() => copyLink(p.slug)}>
                      Copy link
                    </button>
                  )}
                  <button className="btn-ghost" onClick={() => remove(p.id)}>
                    Delete
                  </button>
                </div>
              </div>
              {p.responses.map((r) => (
                <div key={r.id} className="mt-3 flex items-center gap-3 rounded-2xl bg-bubble-50 p-3">
                  <span className="text-2xl">{r.answer === "yes" ? "💍" : "💭"}</span>
                  <div className="text-sm">
                    <strong>{r.name}</strong> said{" "}
                    <strong>{r.answer === "yes" ? "YES!" : "“I need some time”"}</strong> on{" "}
                    {new Date(r.created_at).toLocaleString()}
                  </div>
                  {r.signature && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.signature} alt="signature" className="ml-auto h-10" />
                  )}
                </div>
              ))}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
