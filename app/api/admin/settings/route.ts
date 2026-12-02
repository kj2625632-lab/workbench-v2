import { NextRequest, NextResponse } from "next/server";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

const DIR = join(process.cwd(), "data");
const FILE = join(DIR, "settings.json");
function load(): any {
  try { return existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf-8")) : {}; } catch { return {}; }
}
function save(d: any) {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
  writeFileSync(FILE, JSON.stringify(d, null, 2));
}

export async function GET() {
  const s = load();
  return NextResponse.json({
    success: true,
    baseUrl: s.baseUrl || "https://api.terrakinc.com/v1",
    apiKey: s.apiKey || process.env.TERRAKINC_API_KEY || "",
    epayUrl: s.epayUrl || "",
    epayPid: s.epayPid || "",
    epayKey: s.epayKey ? "***" : "",
    epayConfigured: !!(s.epayUrl && s.epayPid && s.epayKey)
  });
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  const s = load();
  if (b.baseUrl !== undefined) s.baseUrl = b.baseUrl;
  if (b.apiKey !== undefined) s.apiKey = b.apiKey;
  if (b.epayUrl !== undefined) s.epayUrl = b.epayUrl;
  if (b.epayPid !== undefined) s.epayPid = b.epayPid;
  if (b.epayKey !== undefined && b.epayKey !== "***" && b.epayKey !== "") s.epayKey = b.epayKey;
  save(s);
  return NextResponse.json({ success: true, epayConfigured: !!(s.epayUrl && s.epayPid && s.epayKey) });
}