import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const STORE_FILE = path.join(process.cwd(), ".local-store", "books.json");

export async function GET() {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const map = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    const list = Object.values(map).sort((a, b) =>
      String(b.updated_at || "").localeCompare(String(a.updated_at || ""))
    );
    return NextResponse.json(list);
  } catch {
    return NextResponse.json([]);
  }
}
