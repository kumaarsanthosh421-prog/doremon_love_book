import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div className="card anim-pocket-pop max-w-md space-y-3 p-8">
        <div className="text-5xl">🚪</div>
        <h1 className="font-serif text-3xl text-ink">Page not found</h1>
        <p className="text-sm text-ink/70">
          Oops! The Anywhere Door opened to an empty page. Let’s take you back home!
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link href="/" className="btn-primary">
            Back to Home 💙
          </Link>
          <Link href="/dashboard" className="btn-ghost">
            My Love Books
          </Link>
        </div>
      </div>
    </main>
  );
}
