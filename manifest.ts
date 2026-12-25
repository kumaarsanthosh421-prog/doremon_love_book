import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pop the Question",
    short_name: "PopQuestion",
    description: "Create a lovely proposal, share a link, get a signed answer.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#eaf7ff",
    theme_color: "#1aa0e8",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
