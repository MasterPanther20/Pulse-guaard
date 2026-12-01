"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RiskGauge } from "./RiskGauge";
import { AnalysisResult } from "@/types/analysis";
import { getRiskColor, getRiskEmoji } from "@/lib/utils";
import { useState } from "react";

interface ResultsPanelProps {
  result: AnalysisResult;
  source: "ai" | "rules";
  onScanAnother: () => void;
}

export function ResultsPanel({ result, source, onScanAnother }: ResultsPanelProps) {
  const [copied, setCopied] = useState(false);
  const riskColor = getRiskColor(result.riskLevel);
  const emoji = getRiskEmoji(result.riskLevel);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
  };

  const handleCopy = async () => {
    const report = generateReport(result, source);
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Header row */}
      <motion.div variants={itemVariants} className="glass-card" style={{ padding: "28px" }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Gauge */}
          <div className="flex-shrink-0">
            <RiskGauge score={result.riskScore} level={result.riskLevel} />
          </div>

          {/* Verdict info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="section-label">Analysis Result</span>
              {source === "rules" && (
                <span
                  className="badge"
                  style={{
                    background: "rgba(245, 158, 11, 0.1)",
                    border: "1px solid rgba(245, 158, 11, 0.25)",
                    color: "#f59e0b",
                  }}
                >
                  Rule-based (No API Key)
                </span>
              )}
              {source === "ai" && (
                <span
                  className="badge"
                  style={{
                    background: "rgba(6, 182, 212, 0.1)",
                    border: "1px solid rgba(6, 182, 212, 0.25)",
                    color: "#06b6d4",
                  }}
                >
                  ✦ AI-Powered
                </span>
              )}
            </div>

            <div
              className="text-2xl sm:text-3xl font-bold mb-3"
              style={{ color: riskColor }}
            >
              {emoji} {result.verdict}
            </div>

            <div className="flex flex-wrap gap-3">
              {result.scamType && (
                <div
                  className="badge"
                  style={{
                    background: `${riskColor}15`,
                    border: `1px solid ${riskColor}30`,
                    color: riskColor,
                  }}
                >
                  📂 {result.scamType}
                </div>
              )}
              <div
                className="badge"
                style={{
                  background: "rgba(99, 102, 241, 0.1)",
                  border: "1px solid rgba(99, 102, 241, 0.25)",
                  color: "#818cf8",
                }}
              >
                🎯 {result.confidence}% Confidence
              </div>
            </div>

            {/* Explanation */}
            <p
              className="mt-4 text-sm leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              {result.explanation}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Red Flags */}
      {result.redFlags.length > 0 && (
        <motion.div variants={itemVariants} className="glass-card" style={{ padding: "24px 28px" }}>
          <div className="section-label">🚩 Red Flags Detected ({result.redFlags.length})</div>
          <div
            className="flex gap-3 overflow-x-auto pb-2"
            style={{ scrollbarWidth: "thin" }}
          >
            {result.redFlags.map((flag, i) => (
              <motion.div
                key={i}
                className="red-flag-card"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.08 }}
              >
                <span style={{ fontSize: "1.4rem" }}>{flag.icon}</span>
                <div
                  className="font-semibold text-sm"
                  style={{ color: "#ef4444" }}
                >
                  {flag.title}
                </div>
                <div
                  className="text-xs leading-snug"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {flag.description}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Advice */}
      {result.advice.length > 0 && (
        <motion.div variants={itemVariants} className="glass-card" style={{ padding: "24px 28px" }}>
          <div className="section-label">🛡️ Recommended Actions</div>
          <div className="space-y-3">
            {result.advice.map((item, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-3"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
              >
                <div
                  className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    background: `${riskColor}18`,
                    border: `1px solid ${riskColor}30`,
                    color: riskColor,
                  }}
                >
                  {i + 1}
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Detected URLs */}
      {result.detectedUrls.length > 0 && (
        <motion.div variants={itemVariants} className="glass-card" style={{ padding: "24px 28px" }}>
          <div className="section-label">🔗 Detected URLs ({result.detectedUrls.length})</div>
          <div className="space-y-2">
            {result.detectedUrls.map((urlItem, i) => (
              <div
                key={i}
                className="url-pill"
                style={{
                  background: urlItem.suspicious
                    ? "rgba(239, 68, 68, 0.07)"
                    : "rgba(16, 185, 129, 0.07)",
                  border: urlItem.suspicious
                    ? "1px solid rgba(239, 68, 68, 0.2)"
                    : "1px solid rgba(16, 185, 129, 0.2)",
                }}
              >
                <span style={{ fontSize: "0.9rem" }}>
                  {urlItem.suspicious ? "⚠️" : "✅"}
                </span>
                <span
                  className="flex-1 font-mono"
                  style={{
                    color: urlItem.suspicious ? "#ef4444" : "#10b981",
                    fontSize: "0.75rem",
                  }}
                >
                  {urlItem.url}
                </span>
                {urlItem.reason && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{
                      background: "rgba(239, 68, 68, 0.1)",
                      color: "#ef4444",
                    }}
                  >
                    {urlItem.reason}
                  </span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div
        variants={itemVariants}
        className="flex flex-wrap gap-4"
        style={{ marginTop: "12px" }}
      >
        <button
          onClick={onScanAnother}
          className="btn-primary flex-1"
          style={{ padding: "16px 24px", fontSize: "0.95rem", fontWeight: 700, borderRadius: 12, minWidth: 160 }}
        >
          🔍 Scan Another
        </button>

        <button
          onClick={handleCopy}
          className="flex-1 transition-all"
          style={{
            padding: "16px 24px",
            fontSize: "0.95rem",
            fontWeight: 700,
            borderRadius: 12,
            minWidth: 160,
            background: copied ? "rgba(16, 185, 129, 0.12)" : "var(--bg-card)",
            border: copied ? "1px solid rgba(16, 185, 129, 0.35)" : "1px solid var(--border)",
            color: copied ? "#10b981" : "var(--text-secondary)",
          }}
        >
          {copied ? "✓ Copied!" : "📋 Copy Report"}
        </button>
      </motion.div>
    </motion.div>
  );
}

function generateReport(result: AnalysisResult, source: "ai" | "rules"): string {
  const emoji = getRiskEmoji(result.riskLevel);
  const lines = [
    `╔══════════════════════════════════════╗`,
    `║        PulseGuard AI — Scan Report    ║`,
    `╚══════════════════════════════════════╝`,
    ``,
    `${emoji} VERDICT: ${result.verdict}`,
    `📊 RISK SCORE: ${result.riskScore}/100 | CONFIDENCE: ${result.confidence}%`,
    result.scamType ? `📂 SCAM TYPE: ${result.scamType}` : "",
    `🤖 SOURCE: ${source === "ai" ? "AI-Powered Analysis" : "Rule-Based Analysis"}`,
    ``,
    `EXPLANATION:`,
    result.explanation,
    ``,
  ];

  if (result.redFlags.length > 0) {
    lines.push(`🚩 RED FLAGS (${result.redFlags.length}):`);
    result.redFlags.forEach((f) => lines.push(`  ${f.icon} ${f.title}: ${f.description}`));
    lines.push(``);
  }

  if (result.advice.length > 0) {
    lines.push(`🛡️ RECOMMENDED ACTIONS:`);
    result.advice.forEach((a, i) => lines.push(`  ${i + 1}. ${a}`));
    lines.push(``);
  }

  if (result.detectedUrls.length > 0) {
    lines.push(`🔗 DETECTED URLS:`);
    result.detectedUrls.forEach((u) =>
      lines.push(`  ${u.suspicious ? "⚠️" : "✅"} ${u.url}`)
    );
    lines.push(``);
  }

  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`Generated by PulseGuard AI • HackPulse 2026`);
  lines.push(new Date(result.timestamp).toLocaleString());

  return lines.filter((l) => l !== undefined).join("\n");
}
