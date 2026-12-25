"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "linear-gradient(180deg, #b8e6ff 0%, #f4fbff 100%)",
          color: "#17334a",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textAlign: "center",
        }}
      >
        <div
          style={{
            maxWidth: 420,
            background: "#fff",
            borderRadius: 24,
            border: "2px solid #cdeaff",
            padding: 32,
            boxShadow: "0 8px 0 0 #b9e2ff",
          }}
        >
          <div style={{ fontSize: 48 }}>🔔</div>
          <h1 style={{ fontSize: 22, margin: "12px 0 8px" }}>
            Doraemon Love Book hit a tiny hiccup
          </h1>
          <p style={{ fontSize: 14, opacity: 0.75, margin: "0 0 20px" }}>
            {error?.message || "Something went wrong while loading this page."}
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                border: 0,
                borderRadius: 999,
                padding: "10px 20px",
                background: "#1aa0e8",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
            <a
              href="/"
              style={{
                borderRadius: 999,
                padding: "10px 20px",
                border: "2px solid #cdeaff",
                color: "#17334a",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Go Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
