// 支付创建 —— 易支付(彩虹)协议，真实收银台跳转；未配置网关时如实返回错误，不做模拟
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync } from "fs";
import { join } from "path";

const DATA_DIR = join(process.cwd(), "data");
const ORDERS_FILE = join(DATA_DIR, "pay-orders.json");

function loadSettings(): any {
  try { return JSON.parse(readFileSync(join(DATA_DIR, "settings.json"), "utf8")); } catch { return {}; }
}
function loadOrders(): any[] {
  try { return JSON.parse(readFileSync(ORDERS_FILE, "utf8")); } catch { return []; }
}
function saveOrders(o: any[]) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(ORDERS_FILE, JSON.stringify(o, null, 2));
}

// 易支付签名：md5(pid=xx&out_trade_no=xx&notify_url=xx&return_url=xx&name=xx&money=xx&key=xx) 的 query 串按字母序
function epaySign(params: Record<string, string>, key: string): string {
  const s = Object.keys(params).filter(k => k !== "sign" && k !== "sign_type" && params[k] !== "" && params[k] !== undefined)
    .sort().map(k => `${k}=${params[k]}`).join("&");
  return createHash("md5").update(s + key).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const { amount, method, username } = await req.json();
    const amt = Number(amount);
    if (!amt || amt < 1) return NextResponse.json({ error: "金额无效" }, { status: 400 });

    const s = loadSettings();
    const epayUrl = s.epayUrl || "";
    const pid = s.epayPid || "";
    const key = s.epayKey || "";
    if (!epayUrl || !pid || !key) {
      return NextResponse.json({
        success: false,
        error: "在线支付网关未配置（需在管理端填入易支付地址/商户ID/密钥）。请先用对公转账，或联系管理员开通。"
      });
    }

    const outTradeNo = "BK" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "superbaokuan.com";
    const proto = (req.headers.get("x-forwarded-proto") || "https");
    const base = `${proto}://${host}`;
    const notifyUrl = `${base}/api/payment/notify`;
    const returnUrl = `${base}/#/app/wallet`;

    const params: Record<string, string> = {
      pid,
      type: method === "微信支付" ? "wxpay" : "alipay",
      out_trade_no: outTradeNo,
      notify_url: notifyUrl,
      return_url: returnUrl,
      name: `余额充值 ${amt}元`,
      money: amt.toFixed(2),
    };
    params.sign = epaySign(params, key);
    params.sign_type = "MD5";

    const orders = loadOrders();
    orders.push({ outTradeNo, amount: amt, username: username || "", method, status: "pending", createdAt: new Date().toISOString() });
    saveOrders(orders);

    const payUrl = epayUrl.replace(/\/$/, "") + "/submit.php?" + new URLSearchParams(params).toString();
    return NextResponse.json({ success: true, payUrl, outTradeNo });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "创建订单失败" }, { status: 500 });
  }
}
