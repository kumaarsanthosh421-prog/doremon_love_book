import "./globals.css";
import type { Metadata, Viewport } from "next";
import Decor from "@/components/Decor";
import NetworkBanner from "@/components/NetworkBanner";
import RegisterSW from "@/components/RegisterSW";

export const metadata: Metadata = {
  title: "Pop the Question",
  description: "Create a lovely proposal, share a link, get a signed answer.",
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
  appleWebApp: { capable: true, title: "Pop the Question", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#1aa0e8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Decor />
        {children}
        <NetworkBanner />
        <RegisterSW />
      </body>
    </html>
  );
}
