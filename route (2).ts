import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const STORE_DIR = path.join(process.cwd(), ".local-store");
const STORE_FILE = path.join(STORE_DIR, "books.json");
const VALID_ID = /^local-[a-z0-9-]{4,80}$/i;

type StoreMap = Record<string, Record<string, unknown>>;

async function readStore(): Promise<StoreMap> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as StoreMap) : {};
  } catch {
    return {};
  }
}

async function writeStore(map: StoreMap) {
  await fs.mkdir(STORE_DIR, { recursive: true });
  await fs.writeFile(STORE_FILE, JSON.stringify(map), "utf8");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: "Invalid local book ID" }, { status: 400 });
  }
  const map = await readStore();
  const book = map[id];
  if (!book) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(book);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: "Invalid local book ID" }, { status: 400 });
  }
  try {
    const text = await req.text();
    if (text.length > 10_000_000) {
      return NextResponse.json({ error: "Love Book too large" }, { status: 413 });
    }
    const body = JSON.parse(text) as Record<string, unknown>;
    const map = await readStore();
    map[id] = {
      ...body,
      id,
      slug: id,
      published: true,
      updated_at: new Date().toISOString(),
    };
    await writeStore(map);
    return NextResponse.json({ ok: true, id });
  } catch {
    return NextResponse.json({ error: "Invalid book data" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: "Invalid local book ID" }, { status: 400 });
  }
  const map = await readStore();
  if (id in map) {
    delete map[id];
    await writeStore(map);
  }
  return NextResponse.json({ ok: true });
}
