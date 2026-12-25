"use client";

import { useEffect, useState } from "react";

export default function NetworkBanner() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  if (online) return null;
  return (
    <div
      role="status"
      className="no-print fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-bell-400 px-4 py-2 text-sm font-bold text-ink shadow-lg"
    >
      📡 Offline mode: changes are saved on this device
    </div>
  );
}
