"use client";
import { useState } from "react";

const MODELS = [
  { id: "banana-flash", name: "Banana Flash", desc: "¥0.04/张 · 速度快" },
  { id: "banana-2.1", name: "Banana 2.1", desc: "¥0.10/张 · 高质量" },
  { id: "banana-pro", name: "Banana Pro", desc: "¥0.10/张 · 更强语义" },
  { id: "sunburst", name: "Sunburst", desc: "¥0.13/张 · 精细质感" },
  { id: "flare-1k", name: "Flare 1K", desc: "¥0.04/张 · 快速出图" },
  { id: "upscale", name: "超分修复", desc: "¥0.02/张 · 高清放大" },
];

const STYLES = [
  { id: "auto", name: "自动" },
  { id: "realistic", name: "写实" },
  { id: "anime", name: "动漫" },
  { id: "3d", name: "3D" },
  { id: "oil", name: "油画" },
  { id: "ins", name: "INS风" },
];

const RATIOS = [
  { id: "1:1", name: "1:1 方图", w: 1024, h: 1024 },
  { id: "3:4", name: "3:4 竖图", w: 768, h: 1024 },
  { id: "4:3", name: "4:3 横图", w: 1024, h: 768 },
  { id: "9:16", name: "9:16 手机", w: 576, h: 1024 },
  { id: "16:9", name: "16:9 宽屏", w: 1024, h: 576 },
];

