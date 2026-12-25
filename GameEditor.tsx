"use client";

import { GameItem, newId } from "@/lib/supabase";

const KIND_OPTIONS: Array<{ value: NonNullable<GameItem["kind"]>; label: string }> = [
  { value: "truth", label: "💬 Truth" },
  { value: "dare", label: "🔥 Dare" },
  { value: "promise", label: "🤞 Promise" },
  { value: "memory", label: "💭 Memory" },
  { value: "likely", label: "🎮 Likely" },
];

export default function GameEditor({
  gameType,
  items,
  onTypeChange,
  onItemsChange,
}: {
  gameType: "likely" | "wheel";
  items: GameItem[];
  onTypeChange: (t: "likely" | "wheel") => void;
  onItemsChange: (next: GameItem[]) => void;
}) {
  const addItem = () =>
    onItemsChange([
      ...items,
      {
        id: newId(),
        prompt:
          gameType === "likely"
            ? "Who is more likely to..."
            : "Truth: Share your cutest secret about us!",
        kind: gameType === "likely" ? "likely" : "truth",
      },
    ]);

  const updateItem = (id: string, patch: Partial<GameItem>) =>
    onItemsChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-bubble-50 p-3">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onTypeChange("likely")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              gameType === "likely" ? "bg-bubble-500 text-white" : "bg-white text-ink/70"
            }`}
          >
            🎮 Who’s More Likely To?
          </button>
          <button
            type="button"
            onClick={() => onTypeChange("wheel")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              gameType === "wheel" ? "bg-heart-500 text-white" : "bg-white text-ink/70"
            }`}
          >
            🎡 Love Spin Wheel
          </button>
        </div>

        <button type="button" className="btn-primary !px-3.5 !py-1.5 text-xs" onClick={addItem}>
          + Add Card
        </button>
      </div>

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-bubble-100 bg-white p-3 sm:flex-nowrap"
          >
            <span className="rounded-full bg-bell-400/50 px-2.5 py-1 text-xs font-extrabold">
              #{idx + 1}
            </span>
            {gameType === "wheel" && (
              <select
                className="rounded-xl border border-bubble-100 bg-bubble-50 px-2 py-1.5 text-xs font-bold"
                value={item.kind || "truth"}
                onChange={(e) =>
                  updateItem(item.id, { kind: e.target.value as GameItem["kind"] })
                }
              >
                {KIND_OPTIONS.filter((k) => k.value !== "likely").map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            )}
            <input
              className="min-w-0 flex-1 rounded-xl border border-bubble-100 px-3 py-1.5 text-sm outline-none focus:border-bubble-500"
              value={item.prompt}
              placeholder="Write a fun couples game prompt..."
              onChange={(e) => updateItem(item.id, { prompt: e.target.value })}
            />
            <button
              type="button"
              className="rounded-full px-2 py-1 text-xs font-bold text-heart-600 hover:bg-heart-500/10"
              onClick={() => onItemsChange(items.filter((x) => x.id !== item.id))}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
