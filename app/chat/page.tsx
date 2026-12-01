"use client";
import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const MODELS = [
  { id: "deepseek", name: "DeepSeek V4.1", desc: "默认 · 快" },
  { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash", desc: "均衡" },
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", desc: "较新" },
  { id: "gpt-6-sol", name: "GPT-6 Sol", desc: "强推理" },
  { id: "gpt-6-luna", name: "GPT-6 Luna", desc: "创意" },
];

const PRESETS = [
  { id: "none", name: "自由对话", system: "" },
  {
    id: "copy",
    name: "电商文案",
    system:
      "你是资深电商文案。回复精炼、口语化、像真人写的，避免AI腔。直接给可用文案，不要解释方法论。",
  },
  {
    id: "cs",
    name: "客服话术",
    system:
      "你是淘宝/天猫金牌客服。针对买家问题给出礼貌、专业、能促成下单的回复，简短可直接复制。",
  },
  {
    id: "title",
    name: "标题起名",
    system:
      "你是爆款标题专家。一次给5个淘宝/小红书风格标题，带 emoji，控制字数，突出卖点与场景。",
  },
  {
    id: "script",
    name: "口播脚本",
    system:
      "你是短视频口播编剧。输出15-30秒脚本：开头钩子 + 3个卖点 + 行动号召，口语化，可直接念。",
  },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState("deepseek");
  const [preset, setPreset] = useState("none");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    setInput("");
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setLoading(true);

    const system = PRESETS.find((p) => p.id === preset)?.system || "";
    const apiMessages = system
      ? [{ role: "system" as const, content: system }, ...history]
      : history;

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, model }),
      });
      const data = await resp.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.success
            ? data.reply
            : "出错了：" + (data.error || "请重试"),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "网络错误，请重试" },
      ]);
    }
    setLoading(false);
  };

  const fillExample = (t: string) => setInput(t);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 100px)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "16px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 700 }}>💬 AI 对话</h1>
          <p style={{ margin: "8px 0 0", color: "#6b7280" }}>
            多模型切换 · 场景预设 · 直接复制可用文案
          </p>
        </div>
        <button
          onClick={clearChat}
          style={{
            padding: "8px 14px",
            borderRadius: "10px",
            border: "1px solid #e5e7eb",
            background: "#fff",
            color: "#4b5563",
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          清空对话
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "12px", marginBottom: "12px" }}>
        <div style={{ background: "#fff", borderRadius: "14px", border: "1px solid #e5e7eb", padding: "14px 16px" }}>
          <div style={{ fontSize: "12px", fontWeight: 600, color: "#9ca3af", marginBottom: "8px" }}>
            模型
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => setModel(m.id)}
                style={{
                  padding: "8px 12px",
                  borderRadius: "999px",
                  border: `1px solid ${model === m.id ? "#7c3aed" : "#e5e7eb"}`,
                  background: model === m.id ? "#f5f3ff" : "#fff",
                  color: model === m.id ? "#5b21b6" : "#4b5563",
                  fontSize: "13px",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <strong>{m.name}</strong>
                <span style={{ marginLeft: 6, opacity: 0.7, fontWeight: 400 }}>{m.desc}</span>
              </button>
            ))}
          </div>

          <div style={{ fontSize: "12px", fontWeight: 600, color: "#9ca3af", margin: "14px 0 8px" }}>
            场景预设
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPreset(p.id)}
                style={{
                  padding: "7px 12px",
                  borderRadius: "8px",
                  border: `1px solid ${preset === p.id ? "#6366f1" : "#e5e7eb"}`,
                  background: preset === p.id ? "#eef2ff" : "#fff",
                  color: preset === p.id ? "#4338ca" : "#4b5563",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          background: "#fff",
          borderRadius: "16px",
          border: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        <div style={{ flex: 1, overflow: "auto", padding: "20px" }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#c0c4cc" }}>
              <div style={{ fontSize: "56px", marginBottom: "12px" }}>💬</div>
              <p style={{ margin: "0 0 16px", fontSize: "16px" }}>选模型和场景，直接开聊</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
                {[
                  "写一条护肤精华的朋友圈文案",
                  "买家问色差怎么回复？",
                  "给保温杯起5个爆款标题",
                  "15秒口播：便携榨汁杯",
                ].map((t) => (
                  <button
                    key={t}
                    onClick={() => fillExample(t)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "999px",
                      border: "1px solid #e5e7eb",
                      background: "#f9fafb",
                      color: "#6b7280",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  marginBottom: "16px",
                  display: "flex",
                  justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div style={{ maxWidth: "78%" }}>
                  <div
                    style={{
                      padding: "12px 16px",
                      borderRadius: "14px",
                      background:
                        msg.role === "user"
                          ? "linear-gradient(135deg, #7c3aed, #6366f1)"
                          : "#f3f4f6",
                      color: msg.role === "user" ? "#fff" : "#1a1a2e",
                      fontSize: "14px",
                      lineHeight: 1.65,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    {msg.content}
                  </div>
                  {msg.role === "assistant" && (
                    <button
                      onClick={() => navigator.clipboard?.writeText(msg.content)}
                      style={{
                        marginTop: "6px",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        border: "1px solid #e5e7eb",
                        background: "#fff",
                        color: "#6b7280",
                        fontSize: "11px",
                        cursor: "pointer",
                      }}
                    >
                      复制
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div style={{ color: "#9ca3af", fontSize: "14px" }}>AI 正在思考...</div>
          )}
          <div ref={bottomRef} />
        </div>

        <div
          style={{
            padding: "16px",
            borderTop: "1px solid #e5e7eb",
            display: "flex",
            gap: "10px",
            background: "#fff",
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              preset === "copy"
                ? "输入产品卖点，生成文案..."
                : preset === "cs"
                  ? "输入买家问题..."
                  : "输入消息，Enter 发送..."
            }
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              fontSize: "14px",
              outline: "none",
            }}
          />
          <button
            onClick={handleSend}
            disabled={loading}
            style={{
              padding: "12px 24px",
              borderRadius: "12px",
              border: "none",
              background: loading
                ? "#c4b5fd"
                : "linear-gradient(135deg, #7c3aed, #6366f1)",
              color: "#fff",
              fontSize: "14px",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}
