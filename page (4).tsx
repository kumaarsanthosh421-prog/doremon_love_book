"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  supabase,
  newId,
  Proposal,
  Section,
  Story,
  MAX_PHOTOS_PER_PAGE,
  QuizQuestion,
  GameItem,
} from "@/lib/supabase";
import { ls } from "@/lib/format";
import { downloadPdf } from "@/lib/pdf";
import {
  ensureTwentyPages,
  gameSection,
  letterSection,
  photoSection,
  quizSection,
} from "@/lib/templates";
import { getPageAnim } from "@/lib/animations";
import {
  fetchLocalBookFromServer,
  getLocalBook,
  isLocalId,
  syncLocalBookToServer,
  updateLocalBook,
} from "@/lib/localBooks";

const skeleton = () => <div className="h-40 animate-pulse rounded-2xl bg-bubble-50" />;
const RichEditor = dynamic(() => import("@/components/RichEditor"), { ssr: false, loading: skeleton });
const PhotoPageEditor = dynamic(() => import("@/components/PhotoPageEditor"), { ssr: false, loading: skeleton });
const QuizEditor = dynamic(() => import("@/components/QuizEditor"), { ssr: false, loading: skeleton });
const GameEditor = dynamic(() => import("@/components/GameEditor"), { ssr: false, loading: skeleton });

type Doc = Story & { title: string; sections: Section[]; published: boolean };
type Status = "saved" | "dirty" | "saving" | "offline";
type Tone = "romantic" | "cute" | "tanglish" | "poetic";

const draftKey = (id: string) => `pq:draft:${id}`;
const cacheKey = (id: string) => `pq:proposal:${id}`;

const toDoc = (p: Proposal): Doc => ({
  title: p.title,
  sections: p.sections,
  published: p.published,
  your_name: p.your_name,
  partner_name: p.partner_name,
  your_dob: p.your_dob,
  partner_dob: p.partner_dob,
  met_place: p.met_place,
  met_date: p.met_date,
  anniversary_date: p.anniversary_date,
  anniversary_place: p.anniversary_place,
});

const STATUS_TEXT: Record<Status, string> = {
  saved: "✅ Saved",
  dirty: "✏️ Unsaved changes",
  saving: "⏳ Saving...",
  offline: "📡 Saved on this device, will sync when online",
};

