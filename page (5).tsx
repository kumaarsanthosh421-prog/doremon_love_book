"use client";

import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, useSearchParams } from "next/navigation";
import DOMPurify from "dompurify";
import { supabase, Proposal, PhotoMemory, Section } from "@/lib/supabase";
import { fmtDate, daysSince, ls } from "@/lib/format";
import { downloadPdf } from "@/lib/pdf";
import { getPageAnim } from "@/lib/animations";
import { fetchLocalBookFromServer, getLocalBook, isLocalId } from "@/lib/localBooks";
import Signature from "@/components/Signature";

const QuizPlayer = dynamic(() => import("@/components/QuizPlayer"), { ssr: false });
const GamePlayer = dynamic(() => import("@/components/GamePlayer"), { ssr: false });

export default function Page() {
  return (
    <Suspense fallback={<main className="p-10 text-center font-bold">Loading...</main>}>
      <PublicProposal />
    </Suspense>
  );
}

const cacheKey = (slug: string) => `pq:pub:${slug}`;
const POLAROID_TILTS = ["-rotate-1", "rotate-1", "rotate-[0.7deg]", "-rotate-[0.8deg]"];

function PhotoGrid({
  photos,
  onSelect,
}: {
  photos: PhotoMemory[];
  onSelect?: (p: PhotoMemory) => void;
}) {
  if (!photos.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-bubble-300 bg-bubble-50/70 p-8 text-center text-sm text-ink/60">
        No photos added to this page yet 📸
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {photos.slice(0, 4).map((photo, idx) => (
        <figure
          key={photo.id}
          className={`polaroid ${POLAROID_TILTS[idx % POLAROID_TILTS.length]} flex flex-col gap-3`}
        >
          <button
            type="button"
            onClick={() => onSelect?.(photo)}
            className="group relative block overflow-hidden rounded-xl bg-bubble-50 text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.dataUrl}
              loading="lazy"
              alt={photo.memory || `Memory ${idx + 1}`}
              className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-bubble-700 shadow-sm">
              Photo {idx + 1}
            </span>
          </button>
          <figcaption className="min-h-[56px] rounded-xl bg-bubble-50/75 p-3 text-sm leading-relaxed text-ink">
            {photo.memory?.trim() ? (
              <p className="whitespace-pre-wrap">{photo.memory}</p>
            ) : (
              <p className="italic text-ink/45">A sweet unspoken memory 💙</p>
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function PublicProposal() {
  const { slug } = useParams<{ slug: string }>();
  const search = useSearchParams();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);
  const [animNonce, setAnimNonce] = useState(0);
  const [lightbox, setLightbox] = useState<PhotoMemory | null>(null);

  const [name, setName] = useState("");
  const [signature, setSignature] = useState<string | null>(null);
  const [answer, setAnswer] = useState<"yes" | "later" | null>(null);
  const [done, setDone] = useState<"yes" | "later" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const clean = (p: Proposal): Proposal => ({
        ...p,
        sections: p.sections.map((s) => ({ ...s, html: DOMPurify.sanitize(s.html) })),
      });
      if (isLocalId(slug)) {
        const local = (await fetchLocalBookFromServer(slug)) || getLocalBook(slug);
        if (!local) return setNotFound(true);
        return setProposal(clean(local));
      }
      try {
        const { data, error } = await supabase.from("proposals").select("*").eq("slug", slug).maybeSingle();
        if (error) throw error;
        if (!data) {
          ls.remove(cacheKey(slug));
          return setNotFound(true);
        }
        const p = clean(data as Proposal);
        setProposal(p);
        ls.set(cacheKey(slug), JSON.stringify(p));
      } catch {
        const raw = ls.get(cacheKey(slug));
        if (raw) setProposal(JSON.parse(raw) as Proposal);
        else setNotFound(true);
      }
    })();
  }, [slug]);

  useEffect(() => {
    if (proposal && search.get("print") === "1") {
      const t = setTimeout(() => window.print(), 600);
      return () => clearTimeout(t);
    }
  }, [proposal, search]);

  const totalSteps = proposal ? proposal.sections.length + 2 : 0;

  useEffect(() => {
    if (!proposal || lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") {
        setPageIdx((p) => Math.min(totalSteps - 1, p + 1));
        setAnimNonce((n) => n + 1);
      } else if (e.key === "ArrowLeft") {
        setPageIdx((p) => Math.max(0, p - 1));
        setAnimNonce((n) => n + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [proposal, totalSteps, lightbox]);

  const goTo = (next: number) => {
    setPageIdx(next);
    setAnimNonce((n) => n + 1);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  async function respond() {
    if (!proposal || !answer) return;
    if (!name.trim()) return setError("Please type your name.");
    if (answer === "yes" && !signature) return setError("Please add your signature.");
    setBusy(true);
    setError(null);
    if (isLocalId(proposal.id)) {
      setBusy(false);
      setDone(answer);
      return;
    }
    const { error } = await supabase.from("responses").insert({
      proposal_id: proposal.id,
      answer,
      name: name.trim(),
      signature,
    });
    setBusy(false);
    if (error) {
      return setError(
        navigator.onLine
          ? "Could not send your answer. Please try again."
          : "You are offline. Please connect to the internet and press send again."
      );
    }
    setDone(answer);
  }

  if (notFound)
    return (
      <main className="grid min-h-screen place-items-center p-10 text-center">
        <div className="card anim-pocket-pop max-w-md space-y-3 p-8">
          <div className="text-5xl">☁️</div>
          <h1 className="font-serif text-3xl">This proposal isn’t available</h1>
          <p className="text-sm text-ink/60">
            The link may be wrong, unpublished, or created inside a different browser session.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <a href="/" className="btn-primary">
              Open Doraemon Love Book 💙
            </a>
          </div>
        </div>
      </main>
    );
  if (!proposal) return <main className="p-10 text-center font-bold">Opening your love book… 💙</main>;

  const days = daysSince(proposal.met_date);
  const hasNames = proposal.your_name || proposal.partner_name;
  const hasStory =
    proposal.met_place || proposal.met_date || proposal.anniversary_date || proposal.anniversary_place ||
    proposal.your_dob || proposal.partner_dob;

  const activeSection: Section | null =
    pageIdx >= 1 && pageIdx <= proposal.sections.length ? proposal.sections[pageIdx - 1] : null;
  const isCover = pageIdx === 0;
  const isAnswer = pageIdx === proposal.sections.length + 1;
  const activeAnim = activeSection ? getPageAnim(pageIdx - 1) : null;

  const iconFor = (s: Section) => {
    if (s.kind === "photos") return "📸";
    if (s.kind === "quiz") return "🎯";
    if (s.kind === "game") return "🎮";
    return "💌";
  };

  const labelFor = (s: Section) => {
    if (s.kind === "photos") return "📸 Photo Memories";
    if (s.kind === "quiz") return "🎯 Love Quiz";
    if (s.kind === "game") return s.gameType === "wheel" ? "🎡 Spin Wheel Game" : "🎮 Couples Game";
    return "💌 Love Letter";
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="no-print mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-white/95 px-3.5 py-1 text-xs font-extrabold text-bubble-700 shadow-sm">
            💙 {proposal.title}
          </span>
          <div className="flex items-center gap-2">
            <button
              className="btn-ghost !px-3.5 !py-1.5 text-xs"
              onClick={() => setAnimNonce((n) => n + 1)}
            >
              ✨ Replay Pop-up
            </button>
            <button
              className="btn-ghost !px-3.5 !py-1.5 text-xs"
              onClick={async () => {
                if (!(await downloadPdf(slug))) window.print();
              }}
            >
              ⬇️ PDF
            </button>
          </div>
        </div>

        <nav className="page-strip flex gap-1.5 overflow-x-auto rounded-full border-2 border-bubble-100 bg-white/95 p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => goTo(0)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
              isCover ? "bg-bubble-500 text-white" : "text-ink/75 hover:bg-bubble-50"
            }`}
          >
            📘 Cover
          </button>
          {proposal.sections.map((s, i) => {
            const active = pageIdx === i + 1;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i + 1)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  active ? "bg-bubble-500 text-white shadow-sm" : "text-ink/75 hover:bg-bubble-50"
                }`}
              >
                {iconFor(s)} {i + 1}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => goTo(proposal.sections.length + 1)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
              isAnswer ? "bg-heart-500 text-white" : "text-heart-600 hover:bg-heart-500/10"
            }`}
          >
            💍 Answer
          </button>
        </nav>
      </div>

      {/* Interactive single-page storybook */}
      <div className="no-print">
        {isCover && (
          <section key={`cover-${animNonce}`} className="card anim-pocket-pop p-7 text-center sm:p-10">
            <p className="anim-pop-badge mb-3 inline-flex items-center gap-2 rounded-full bg-bell-400/40 px-4 py-1 text-xs font-extrabold text-ink">
              🔔 Open with love · Doraemon 20-Page Edition
            </p>
            <h1 className="font-serif text-4xl leading-tight md:text-5xl">{proposal.title}</h1>
            {hasNames && (
              <p className="mt-3 text-xl font-bold text-bubble-700">
                {proposal.your_name || "…"} <span className="text-heart-500">♥</span>{" "}
                {proposal.partner_name || "…"}
              </p>
            )}

            {hasStory && (
              <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">
                {(proposal.your_dob || proposal.partner_dob) && (
                  <div className="rounded-2xl bg-bubble-50 p-4">
                    <div className="text-2xl">🎂</div>
                    <h2 className="text-xs uppercase tracking-wide text-ink/60">Birthdays</h2>
                    {proposal.your_dob && (
                      <p className="mt-1 text-sm">
                        <strong>{proposal.your_name || "Me"}</strong>: {fmtDate(proposal.your_dob)}
                      </p>
                    )}
                    {proposal.partner_dob && (
                      <p className="text-sm">
                        <strong>{proposal.partner_name || "You"}</strong>: {fmtDate(proposal.partner_dob)}
                      </p>
                    )}
                  </div>
                )}
                {(proposal.met_place || proposal.met_date) && (
                  <div className="rounded-2xl bg-bubble-50 p-4">
                    <div className="text-2xl">📍</div>
                    <h2 className="text-xs uppercase tracking-wide text-ink/60">The day we met</h2>
                    {proposal.met_place && <p className="mt-1 text-sm font-bold">{proposal.met_place}</p>}
                    {proposal.met_date && <p className="text-sm">{fmtDate(proposal.met_date)}</p>}
                    {days !== null && days > 0 && (
                      <p className="mt-1 text-xs font-bold text-heart-600">
                        💞 {days.toLocaleString()} days since we met
                      </p>
                    )}
                  </div>
                )}
                {(proposal.anniversary_date || proposal.anniversary_place) && (
                  <div className="rounded-2xl bg-bell-400/25 p-4 sm:col-span-2">
                    <div className="text-2xl">💍</div>
                    <h2 className="text-xs uppercase tracking-wide text-ink/60">Our anniversary</h2>
                    {proposal.anniversary_place && (
                      <p className="mt-1 text-sm font-bold">{proposal.anniversary_place}</p>
                    )}
                    {proposal.anniversary_date && (
                      <p className="text-sm">{fmtDate(proposal.anniversary_date)}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <p className="mt-6 text-sm text-ink/65">
              {proposal.sections.length} magical pages waiting inside — love letters, photos,
              quizzes, couples games &amp; unique pop-up animations!
            </p>
            <button
              type="button"
              className="btn-primary mt-5 px-8 py-3 text-base"
              onClick={() => goTo(1)}
            >
              Open Page 1 ✨ →
            </button>
          </section>
        )}

        {activeSection && activeAnim && (
          <section
            key={`page-${activeSection.id}-${animNonce}`}
            className={`card ${activeAnim.className} p-5 sm:p-9`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-bell-400/45 px-3.5 py-1 text-xs font-extrabold text-ink">
                {labelFor(activeSection)} · Page {pageIdx} of {proposal.sections.length}
              </span>
              <span className="anim-pop-badge rounded-full bg-bubble-50 px-3 py-1 text-xs font-bold text-bubble-700">
                {activeAnim.emoji} {activeAnim.label}
              </span>
            </div>

            <h2 className="mb-4 font-serif text-2xl text-bubble-700 sm:text-3xl">
              {activeSection.heading}
            </h2>

            {activeSection.html && activeSection.html !== "<p></p>" && (
              <div
                className="rich mb-5 text-base sm:text-lg"
                dangerouslySetInnerHTML={{ __html: activeSection.html }}
              />
            )}

            {activeSection.kind === "photos" && (
              <PhotoGrid photos={activeSection.photos ?? []} onSelect={setLightbox} />
            )}

            {activeSection.kind === "quiz" && (
              <QuizPlayer key={activeSection.id} questions={activeSection.quiz ?? []} />
            )}

            {activeSection.kind === "game" && (
              <GamePlayer
                key={activeSection.id}
                gameType={activeSection.gameType || "likely"}
                items={activeSection.gameItems ?? []}
                yourName={proposal.your_name}
                partnerName={proposal.partner_name}
              />
            )}
          </section>
        )}

        {isAnswer && (
          <section key={`answer-${animNonce}`} className="card anim-confetti-pop p-7 sm:p-10">
            {done ? (
              <div className="text-center">
                <div className="text-6xl">{done === "yes" ? "💍" : "💭"}</div>
                <h2 className="mt-3 font-serif text-3xl">
                  {done === "yes" ? "Your answer has been sent! 💙" : "Thank you for being honest."}
                </h2>
                <p className="mt-2 text-ink/65">
                  {done === "yes"
                    ? "They’re going to be the happiest person in the world!"
                    : "Take all the time you need."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl">💍</div>
                  <h2 className="mt-1 font-serif text-3xl">Your answer</h2>
                  <p className="mt-1 text-sm text-ink/65">
                    After reading every letter, photo, quiz &amp; game… what do you say?
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    className={`flex-1 py-3 text-base ${answer === "yes" ? "btn-heart" : "btn-ghost"}`}
                    onClick={() => setAnswer("yes")}
                  >
                    Yes! 💍
                  </button>
                  <button
                    className={`flex-1 py-3 text-base ${answer === "later" ? "btn-primary" : "btn-ghost"}`}
                    onClick={() => setAnswer("later")}
                  >
                    I need some time
                  </button>
                </div>
                {answer && (
                  <>
                    <input
                      className="input"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    {answer === "yes" && <Signature onChange={setSignature} />}
                    {error && <p className="text-sm font-semibold text-heart-600">{error}</p>}
                    <button className="btn-primary w-full py-3" onClick={respond} disabled={busy}>
                      {busy ? "Sending..." : "Send my answer 💙"}
                    </button>
                  </>
                )}
              </div>
            )}
          </section>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            className="btn-ghost"
            disabled={pageIdx === 0}
            onClick={() => goTo(Math.max(0, pageIdx - 1))}
          >
            ← Back
          </button>
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-ink/70">
            {isCover
              ? "Cover"
              : isAnswer
              ? "Final Page"
              : `Page ${pageIdx} / ${proposal.sections.length}`}
          </span>
          <button
            type="button"
            className={pageIdx === proposal.sections.length ? "btn-heart" : "btn-primary"}
            disabled={isAnswer}
            onClick={() => goTo(Math.min(totalSteps - 1, pageIdx + 1))}
          >
            {pageIdx === proposal.sections.length ? "Answer 💍 →" : "Next Page →"}
          </button>
        </div>
      </div>

      {/* Print-only complete book */}
      <div className="print-only hidden space-y-8">
        <div className="print-break py-10 text-center">
          <h1 className="font-serif text-4xl">{proposal.title}</h1>
          {hasNames && (
            <p className="mt-2 text-xl font-bold text-bubble-700">
              {proposal.your_name || "…"} ♥ {proposal.partner_name || "…"}
            </p>
          )}
        </div>
        {proposal.sections.map((s, idx) => (
          <section key={s.id} className="print-break py-6">
            <p className="mb-1 text-xs font-bold uppercase text-bubble-700">
              Page {idx + 1} · {labelFor(s)}
            </p>
            <h2 className="mb-3 font-serif text-2xl">{s.heading}</h2>
            {s.html && <div className="rich mb-4" dangerouslySetInnerHTML={{ __html: s.html }} />}
            {s.kind === "photos" && <PhotoGrid photos={s.photos ?? []} />}
            {s.kind === "quiz" && (
              <ol className="list-decimal space-y-3 pl-5 text-sm">
                {(s.quiz ?? []).map((q) => (
                  <li key={q.id}>
                    <strong>{q.question}</strong>
                    <div className="mt-1 text-ink/70">{q.options.join(" · ")}</div>
                  </li>
                ))}
              </ol>
            )}
            {s.kind === "game" && (
              <ul className="list-disc space-y-2 pl-5 text-sm">
                {(s.gameItems ?? []).map((g) => (
                  <li key={g.id}>{g.prompt}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {lightbox && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="card anim-heart-bloom max-h-[90vh] w-full max-w-xl overflow-auto p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex justify-end">
              <button type="button" className="btn-ghost !px-3 !py-1" onClick={() => setLightbox(null)}>
                ✕ Close
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.dataUrl}
              alt={lightbox.memory || "Memory"}
              className="w-full rounded-2xl object-contain"
            />
            {lightbox.memory && (
              <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-bubble-50 p-3 text-sm text-ink">
                {lightbox.memory}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
