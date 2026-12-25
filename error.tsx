"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div className="card anim-pocket-pop max-w-md space-y-3 p-8">
        <div className="text-5xl">🔔</div>
        <h1 className="font-serif text-2xl">Oops! Something slipped out of the pocket</h1>
        <p className="text-sm text-ink/70">
          {error.message || "A tiny hiccup happened. Your saved drafts are safe!"}
        </p>
        <div className="flex justify-center gap-2 pt-2">
          <button type="button" className="btn-primary" onClick={() => reset()}>
            Try Again ✨
          </button>
          <a href="/" className="btn-ghost">
            Go Home
          </a>
        </div>
      </div>
    </main>
  );
}
