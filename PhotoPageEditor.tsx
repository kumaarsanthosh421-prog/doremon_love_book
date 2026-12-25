"use client";

import { useRef, useState } from "react";
import { MAX_PHOTOS_PER_PAGE, newId, PhotoMemory } from "@/lib/supabase";
import { compressImageFile } from "@/lib/image";

const TILTS = ["-rotate-1", "rotate-1", "rotate-[0.7deg]", "-rotate-[0.8deg]"];

export default function PhotoPageEditor({
  photos,
  onChange,
}: {
  photos: PhotoMemory[];
  onChange: (next: PhotoMemory[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const remaining = Math.max(0, MAX_PHOTOS_PER_PAGE - photos.length);

  async function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    if (remaining <= 0) {
      setErr(`Maximum ${MAX_PHOTOS_PER_PAGE} photos allowed on this page.`);
      return;
    }

    setBusy(true);
    setErr(null);
    try {
      const picked = Array.from(fileList).slice(0, remaining);
      if (fileList.length > remaining) {
        setErr(
          `Only ${remaining} more photo${remaining === 1 ? "" : "s"} can be added on this page (max ${MAX_PHOTOS_PER_PAGE}).`
        );
      }
      const added: PhotoMemory[] = [];
      for (const file of picked) {
        const dataUrl = await compressImageFile(file);
        added.push({ id: newId(), dataUrl, memory: "" });
      }
      onChange([...photos, ...added]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not add photo.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function replacePhoto(photoId: string, file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(photos.map((p) => (p.id === photoId ? { ...p, dataUrl } : p)));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not replace photo.");
    } finally {
      setBusy(false);
    }
  }

  function updateMemory(photoId: string, memory: string) {
    onChange(photos.map((p) => (p.id === photoId ? { ...p, memory } : p)));
  }

  function removePhoto(photoId: string) {
    onChange(photos.filter((p) => p.id !== photoId));
    setErr(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bubble-50/90 p-3.5">
        <div>
          <div className="text-sm font-bold text-bubble-700">
            📸 Photos on this page: {photos.length} / {MAX_PHOTOS_PER_PAGE}
          </div>
          <p className="text-xs text-ink/65">
            Add up to 4 photos and write our special memory under every photo.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />

        {remaining > 0 ? (
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? "Adding..." : `+ Add Photo (${remaining} left)`}
          </button>
        ) : (
          <span className="rounded-full bg-bell-400/60 px-3.5 py-1.5 text-xs font-extrabold text-ink">
            ✅ Max 4/4 photos added
          </span>
        )}
      </div>

      {err && (
        <p className="rounded-xl bg-heart-500/10 px-3 py-2 text-xs font-semibold text-heart-600">
          {err}
        </p>
      )}

      {/* 2×2 Photo Grid: every photo has a dedicated Memory writing box right beneath it */}
      <div className="grid gap-5 sm:grid-cols-2">
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            className={`polaroid ${TILTS[idx % TILTS.length]} flex flex-col gap-3`}
          >
            <div className="relative overflow-hidden rounded-xl bg-bubble-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.dataUrl}
                alt={`Memory photo ${idx + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-extrabold text-bubble-700 shadow-sm">
                Photo {idx + 1}
              </span>
              <div className="absolute right-2 top-2 flex gap-1.5">
                <label className="cursor-pointer rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-ink shadow-sm hover:bg-bell-400/70">
                  Change
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => replacePhoto(photo.id, e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  title="Remove photo"
                  className="rounded-full bg-heart-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm hover:bg-heart-600"
                >
                  ✕
                </button>
              </div>
            </div>

            <label className="block text-xs font-bold text-bubble-700">
              💙 Our memory for Photo {idx + 1}
              <textarea
                rows={3}
                className="input mt-1.5 resize-y rounded-xl p-2.5 text-sm font-normal text-ink"
                placeholder="Write what happened in this moment, how you felt, and why you love it..."
                value={photo.memory}
                onChange={(e) => updateMemory(photo.id, e.target.value)}
              />
            </label>
          </div>
        ))}

        {/* Empty slot cards so the user clearly sees up to 4 photo slots */}
        {Array.from({ length: remaining }).map((_, emptyIdx) => {
          const slotNum = photos.length + emptyIdx + 1;
          return (
            <button
              key={`empty-${slotNum}`}
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="group flex min-h-[250px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-bubble-300 bg-white/75 p-5 text-center transition hover:border-bubble-500 hover:bg-bubble-50"
            >
              <span className="text-4xl transition group-hover:scale-110">📷</span>
              <span className="text-sm font-bold text-bubble-700">
                Tap to add Photo {slotNum}
              </span>
              <span className="text-xs text-ink/55">
                With a memory writing box right below it
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
