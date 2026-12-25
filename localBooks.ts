import { emptyStory, newId, Proposal } from "./supabase";
import { buildLoveBookSections } from "./templates";

const BOOKS_KEY = "pq:local-books";
const MODE_KEY = "pq:local-mode";

export function isLocalId(id: string) {
  return id.startsWith("local-");
}

export function isLocalMode(): boolean {
  try {
    return localStorage.getItem(MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setLocalMode(enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(MODE_KEY, "1");
    else localStorage.removeItem(MODE_KEY);
  } catch {}
}

export function listLocalBooks(): Proposal[] {
  try {
    const raw = localStorage.getItem(BOOKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Proposal[]) : [];
  } catch {
    return [];
  }
}

function saveLocalBooks(books: Proposal[]) {
  try {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}

function upsertCache(book: Proposal) {
  const existing = listLocalBooks().filter((b) => b.id !== book.id);
  saveLocalBooks([book, ...existing]);
}

export function getLocalBook(idOrSlug: string): Proposal | null {
  return listLocalBooks().find((b) => b.id === idOrSlug || b.slug === idOrSlug) ?? null;
}

/** Sync a local book to the Next.js server store so other tabs/browsers/phones can open it. */
export async function syncLocalBookToServer(book: Proposal): Promise<boolean> {
  try {
    const res = await fetch(`/api/local-books/${encodeURIComponent(book.id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(book),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchLocalBookFromServer(idOrSlug: string): Promise<Proposal | null> {
  try {
    const res = await fetch(`/api/local-books/${encodeURIComponent(idOrSlug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const book = (await res.json()) as Proposal;
    upsertCache(book);
    return book;
  } catch {
    return null;
  }
}

export async function listLocalBooksSynced(): Promise<Proposal[]> {
  try {
    const res = await fetch("/api/local-books", { cache: "no-store" });
    if (res.ok) {
      const serverBooks = (await res.json()) as Proposal[];
      const localBooks = listLocalBooks();
      const map = new Map<string, Proposal>();
      for (const b of localBooks) map.set(b.id, b);
      for (const b of serverBooks) {
        const cur = map.get(b.id);
        if (!cur || String(b.updated_at) >= String(cur.updated_at)) {
          map.set(b.id, b);
        }
      }
      const merged = Array.from(map.values()).sort((a, b) =>
        String(b.updated_at || "").localeCompare(String(a.updated_at || ""))
      );
      saveLocalBooks(merged);
      return merged;
    }
  } catch {}
  return listLocalBooks();
}

export function createLocalBook(title = "Our Doraemon Love Book 💙", sections = buildLoveBookSections()): Proposal {
  const now = new Date().toISOString();
  const id = `local-${newId()}`;
  const book: Proposal = {
    id,
    slug: id,
    title,
    sections,
    published: true,
    ...emptyStory,
    created_at: now,
    updated_at: now,
  };
  upsertCache(book);
  void syncLocalBookToServer(book);
  return book;
}

export function updateLocalBook(id: string, patch: Partial<Proposal>): boolean {
  const books = listLocalBooks();
  const idx = books.findIndex((b) => b.id === id);
  const now = new Date().toISOString();
  let updated: Proposal;
  if (idx === -1) {
    updated = {
      id,
      slug: id,
      title: "Our Doraemon Love Book 💙",
      sections: buildLoveBookSections(),
      published: true,
      ...emptyStory,
      created_at: now,
      ...patch,
      updated_at: now,
    };
    books.unshift(updated);
  } else {
    updated = { ...books[idx], ...patch, updated_at: now };
    books[idx] = updated;
  }
  const saved = saveLocalBooks(books);
  void syncLocalBookToServer(updated);
  return saved;
}

export function deleteLocalBook(id: string) {
  saveLocalBooks(listLocalBooks().filter((b) => b.id !== id));
  void fetch(`/api/local-books/${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
}
