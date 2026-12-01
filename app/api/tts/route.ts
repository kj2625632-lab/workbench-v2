// TTS API - through terrakinc relay
import { NextRequest, NextResponse } from "next/server";
import { ZMO_API, TTS_MODELS } from "@/lib/api-config";

export async function POST(req: NextRequest) {
  try {
    const { text, model = "gemini-tts", voice = "aoede" } = await req.json();

    if (!text?.trim()) {
      return NextResponse.json({ error: "文案不能为空" }, { status: 400 });
    }
    if (text.length > 2000) {
      return NextResponse.json({ error: "文案过长，请控制在 2000 字以内" }, { status: 400 });
    }
    if (!ZMO_API.key) {
      return NextResponse.json({ error: "Missing TERRAKINC_API_KEY" }, { status: 500 });
    }

    const modelInfo =
      (TTS_MODELS as any)[model] || (TTS_MODELS as any)["gemini-tts"];

    const audio = await synthesize({
      text: text.trim(),
      model: modelInfo.id,
      voice,
    });

    const mime = audio.mime || "audio/mpeg";
    return NextResponse.json({
      success: true,
      model: modelInfo.name,
      audioUrl: `data:${mime};base64,${audio.base64}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "TTS failed" },
      { status: 500 }
    );
  }
}

async function synthesize(params: {
  text: string;
  model: string;
  voice: string;
}): Promise<{ base64: string; mime: string }> {
  try {
    const resp = await fetch(`${ZMO_API.baseUrl}/audio/speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ZMO_API.key}`,
      },
      body: JSON.stringify({
        model: params.model,
        input: params.text,
        voice: params.voice,
        response_format: "mp3",
      }),
      signal: AbortSignal.timeout(60000),
    });

    if (resp.ok) {
      const ct = resp.headers.get("content-type") || "";
      if (ct.includes("audio") || ct.includes("mpeg") || ct.includes("octet-stream")) {
        const buf = Buffer.from(await resp.arrayBuffer());
        return { base64: buf.toString("base64"), mime: "audio/mpeg" };
      }
      const data = await resp.json().catch(() => null);
      const b64 =
        data?.audio ||
        data?.b64_json ||
        data?.data?.[0]?.b64_json ||
        data?.data?.[0]?.audio;
      if (b64) {
        return {
          base64: String(b64).replace(/^data:audio\/[^;]+;base64,/, ""),
          mime: "audio/mpeg",
        };
      }
      const url = data?.url || data?.data?.[0]?.url;
      if (url) {
        const audioResp = await fetch(url, { signal: AbortSignal.timeout(60000) });
        if (audioResp.ok) {
          const buf = Buffer.from(await audioResp.arrayBuffer());
          return { base64: buf.toString("base64"), mime: "audio/mpeg" };
        }
      }
    }
  } catch {
    // fall through
  }

  const resp = await fetch(`${ZMO_API.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ZMO_API.key}`,
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        {
          role: "user",
          content: `请将以下文案合成为语音，直接返回音频，不要输出文字：\n${params.text}`,
        },
      ],
      audio: { voice: params.voice, format: "mp3" },
      modalities: ["text", "audio"],
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!resp.ok) {
    const err = await resp.text().catch(() => "");
    throw new Error(`API error ${resp.status}: ${err.slice(0, 160)}`);
  }

  const data = await resp.json();
  const audio =
    data?.choices?.[0]?.message?.audio?.data ||
    data?.choices?.[0]?.message?.audio?.b64_json ||
    data?.audio ||
    data?.b64_json;

  if (!audio) {
    throw new Error("上游未返回音频数据");
  }

  return {
    base64: String(audio).replace(/^data:audio\/[^;]+;base64,/, ""),
    mime: "audio/mpeg",
  };
}