const TONE_LABELS: Array<{ id: Tone; label: string }> = [
  { id: "romantic", label: "💖 Romantic" },
  { id: "cute", label: "🥰 Cute" },
  { id: "tanglish", label: "💙 Tanglish" },
  { id: "poetic", label: "✨ Poetic" },
];

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [doc, setDoc] = useState<Doc | null>(null);
  const [status, setStatus] = useState<Status>("saved");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"story" | number>(0);
  const [showAll, setShowAll] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  // AI Auto-Edit state
  const [tone, setTone] = useState<Tone>("romantic");
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const docRef = useRef<Doc | null>(null);
  const slugRef = useRef("");
  docRef.current = doc;
  slugRef.current = slug;

  useEffect(() => {
    (async () => {
      if (isLocalId(id)) {
        const local = getLocalBook(id) || (await fetchLocalBookFromServer(id));
        if (!local) return setError("Local Love Book not found on this device.");
        // Always mirror to the server store so /p/local-... works in any browser or tab!
        void syncLocalBookToServer(local);
        setSlug(local.slug);
        setDoc(toDoc(local));
        setStatus("saved");
        return;
      }

      const draftRaw = ls.get(draftKey(id));
      const draft = draftRaw ? (JSON.parse(draftRaw) as { doc: Doc; slug: string; at: number }) : null;

      try {
        const { data: sess } = await supabase.auth.getSession();
        if (!sess.session && navigator.onLine) return router.replace("/");
        const { data, error } = await supabase.from("proposals").select("*").eq("id", id).single();
        if (error || !data) throw new Error(error?.message || "Proposal not found");
        const p = data as Proposal;
        const server = toDoc(p);
        setSlug(p.slug);
        ls.set(cacheKey(id), JSON.stringify({ doc: server, slug: p.slug }));
        if (draft && draft.at > new Date(p.updated_at).getTime()) {
          setDoc(draft.doc);
          setStatus("dirty");
        } else {
          setDoc(server);
          ls.remove(draftKey(id));
        }
        return;
      } catch (e) {
        if (draft) {
          setDoc(draft.doc);
          setSlug(draft.slug);
          setStatus("offline");
          return;
        }
        const cachedRaw = ls.get(cacheKey(id));
        if (cachedRaw) {
          const c = JSON.parse(cachedRaw) as { doc: Doc; slug: string };
          setDoc(c.doc);
          setSlug(c.slug);
          setStatus("offline");
          return;
        }
        setError(e instanceof Error ? e.message : "Could not load this proposal");
      }
    })();
  }, [id, router]);

  const save = useCallback(
    async (override?: Partial<Doc>) => {
      if (!docRef.current) return false;
      const current = { ...docRef.current, ...override };
      setStatus("saving");
      setError(null);
      if (isLocalId(id)) {
        const ok = updateLocalBook(id, {
          title: current.title,
          sections: current.sections,
          published: current.published,
          your_name: current.your_name,
          partner_name: current.partner_name,
          your_dob: current.your_dob || null,
          partner_dob: current.partner_dob || null,
          met_place: current.met_place,
          met_date: current.met_date || null,
          anniversary_date: current.anniversary_date || null,
          anniversary_place: current.anniversary_place,
        });
        if (override) setDoc(current);
        setStatus(ok ? "saved" : "dirty");
        if (!ok) setError("Browser storage is full — try removing a few large photos.");
        return ok;
      }
      const { error } = await supabase
        .from("proposals")
        .update({
          title: current.title,
          sections: current.sections,
          published: current.published,
          your_name: current.your_name,
          partner_name: current.partner_name,
          your_dob: current.your_dob || null,
          partner_dob: current.partner_dob || null,
          met_place: current.met_place,
          met_date: current.met_date || null,
          anniversary_date: current.anniversary_date || null,
          anniversary_place: current.anniversary_place,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) {
        if (!navigator.onLine || /fetch|network/i.test(error.message)) {
          setStatus("offline");
        } else {
          setStatus("dirty");
          setError(error.message);
        }
        return false;
      }
      ls.remove(draftKey(id));
      ls.set(cacheKey(id), JSON.stringify({ doc: current, slug: slugRef.current }));
      if (override) setDoc(current);
      setStatus("saved");
      return true;
    },
    [id]
  );

  const edit = (fn: (d: Doc) => Doc) => {
    setDoc((prev) => {
      if (!prev) return prev;
      const next = fn(prev);
      ls.set(draftKey(id), JSON.stringify({ doc: next, slug: slugRef.current, at: Date.now() }));
      return next;
    });
    setStatus("dirty");
  };

  useEffect(() => {
    if (status !== "dirty") return;
    const t = setTimeout(() => {
      if (navigator.onLine) save();
      else setStatus("offline");
    }, 2500);
    return () => clearTimeout(t);
  }, [doc, status, save]);

  useEffect(() => {
    const onOnline = () => {
      if (ls.get(draftKey(id))) save();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [id, save]);

  if (error && !doc)
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div className="card anim-pocket-pop max-w-md space-y-3 p-8">
          <div className="text-5xl">🔔</div>
          <h1 className="font-serif text-2xl">Couldn’t open this Love Book</h1>
          <p className="text-sm text-ink/70">{error}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link href="/" className="btn-primary">
              Go Home 💙
            </Link>
            <Link href="/dashboard" className="btn-ghost">
              All Love Books
            </Link>
          </div>
        </div>
      </main>
    );
  if (!doc)
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <div className="rounded-full border-2 border-bubble-100 bg-white/95 px-6 py-3 text-sm font-extrabold text-bubble-700 shadow-sm">
          💙 Opening your 20-Page Love Book…
        </div>
      </main>
    );

  const setField = <K extends keyof Doc>(key: K, value: Doc[K]) => edit((d) => ({ ...d, [key]: value }));
  const updateSection = (sid: string, patch: Partial<Section>) =>
    edit((d) => ({ ...d, sections: d.sections.map((x) => (x.id === sid ? { ...x, ...patch } : x)) }));
  const move = (index: number, dir: -1 | 1) =>
    edit((d) => {
      const j = index + dir;
      if (j < 0 || j >= d.sections.length) return d;
      const copy = [...d.sections];
      [copy[index], copy[j]] = [copy[j], copy[index]];
      return { ...d, sections: copy };
    });

  // AI Auto-Edit a single page
  async function aiAutoEdit(sec: Section, pageIndex: number) {
    setAiBusyId(sec.id);
    setAiNote(null);
    setError(null);
    try {
      const kind = sec.kind ?? "letter";
      const res = await fetch("/api/ai-write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          heading: sec.heading,
          currentText: sec.html.replace(/<[^>]+>/g, " ").trim(),
          tone,
          gameType: sec.gameType || "likely",
          pageNumber: pageIndex + 1,
          story: {
            your_name: doc?.your_name,
            partner_name: doc?.partner_name,
            met_place: doc?.met_place,
            met_date: doc?.met_date,
            anniversary_place: doc?.anniversary_place,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "AI auto-edit failed");

      if (kind === "letter" && typeof json.html === "string") {
        updateSection(sec.id, { html: json.html });
      } else if (kind === "photos") {
        const mems: string[] = Array.isArray(json.memories) ? json.memories : [];
        const updatedPhotos = (sec.photos ?? []).map((p, idx) => ({
          ...p,
          memory: mems[idx] || p.memory || "A sweet unforgettable memory together 💙",
        }));
        updateSection(sec.id, {
          html: json.subtitle ? `<p>${json.subtitle}</p>` : sec.html,
          photos: updatedPhotos,
        });
      } else if (kind === "quiz" && Array.isArray(json.quiz)) {
        const nextQuiz: QuizQuestion[] = json.quiz.map(
          (q: { question: string; options: string[]; correctIndex: number; note?: string }) => ({
            id: newId(),
            question: q.question,
            options: q.options.slice(0, 4),
            correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex) || 0)),
            note: q.note || "",
          })
        );
        updateSection(sec.id, { quiz: nextQuiz });
      } else if (kind === "game" && Array.isArray(json.gameItems)) {
        const nextItems: GameItem[] = json.gameItems.map(
          (it: { prompt: string; kind?: GameItem["kind"] }) => ({
            id: newId(),
            prompt: it.prompt,
            kind: it.kind || (sec.gameType === "likely" ? "likely" : "truth"),
          })
        );
        updateSection(sec.id, { gameItems: nextItems });
      }

      const engine =
        json.provider === "gemini"
          ? "Gemini AI"
          : json.provider === "openai"
          ? "OpenAI"
          : json.provider === "groq"
          ? "Groq AI"
          : "Smart Love AI";
      setAiNote(`✨ Page ${pageIndex + 1} auto-edited with ${engine} (${tone})!`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not run AI auto-edit");
    } finally {
      setAiBusyId(null);
    }
  }

  const letterCount = doc.sections.filter((s) => (s.kind ?? "letter") === "letter").length;
  const photoCount = doc.sections.filter((s) => s.kind === "photos").length;
  const quizCount = doc.sections.filter((s) => s.kind === "quiz").length;
  const gameCount = doc.sections.filter((s) => s.kind === "game").length;
  const needsUpgrade = letterCount < 7 || photoCount < 8 || quizCount < 3 || gameCount < 2;

  const shareUrl = typeof window !== "undefined" && slug ? `${window.location.origin}/p/${slug}` : "";

  const goTab = (tab: "story" | number) => {
    setShowAll(false);
    setActiveTab(tab);
    setAnimKey((k) => k + 1);
  };

  const badgeForSection = (s: Section) => {
    if (s.kind === "photos") return { icon: "📸", label: `Photos (${s.photos?.length ?? 0}/${MAX_PHOTOS_PER_PAGE})`, cls: "bg-bubble-100 text-bubble-700" };
    if (s.kind === "quiz") return { icon: "🎯", label: `Quiz (${s.quiz?.length ?? 0} Qs)`, cls: "bg-emerald-100 text-emerald-800" };
    if (s.kind === "game") return { icon: "🎮", label: s.gameType === "wheel" ? "Spin Wheel" : "Likely Game", cls: "bg-pink-100 text-pink-800" };
    return { icon: "💌", label: "Love Letter", cls: "bg-bell-400/50 text-ink" };
  };

  const text = (key: keyof Story, label: string, placeholder: string) => (
    <label className="block text-sm font-bold">
      {label}
      <input
        className="input mt-1 font-normal"
        placeholder={placeholder}
        value={(doc[key] as string) ?? ""}
        onChange={(e) => setField(key, e.target.value as never)}
      />
    </label>
  );
  const date = (key: keyof Story, label: string) => (
    <label className="block text-sm font-bold">
      {label}
      <input
        type="date"
        className="input mt-1 font-normal"
        value={(doc[key] as string | null) ?? ""}
        onChange={(e) => setField(key, (e.target.value || null) as never)}
      />
    </label>
  );

  const renderSectionCard = (sec: Section, i: number, animated: boolean) => {
    const kind = sec.kind ?? "letter";
    const anim = getPageAnim(i);
    const badge = badgeForSection(sec);
    const isAiBusy = aiBusyId === sec.id;

    return (
      <section
        key={animated ? `${sec.id}-${animKey}` : sec.id}
        className={`card ${animated ? anim.className : ""}`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${badge.cls}`}>
              Page {i + 1} · {badge.icon} {badge.label}
            </span>
            <span className="rounded-full bg-bubble-50 px-2.5 py-0.5 text-[11px] font-bold text-bubble-700">
              {anim.emoji} {anim.label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isAiBusy}
              onClick={() => aiAutoEdit(sec, i)}
              className="btn-bell !px-3 !py-1 text-xs"
              title="Auto-write or improve this page with AI"
            >
              {isAiBusy ? "⏳ Writing..." : "✨ AI Auto-Edit"}
            </button>
            {animated && (
              <button
                type="button"
                className="btn-ghost !px-3 !py-1 text-xs"
                onClick={() => setAnimKey((k) => k + 1)}
              >
                Replay
              </button>
            )}
            <button type="button" className="btn-ghost !px-2.5 !py-1" onClick={() => move(i, -1)} disabled={i === 0} title="Move up">
              ↑
            </button>
            <button type="button" className="btn-ghost !px-2.5 !py-1" onClick={() => move(i, 1)} disabled={i === doc.sections.length - 1} title="Move down">
              ↓
            </button>
            <button
              type="button"
              className="btn-ghost !px-2.5 !py-1 text-heart-600"
              onClick={() => {
                if (!confirm("Delete this page?")) return;
                edit((d) => ({ ...d, sections: d.sections.filter((x) => x.id !== sec.id) }));
                setActiveTab((prev) =>
                  typeof prev === "number" ? Math.max(0, Math.min(prev, doc.sections.length - 2)) : prev
                );
              }}
              title="Delete page"
            >
              ✕
            </button>
          </div>
        </div>

        <input
          className="mb-3 w-full bg-transparent font-serif text-2xl outline-none placeholder:text-ink/30"
          value={sec.heading}
          onChange={(e) => updateSection(sec.id, { heading: e.target.value })}
          placeholder="Page heading"
        />

        {kind === "photos" ? (
          <div className="space-y-4">
            <input
              className="input text-sm"
              placeholder="Optional short note / subtitle for this photo page..."
              value={sec.html.replace(/<[^>]+>/g, "")}
              onChange={(e) =>
                updateSection(sec.id, { html: e.target.value ? `<p>${e.target.value}</p>` : "<p></p>" })
              }
            />
            <PhotoPageEditor
              photos={sec.photos ?? []}
              onChange={(nextPhotos) => updateSection(sec.id, { photos: nextPhotos })}
            />
          </div>
        ) : kind === "quiz" ? (
          <div className="space-y-4">
            <input
              className="input text-sm"
              placeholder="Short intro line for this quiz page..."
              value={sec.html.replace(/<[^>]+>/g, "")}
              onChange={(e) =>
                updateSection(sec.id, { html: e.target.value ? `<p>${e.target.value}</p>` : "<p></p>" })
              }
            />
            <QuizEditor
              questions={sec.quiz ?? []}
              onChange={(quiz) => updateSection(sec.id, { quiz })}
            />
          </div>
        ) : kind === "game" ? (
          <div className="space-y-4">
            <input
              className="input text-sm"
              placeholder="Short intro line for this couples game..."
              value={sec.html.replace(/<[^>]+>/g, "")}
              onChange={(e) =>
                updateSection(sec.id, { html: e.target.value ? `<p>${e.target.value}</p>` : "<p></p>" })
              }
            />
            <GameEditor
              gameType={sec.gameType || "likely"}
              items={sec.gameItems ?? []}
              onTypeChange={(gameType) => updateSection(sec.id, { gameType })}
              onItemsChange={(gameItems) => updateSection(sec.id, { gameItems })}
            />
          </div>
        ) : (
          <RichEditor
            key={`${sec.id}-${sec.html.length}`}
            value={sec.html}
            onChange={(html) => updateSection(sec.id, { html })}
          />
        )}
      </section>
    );
  };

  const safeActiveIndex =
    typeof activeTab === "number" && doc.sections.length > 0
      ? Math.min(activeTab, doc.sections.length - 1)
      : null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="rounded-full bg-white/95 px-4 py-1.5 text-sm font-bold text-bubble-700 shadow-sm hover:bg-white">
          ← All Love Books
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink/70">
            {STATUS_TEXT[status]}
          </span>
          <button className="btn-ghost" onClick={() => save()} disabled={status === "saving"}>
            Save
          </button>
          <button
            className="btn-ghost"
            disabled={!slug}
            onClick={async () => {
              if (!(await save())) return;
              const { data } = await supabase.auth.getSession();
              if (!(await downloadPdf(slug, data.session?.access_token))) {
                window.open(`/p/${slug}?print=1`, "_blank");
              }
            }}
          >
            PDF
          </button>
          <button
            className="btn-primary"
            onClick={() => save({ published: !doc.published })}
            disabled={status === "saving"}
          >
            {doc.published ? "Unpublish" : "Publish"}
          </button>
        </div>
      </div>

      {error && <p className="mb-4 rounded-2xl bg-white p-3 text-sm font-semibold text-heart-600">{error}</p>}
      {aiNote && (
        <p className="anim-pop-badge mb-4 rounded-2xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 sm:text-sm">
          {aiNote}
        </p>
      )}

      {doc.published && shareUrl && (
        <div className="anim-pop-badge mb-5 rounded-2xl border-2 border-bell-400/70 bg-bell-400/25 p-3 text-sm">
          🔗 Your magic link:{" "}
          <a className="break-all font-bold underline" href={shareUrl} target="_blank" rel="noreferrer">
            {shareUrl}
          </a>
        </div>
      )}

      {needsUpgrade && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bubble-300 bg-white/95 p-4 shadow-sm">
          <div className="text-sm">
            <strong>Upgrade to the full 20-Page Doraemon Love Book!</strong>
            <p className="text-ink/70">
              Currently: {letterCount} letters · {photoCount} photos · {quizCount} quizzes ·{" "}
              {gameCount} games. Auto-fill all 20 pages in 1 click without losing your edits!
            </p>
          </div>
          <button
            type="button"
            className="btn-bell"
            onClick={() => {
              edit((d) => ({ ...d, sections: ensureTwentyPages(d.sections) }));
              goTab(0);
            }}
          >
            ✨ Auto-fill 20 Pages
          </button>
        </div>
      )}

      {/* AI Tone Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-bubble-100 bg-white/90 px-4 py-2.5">
        <span className="text-xs font-extrabold text-bubble-700">🤖 AI Auto-Edit Style:</span>
        <div className="flex flex-wrap gap-1.5">
          {TONE_LABELS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTone(t.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                tone === t.id ? "bg-bubble-500 text-white shadow-sm" : "bg-bubble-50 text-ink/75 hover:bg-bubble-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <input
        className="mb-5 w-full bg-transparent font-serif text-3xl outline-none placeholder:text-ink/30 sm:text-4xl"
        value={doc.title}
        onChange={(e) => setField("title", e.target.value)}
        placeholder="Proposal title"
      />

      {/* Page-by-page Storybook Navigator */}
      <nav className="card mb-6 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold uppercase tracking-wide text-bubble-700">
            📖 {doc.sections.length} Pages ({letterCount} Letters · {photoCount} Photos · {quizCount} Quiz · {gameCount} Games)
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                showAll ? "bg-bubble-500 text-white" : "bg-bubble-50 text-bubble-700"
              }`}
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? "Single View" : "All Pages"}
            </button>
            <button
              type="button"
              className="rounded-full bg-bell-400/50 px-2.5 py-1 text-xs font-bold text-ink"
              onClick={() => {
                const i = doc.sections.length;
                edit((d) => ({ ...d, sections: [...d.sections, letterSection(`Page ${i + 1} · Love Letter 💌`)] }));
                goTab(i);
              }}
            >
              + Letter
            </button>
            <button
              type="button"
              className="rounded-full bg-bubble-100 px-2.5 py-1 text-xs font-bold text-bubble-700"
              onClick={() => {
                const i = doc.sections.length;
                edit((d) => ({ ...d, sections: [...d.sections, photoSection(`Page ${i + 1} · Photo Memories 📸`)] }));
                goTab(i);
              }}
            >
              + Photo
            </button>
            <button
              type="button"
              className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800"
              onClick={() => {
                const i = doc.sections.length;
                edit((d) => ({ ...d, sections: [...d.sections, quizSection(`Page ${i + 1} · Love Quiz 🎯`)] }));
                goTab(i);
              }}
            >
              + Quiz
            </button>
            <button
              type="button"
              className="rounded-full bg-pink-100 px-2.5 py-1 text-xs font-bold text-pink-800"
              onClick={() => {
                const i = doc.sections.length;
                edit((d) => ({ ...d, sections: [...d.sections, gameSection(`Page ${i + 1} · Couples Game 🎮`, "wheel")] }));
                goTab(i);
              }}
            >
              + Game
            </button>
          </div>
        </div>

        <div className="page-strip flex gap-1.5 overflow-x-auto pb-1.5">
          <button
            type="button"
            onClick={() => goTab("story")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              !showAll && activeTab === "story"
                ? "bg-heart-500 text-white shadow-sm"
                : "border border-bubble-100 bg-white text-ink"
            }`}
          >
            💞 Story
          </button>

          {doc.sections.map((s, idx) => {
            const active = !showAll && activeTab === idx;
            const b = badgeForSection(s);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTab(idx)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  active ? "bg-bubble-500 text-white shadow-sm" : `border border-bubble-100 ${b.cls}`
                }`}
              >
                {b.icon} P{idx + 1}
              </button>
            );
          })}
        </div>
      </nav>

      {showAll ? (
        <div className="space-y-6">
          <section className="card">
            <h2 className="mb-1 font-serif text-xl">💞 Our story</h2>
            <p className="mb-4 text-xs text-ink/60">Shown on your cover page and used by AI Auto-Edit.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {text("your_name", "Your name", "e.g. Santhosh")}
              {text("partner_name", "Partner’s name", "e.g. Priya")}
              {date("your_dob", "🎂 Your date of birth")}
              {date("partner_dob", "🎂 Partner’s date of birth")}
              {text("met_place", "📍 Place we met", "e.g. Madurai Meenakshi Temple")}
              {date("met_date", "📅 Date we met")}
              {text("anniversary_place", "💍 Anniversary place", "e.g. Kodaikanal")}
              {date("anniversary_date", "💍 Anniversary date")}
            </div>
          </section>
          {doc.sections.map((sec, i) => renderSectionCard(sec, i, false))}
        </div>
      ) : activeTab === "story" ? (
        <section key={`story-${animKey}`} className="card anim-pocket-pop">
          <h2 className="mb-1 font-serif text-2xl">💞 Our story (Cover Page)</h2>
          <p className="mb-4 text-xs text-ink/60">
            Fill your names &amp; places so AI Auto-Edit personalizes every letter, quiz, and game!
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {text("your_name", "Your name", "e.g. Santhosh")}
            {text("partner_name", "Partner’s name", "e.g. Priya")}
            {date("your_dob", "🎂 Your date of birth")}
            {date("partner_dob", "🎂 Partner’s date of birth")}
            {text("met_place", "📍 Place we met", "e.g. Madurai Meenakshi Temple")}
            {date("met_date", "📅 Date we met")}
            {text("anniversary_place", "💍 Anniversary place", "e.g. Kodaikanal")}
            {date("anniversary_date", "💍 Anniversary date")}
          </div>
          {doc.sections.length > 0 && (
            <div className="mt-6 flex justify-end">
              <button type="button" className="btn-primary" onClick={() => goTab(0)}>
                Start Writing Page 1 →
              </button>
            </div>
          )}
        </section>
      ) : safeActiveIndex !== null ? (
        <div className="space-y-4">
          {renderSectionCard(doc.sections[safeActiveIndex], safeActiveIndex, true)}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => (safeActiveIndex === 0 ? goTab("story") : goTab(safeActiveIndex - 1))}
            >
              ← {safeActiveIndex === 0 ? "Our Story" : `Page ${safeActiveIndex}`}
            </button>
            <span className="text-xs font-bold text-ink/60">
              Page {safeActiveIndex + 1} / {doc.sections.length}
            </span>
            <button
              type="button"
              className="btn-primary"
              disabled={safeActiveIndex === doc.sections.length - 1}
              onClick={() => goTab(safeActiveIndex + 1)}
            >
              Page {safeActiveIndex + 2} →
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
