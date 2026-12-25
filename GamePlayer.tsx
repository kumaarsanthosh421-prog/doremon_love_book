"use client";

import { useState } from "react";
import { GameItem } from "@/lib/supabase";

const WHEEL_COLORS = ["#1aa0e8", "#ee2a3d", "#ffd23f", "#ff7db8", "#22c55e", "#a855f7"];

export default function GamePlayer({
  gameType,
  items,
  yourName,
  partnerName,
}: {
  gameType: "likely" | "wheel";
  items: GameItem[];
  yourName?: string;
  partnerName?: string;
}) {
  const me = (yourName || "").trim() || "Me";
  const you = (partnerName || "").trim() || "You";

  // "Who's more likely to?" state
  const [picks, setPicks] = useState<Record<string, "me" | "you" | "both">>({});

  // Spin wheel state
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState<GameItem | null>(null);

  if (!items.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-bubble-300 bg-bubble-50/70 p-6 text-center text-sm text-ink/60">
        No game prompts added yet 🎮
      </div>
    );
  }

  if (gameType === "likely") {
    const counts = Object.values(picks).reduce(
      (acc, v) => {
        acc[v] += 1;
        return acc;
      },
      { me: 0, you: 0, both: 0 }
    );
    const done = Object.keys(picks).length === items.length;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-bubble-50 p-3 text-center text-xs font-extrabold sm:text-sm">
          <div className="rounded-xl bg-white py-2 text-bubble-700 shadow-sm">
            💙 {me}: {counts.me}
          </div>
          <div className="rounded-xl bg-white py-2 text-ink shadow-sm">
            💞 Both: {counts.both}
          </div>
          <div className="rounded-xl bg-white py-2 text-heart-600 shadow-sm">
            ❤️ {you}: {counts.you}
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const pick = picks[item.id];
            return (
              <div
                key={item.id}
                className="rounded-2xl border-2 border-bubble-100 bg-white/95 p-4 shadow-sm"
              >
                <p className="mb-3 text-sm font-extrabold text-ink sm:text-base">
                  <span className="mr-2 rounded-full bg-bell-400/60 px-2 py-0.5 text-xs">
                    #{idx + 1}
                  </span>
                  {item.prompt}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPicks((p) => ({ ...p, [item.id]: "me" }))}
                    className={`rounded-full py-2 text-xs font-bold transition active:scale-95 sm:text-sm ${
                      pick === "me"
                        ? "bg-bubble-500 text-white shadow-sm"
                        : "border-2 border-bubble-100 bg-bubble-50 text-bubble-700"
                    }`}
                  >
                    💙 {me}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPicks((p) => ({ ...p, [item.id]: "both" }))}
                    className={`rounded-full py-2 text-xs font-bold transition active:scale-95 sm:text-sm ${
                      pick === "both"
                        ? "bg-bell-400 text-ink shadow-sm"
                        : "border-2 border-bell-400/40 bg-bell-400/15 text-ink"
                    }`}
                  >
                    💞 Both!
                  </button>
                  <button
                    type="button"
                    onClick={() => setPicks((p) => ({ ...p, [item.id]: "you" }))}
                    className={`rounded-full py-2 text-xs font-bold transition active:scale-95 sm:text-sm ${
                      pick === "you"
                        ? "bg-heart-500 text-white shadow-sm"
                        : "border-2 border-heart-500/25 bg-heart-500/10 text-heart-600"
                    }`}
                  >
                    ❤️ {you}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {done && (
          <div className="anim-confetti-pop rounded-2xl bg-bell-400/35 p-4 text-center">
            <p className="font-serif text-lg font-extrabold text-ink">
              🎉 Game Complete! Compatibility: 1000% Forever Match!
            </p>
            <button
              type="button"
              onClick={() => setPicks({})}
              className="btn-ghost mt-2 !px-4 !py-1.5 text-xs"
            >
              Reset Game 🔄
            </button>
          </div>
        )}
      </div>
    );
  }

  // Love Spin Wheel (GPU-accelerated conic gradient wheel)
  const slice = 360 / items.length;
  const stops = items
    .map((_, i) => {
      const color = WHEEL_COLORS[i % WHEEL_COLORS.length];
      return `${color} ${i * slice}deg ${(i + 1) * slice}deg`;
    })
    .join(", ");

  function spin() {
    if (spinning) return;
    setSpinning(true);
    setLanded(null);
    const chosenIdx = Math.floor(Math.random() * items.length);
    const extraSpins = 4 * 360;
    const targetOffset = 360 - (chosenIdx * slice + slice / 2);
    const nextAngle = angle - (angle % 360) + extraSpins + targetOffset;
    setAngle(nextAngle);
    setTimeout(() => {
      setLanded(items[chosenIdx]);
      setSpinning(false);
    }, 2600);
  }

  const badgeText = (k?: GameItem["kind"]) => {
    if (k === "dare") return "🔥 DARE";
    if (k === "promise") return "🤞 PROMISE";
    if (k === "memory") return "💭 MEMORY";
    return "💬 TRUTH";
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex flex-col items-center">
        {/* Top pointer */}
        <div
          aria-hidden
          className="z-10 -mb-3 h-0 w-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-ink"
        />
        <div
          className="relative flex h-56 w-56 items-center justify-center rounded-full border-4 border-white shadow-[0_8px_24px_rgba(10,106,163,0.28)] sm:h-64 sm:w-64"
          style={{
            background: `conic-gradient(${stops})`,
            transform: `rotate(${angle}deg)`,
            transition: spinning ? "transform 2.6s cubic-bezier(0.12, 0.85, 0.18, 1)" : "none",
          }}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-ink bg-white text-2xl shadow-inner">
            🔔
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={spin}
        disabled={spinning}
        className="btn-heart px-8 py-3 text-base"
      >
        {spinning ? "Spinning... ✨" : "Spin the Love Wheel 🎡"}
      </button>

      {landed && (
        <div className="card anim-heart-bloom w-full max-w-md border-bell-400 bg-bell-400/20 p-5 text-center">
          <span className="inline-block rounded-full bg-white px-3 py-0.5 text-xs font-extrabold text-bubble-700 shadow-sm">
            {badgeText(landed.kind)}
          </span>
          <p className="mt-2 font-serif text-lg font-bold text-ink">{landed.prompt}</p>
        </div>
      )}
    </div>
  );
}
