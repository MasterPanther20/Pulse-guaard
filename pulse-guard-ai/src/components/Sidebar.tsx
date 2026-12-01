"use client";

import { useState } from "react";
import { getApiKey, saveApiKey } from "@/lib/storage";

const SCAM_TRENDS = [
  {
    title: "AI Deepfake Impersonation",
    icon: "🤖",
    desc: "Scammers use AI-generated voices and video to impersonate family members, executives, or officials demanding urgent money transfers.",
  },
  {
    title: "Pig Butchering (Sha Zhu Pan)",
    icon: "🐷",
    desc: "Long-con romance + crypto investment scams. Victims are 'fattened up' with trust and fake profits before being wiped out.",
  },
  {
    title: "QR Code Phishing",
    icon: "📱",
    desc: "Malicious QR codes placed on parking meters, restaurants, and emails redirect users to credential-stealing fake sites.",
  },
  {
    title: "OTP/SIM Swap Fraud",
    icon: "📞",
    desc: "Attackers convince carriers to transfer your number, intercepting 2FA codes to drain bank accounts.",
  },
  {
    title: "Crypto Recovery Scams",
    icon: "₿",
    desc: "After losing to crypto scams, victims are targeted again with fake 'recovery services' that steal even more.",
  },
  {
    title: "Remote Access Trojans",
    icon: "💻",
    desc: "Fake tech support convinces victims to install software giving scammers full computer control.",
  },
];

interface SidebarProps {
  storedCount: number;
  onLoadStored: (index: number) => void;
  storedAnalyses: Array<{
    id: string;
    result: { riskScore: number; riskLevel: string; verdict: string; timestamp: number };
  }>;
}

const CARD: React.CSSProperties = { padding: "24px 22px" };
const CARD_GAP = 20;

export function Sidebar({ onLoadStored, storedAnalyses }: SidebarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const [keySaved, setKeySaved] = useState(false);
  const [keyVisible, setKeyVisible] = useState(false);

  const handleSaveKey = () => {
    saveApiKey(apiKey);
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2000);
  };

  const riskColors: Record<string, string> = {
    safe: "#10b981",
    medium: "#f59e0b",
    high: "#f97316",
    critical: "#ef4444",
  };

  return (
    <aside style={{ display: "flex", flexDirection: "column", gap: CARD_GAP }}>

      {/* ── API Key ── */}
      <div className="glass-card" style={CARD}>
        <div className="section-label">🔑 Anthropic API Key</div>
        <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", lineHeight: 1.6, marginBottom: 16 }}>
          Add your key for Claude powered analysis. Without it, rule-based detection is used.
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input
            type={keyVisible ? "text" : "password"}
            value={apiKey}
            onChange={(e) => setApiKeyState(e.target.value)}
            placeholder="sk-ant-..."
            className="pg-input flex-1"
            style={{ borderRadius: 10, padding: "10px 14px", fontSize: "0.82rem" }}
          />
          <button
            onClick={() => setKeyVisible(!keyVisible)}
            style={{
              padding: "10px 13px",
              borderRadius: 10,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            {keyVisible ? "🙈" : "👁️"}
          </button>
        </div>

        <button
          onClick={handleSaveKey}
          style={{
            width: "100%",
            padding: "11px",
            borderRadius: 10,
            fontSize: "0.83rem",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s",
            background: keySaved ? "rgba(16, 185, 129, 0.12)" : "rgba(6, 182, 212, 0.1)",
            border: keySaved ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(6, 182, 212, 0.25)",
            color: keySaved ? "#10b981" : "#06b6d4",
          }}
        >
          {keySaved ? "✓ Saved!" : "Save API Key (Local Only)"}
        </button>
      </div>

      {/* ── How it works ── */}
      <div className="glass-card" style={CARD}>
        <div className="section-label">⚡ How PulseGuard Works</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {[
            { step: "1", title: "Paste Any Message", desc: "SMS, email, WhatsApp, or any suspicious text." },
            { step: "2", title: "AI Deep Analysis", desc: "Claude 3.5 Sonnet scans for 40+ known scam patterns." },
            { step: "3", title: "Instant Risk Report", desc: "Get a score, verdict, red flags, and clear advice." },
          ].map((item) => (
            <div key={item.step} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  background: "rgba(6, 182, 212, 0.15)",
                  color: "#06b6d4",
                  border: "1px solid rgba(6, 182, 212, 0.28)",
                }}
              >
                {item.step}
              </div>
              <div>
                <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 3 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                  {item.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 2026 Scam Trends ── */}
      <div className="glass-card" style={CARD}>
        <div className="section-label">🌐 2026 Scam Trends</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {SCAM_TRENDS.map((trend, i) => (
            <div
              key={i}
              style={{
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid var(--border)",
              }}
            >
              <button
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  background: openIndex === i ? "rgba(6, 182, 212, 0.07)" : "transparent",
                  color: "var(--text-primary)",
                  cursor: "pointer",
                  border: "none",
                  textAlign: "left",
                  transition: "background 0.15s",
                  gap: 8,
                }}
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 500 }}>
                  <span style={{ fontSize: "1rem" }}>{trend.icon}</span>
                  <span style={{ fontSize: "0.8rem" }}>{trend.title}</span>
                </span>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    transition: "transform 0.2s",
                    transform: openIndex === i ? "rotate(180deg)" : "rotate(0deg)",
                    flexShrink: 0,
                  }}
                >
                  ▾
                </span>
              </button>
              {openIndex === i && (
                <div style={{ padding: "4px 14px 14px" }}>
                  <p style={{ fontSize: "0.78rem", lineHeight: 1.65, color: "var(--text-secondary)" }}>
                    {trend.desc}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Recent Scans ── */}
      {storedAnalyses.length > 0 && (
        <div className="glass-card" style={CARD}>
          <div className="section-label">🕒 Recent Scans</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {storedAnalyses.map((stored, i) => (
              <button
                key={stored.id}
                onClick={() => onLoadStored(i)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  cursor: "pointer",
                  transition: "opacity 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.75")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 5 }}>
                  <span
                    style={{
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      color: riskColors[stored.result.riskLevel] || "#94a3b8",
                    }}
                  >
                    Score: {stored.result.riskScore}/100
                  </span>
                  <span style={{ fontSize: "0.73rem", color: "var(--text-muted)" }}>
                    {new Date(stored.result.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-secondary)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {stored.result.verdict}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
