/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: { unoptimized: true },
  // The Python (FastAPI) backend lives in /api. Locally it runs on port 8000 and Next forwards to it.
  // On Vercel the Python function is served directly (see vercel.json), so no rewrite is needed there.
  async rewrites() {
    const target =
      process.env.PYTHON_API_URL || (process.env.NODE_ENV !== "production" ? "http://127.0.0.1:8000" : "");
    return target ? [{ source: "/api/py/:path*", destination: `${target}/api/py/:path*` }] : [];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/:file(icon-192.png|icon-512.png|apple-icon.png)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
