// 支付回调（易支付 notify_url）—— 校验签名后给用户真实入账
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync } from "fs";
import { join } from "path";

const DATA_DIR = join(process.cwd(), "data");

function loadSettings(): any {
  try { return JSON.parse(readFileSync(join(DATA_DIR, "settings.json"), "utf8")); } catch { return {}; }
}
function loadUsers(): any[] {
  try { return JSON.parse(readFileSync(join(DATA_DIR, "users.json"), "utf8")); } catch { return []; }
}
function saveUsers(u: any[]) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(join(DATA_DIR, "users.json"), JSON.stringify(u, null, 2));
}
function loadOrders(): any[] {
  try { return JSON.parse(readFileSync(join(DATA_DIR, "pay-orders.json"), "utf8")); } catch { return []; }
}
function saveOrders(o: any[]) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(join(DATA_DIR, "pay-orders.json"), JSON.stringify(o, null, 2));
}
function epaySign(params: Record<string, string>, key: string): string {
  const s = Object.keys(params).filter(k => k !== "sign" && k !== "sign_type" && params[k] !== "" && params[k] !== undefined)
    .sort().map(k => `${k}=${params[k]}`).join("&");
  return createHash("md5").update(s + key).digest("hex");
}

export async function GET(req: NextRequest) {
  return handle(req);
}
export async function POST(req: NextRequest) {
  return handle(req);
}

async function handle(req: NextRequest) {
  const s = loadSettings();
  const key = s.epayKey || "";
  const url = new URL(req.url);
  const q: Record<string, string> = {};
  url.searchParams.forEach((v, k) => { q[k] = v; });
  if (req.method === "POST") {
    try {
      const body = await req.text();
      new URLSearchParams(body).forEach((v, k) => { if (!q[k]) q[k] = v; });
    } catch {}
  }

  if (!key) return new NextResponse("gateway not configured", { status: 500 });
  const sign = q.sign || "";
  const expect = epaySign(q, key);
  if (sign !== expect) return new NextResponse("sign error", { status: 400 });

  const outTradeNo = q.out_trade_no || "";
  const tradeStatus = q.trade_status || "";
  const money = Number(q.money || 0);

  const orders = loadOrders();
  const order = orders.find(o => o.outTradeNo === outTradeNo);
  if (!order) return new NextResponse("order not found", { status: 404 });
  if (order.status === "paid") return new NextResponse("success"); // 幂等

  if (tradeStatus === "TRADE_SUCCESS" || tradeStatus === "TRADE_FINISHED") {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    saveOrders(orders);

    // 入账：按订单用户名找用户，找不到则按金额记到 admin 待人工核对
    const users = loadUsers();
    const u = users.find((x: any) => x.username === order.username);
    if (u) {
      u.balance = +(((u.balance) || 0) + money).toFixed(2);
      saveUsers(users);
    } else {
      try {
        if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
        appendFileSync(join(DATA_DIR, "pay-unmatched.log"),
          `${new Date().toISOString()} ${outTradeNo} ${money} ${order.username}\n`);
      } catch {}
    }
    return new NextResponse("success");
  }
  return new NextResponse("unknown status");
}
