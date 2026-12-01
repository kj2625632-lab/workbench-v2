"use client";
import { useState } from "react";

const MODELS = [
  { id: "gemini-tts", name: "Gemini TTS", desc: "标准音质 · 推荐" },
  { id: "gemini-tts-lite", name: "Gemini TTS Lite", desc: "更快更省" },
];

const VOICES = [
  { id: "aoede", name: "Aoede" },
  { id: "charon", name: "Charon" },
  { id: "fenrir", name: "Fenrir" },
  { id: "kore", name: "Kore" },
  { id: "puck", name: "Puck" },
  { id: "zephyr", name: "Zephyr" },
];

const EXAMPLES = [
  "这款保温杯采用316不锈钢内胆，24小时长效锁温，通勤户外都合适。",
  "亲，这款支持七天无理由退换，质量问题我们承担运费哦。",
  "今天上新！便携榨汁杯，一杯果汁只要30秒，办公室也能鲜榨。",
];

export default function TtsPage() {
  const [text, setText] = useState("");
  const [model, setModel] = useState("gemini-tts");
  const [voice, setVoice] = useState("aoede");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [history, setHistory] = useState<{ text: string; url: string; at: string }[]>([]);

  const handleGenerate = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const resp = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), model, voice }),
      });
      const data = await resp.json();
      if (data.success && data.audioUrl) {
        setAudioUrl(data.audioUrl);
        setHistory((prev) => [
          { text: text.trim().slice(0, 80), url: data.audioUrl, at: new Date().toLocaleTimeString() },
          ...prev,
        ]);
      } else {
        setError(data.error || "生成失败，请重试");
      }
    } catch {
      setError("网络错误，请重试");
    }
    setLoading(false);
  };

  return (
    <div>
      <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 700 }}>🔊 TTS 配音</h1>
      <p style={{ margin: "8px 0 24px", color: "#6b7280" }}>
        文案转语音 · 口播/客服/详情页配音，生成后可直接试听下载
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "24px" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "24px",
            border: "1px solid #e5e7eb",
          }}
        >
          <label style={labelStyle}>配音文案</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="粘贴或输入要配音的文字...\n例：这款保温杯 24 小时长效锁温，通勤户外都合适。"
            style={{
              width: "100%",
              minHeight: "160px",
              padding: "14px",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              fontSize: "15px",
              lineHeight: 1.7,
              resize: "vertical",
              boxSizing: "border-box",
              fontFamily: "inherit",
            }}
          />
          <div style={{ margin: "8px 0 0", fontSize: "12px", color: "#9ca3af" }}>
            {text.length} 字
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
            {EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => setText(ex)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "999px",
                  border: "1px solid #e5e7eb",
                  background: "#f9fafb",
                  color: "#6b7280",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                示例 {i + 1}
              </button>
            ))}
          </div>

          <div style={{ marginTop: "18px" }}>
            <label style={labelStyle}>模型</label>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  style={{
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: `1px solid ${model === m.id ? "#7c3aed" : "#e5e7eb"}`,
                    background: model === m.id ? "#f5f3ff" : "#fff",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontSize: "13px", fontWeight: 600 }}>{m.name}</div>
                  <div style={{ fontSize: "11px", color: "#9ca3af" }}>{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "16px" }}>
            <label style={labelStyle}>音色</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVoice(v.id)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: "999px",
                    border: `1px solid ${voice === v.id ? "#6366f1" : "#e5e7eb"}`,
                    background: voice === v.id ? "#eef2ff" : "#fff",
                    color: voice === v.id ? "#4338ca" : "#4b5563",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !text.trim()}
            style={{
              width: "100%",
              padding: "14px",
              marginTop: "20px",
              borderRadius: "12px",
              border: "none",
              background:
                loading || !text.trim()
                  ? "#c4b5fd"
                  : "linear-gradient(135deg, #7c3aed, #6366f1)",
              color: "#fff",
              fontSize: "16px",
              fontWeight: 600,
              cursor: loading || !text.trim() ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "合成中..." : "🔊 生成配音"}
          </button>

          {error && (
            <div
              style={{
                marginTop: "12px",
                padding: "10px 12px",
                borderRadius: "10px",
                background: "#fef2f2",
                color: "#dc2626",
                fontSize: "13px",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {audioUrl && (
            <div
              style={{
                marginTop: "18px",
                padding: "16px",
                borderRadius: "12px",
                background: "#f5f3ff",
                border: "1px solid #ddd6fe",
              }}
            >
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#5b21b6", marginBottom: "10px" }}>
                试听
              </div>
              <audio controls src={audioUrl} style={{ width: "100%" }} />
              <a
                href={audioUrl}
                download="tts-audio.mp3"
                style={{
                  display: "inline-block",
                  marginTop: "10px",
                  padding: "8px 14px",
                  borderRadius: "8px",
                  background: "#7c3aed",
                  color: "#fff",
                  fontSize: "13px",
                  textDecoration: "none",
                }}
              >
                ⬇ 下载音频
              </a>
            </div>
          )}
        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "20px",
            border: "1px solid #e5e7eb",
            height: "fit-content",
          }}
        >
          <h3 style={{ margin: "0 0 12px", fontSize: "15px", fontWeight: 600 }}>最近生成</h3>
          {history.length === 0 ? (
            <p style={{ color: "#9ca3af", fontSize: "13px", margin: 0 }}>
              还没有配音记录。生成后会出现在这里。
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {history.map((h, i) => (
                <div
                  key={i}
                  style={{
                    padding: "10px",
                    borderRadius: "10px",
                    border: "1px solid #f3f4f6",
                    background: "#f9fafb",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "6px" }}>
                    {h.at} · {h.text}
                  </div>
                  <audio controls src={h.url} style={{ width: "100%", height: "32px" }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "13px",
  fontWeight: 500,
  color: "#4b5563",
  marginBottom: "6px",
};