export default function ImagePage() {
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("低质量, 模糊, 水印, 文字, 变形");
  const [model, setModel] = useState("banana-flash");
  const [style, setStyle] = useState("auto");
  const [ratio, setRatio] = useState("1:1");
  const [seed, setSeed] = useState("");
  const [numImages, setNumImages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<
    { src: string; prompt: string; model: string; seed?: string }[]
  >([]);
  const [error, setError] = useState("");
  const [lastCost, setLastCost] = useState(0);

  const ratioInfo = RATIOS.find((r) => r.id === ratio) || RATIOS[0];

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const body: Record<string, unknown> = {
        prompt,
        model,
        style,
        num_images: numImages,
        width: ratioInfo.w,
        height: ratioInfo.h,
      };
      if (negative.trim()) body.negative_prompt = negative.trim();
      if (seed.trim()) body.seed = Number(seed);

      const resp = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (data.success && data.images?.length > 0) {
        setResults((prev) => [
          ...data.images.map((img: any) => ({
            src: img.src || img.url || "",
            prompt,
            model: data.model || model,
            seed: seed || undefined,
          })),
          ...prev,
        ]);
        setLastCost(data.cost || data.price || 0);
      } else {
        setError(data.error || "生成失败，请重试");
      }
    } catch {
      setError("网络错误，请重试");
    }
    setLoading(false);
  };

  const randomSeed = () => setSeed(String(Math.floor(Math.random() * 999999999)));

  return (
    <div>
      <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 700 }}>🎨 图片工作台</h1>
      <p style={{ margin: "8px 0 24px", color: "#6b7280" }}>
        负面词 · 比例 · 种子 · 批量 —— 失败自动退费
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "24px" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "24px",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3 style={{ margin: "0 0 16px", fontSize: "16px", fontWeight: 600 }}>生成设置</h3>

          <label style={labelStyle}>画面描述</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={"描述你想要的图片...\n例：白色大理石台面上的护肤精华液，柔和自然光，高端产品摄影"}
            style={textareaStyle}
          />

          <label style={{ ...labelStyle, marginTop: "14px" }}>负面提示词（不要出现）</label>
          <textarea
            value={negative}
            onChange={(e) => setNegative(e.target.value)}
            placeholder="低质量, 模糊, 水印, 多余手指..."
            style={{ ...textareaStyle, minHeight: "64px" }}
          />

          <label style={{ ...labelStyle, marginTop: "14px" }}>模型</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => setModel(m.id)}
                style={{
                  padding: "10px",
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

          <label style={{ ...labelStyle, marginTop: "14px" }}>比例</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {RATIOS.map((r) => (
              <button
                key={r.id}
                onClick={() => setRatio(r.id)}
                style={{
                  padding: "7px 10px",
                  borderRadius: "999px",
                  border: `1px solid ${ratio === r.id ? "#7c3aed" : "#e5e7eb"}`,
                  background: ratio === r.id ? "#f5f3ff" : "#fff",
                  color: ratio === r.id ? "#5b21b6" : "#4b5563",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {r.name}
              </button>
            ))}
          </div>

          <label style={{ ...labelStyle, marginTop: "14px" }}>风格</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {STYLES.map((s) => (
              <button
                key={s.id}
                onClick={() => setStyle(s.id)}
                style={{
                  padding: "7px 12px",
                  borderRadius: "999px",
                  border: `1px solid ${style === s.id ? "#6366f1" : "#e5e7eb"}`,
                  background: style === s.id ? "#eef2ff" : "#fff",
                  color: style === s.id ? "#4338ca" : "#4b5563",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "14px" }}>
            <div>
              <label style={labelStyle}>张数（1-4）</label>
              <input
                type="number"
                min={1}
                max={4}
                value={numImages}
                onChange={(e) =>
                  setNumImages(Math.min(4, Math.max(1, Number(e.target.value) || 1)))
                }
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>种子 seed</label>
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  value={seed}
                  onChange={(e) => setSeed(e.target.value.replace(/\D/g, ""))}
                  placeholder="留空随机"
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button
                  onClick={randomSeed}
                  title="随机种子"
                  style={{
                    padding: "0 10px",
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    background: "#f9fafb",
                    cursor: "pointer",
                  }}
                >
                  🎲
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            style={{
              width: "100%",
              padding: "14px",
              marginTop: "18px",
              borderRadius: "12px",
              border: "none",
              background: loading || !prompt.trim() ? "#c4b5fd" : "linear-gradient(135deg, #7c3aed, #6366f1)",
              color: "#fff",
              fontSize: "16px",
              fontWeight: 600,
              cursor: loading || !prompt.trim() ? "not-allowed" : "pointer",
            }}
          >
            {loading
              ? `生成中 ×${numImages}...`
              : `✨ 生成 ${numImages} 张 · ${ratioInfo.w}×${ratioInfo.h}`}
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
        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "24px",
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>生成结果</h3>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              {lastCost > 0 && (
                <span
                  style={{
                    fontSize: "12px",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    background: "#f5f3ff",
                    color: "#5b21b6",
                  }}
                >
                  本次 ¥{Number(lastCost).toFixed(2)}
                </span>
              )}
              {results.length > 0 && (
                <button
                  onClick={() => setResults([])}
                  style={{
                    padding: "6px 10px",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    background: "#fff",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  清空
                </button>
              )}
            </div>
          </div>

          {results.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#c0c4cc" }}>
              <div style={{ fontSize: "56px", marginBottom: "12px" }}>🎨</div>
              <p style={{ margin: 0, fontSize: "16px" }}>填描述，点生成开始创作</p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "14px",
              }}
            >
              {results.map((r, i) => (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  {r.src ? (
                    <img src={r.src} alt={`result-${i}`} style={{ width: "100%", display: "block" }} />
                  ) : (
                    <div
                      style={{
                        aspectRatio: "1 / 1",
                        background: "#f3f4f6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      🎨
                    </div>
                  )}
                  <a
                    href={r.src}
                    download
                    style={{
                      position: "absolute",
                      right: "8px",
                      bottom: "8px",
                      padding: "6px 10px",
                      borderRadius: "8px",
                      background: "rgba(0,0,0,0.55)",
                      color: "#fff",
                      fontSize: "12px",
                      textDecoration: "none",
                    }}
                  >
                    ⬇ 下载
                  </a>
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

const textareaStyle: React.CSSProperties = {
  width: "100%",
  minHeight: "110px",
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid #e5e7eb",
  fontSize: "14px",
  resize: "vertical",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "10px",
  border: "1px solid #e5e7eb",
  fontSize: "14px",
  boxSizing: "border-box",
};
