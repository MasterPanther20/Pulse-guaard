"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResultsPanel } from "@/components/ResultsPanel";
import { Sidebar } from "@/components/Sidebar";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { AnalysisResult, EXAMPLE_MESSAGES, StoredAnalysis } from "@/types/analysis";
import { getStoredAnalyses, saveAnalysis, getApiKey, saveApiKey } from "@/lib/storage";

const MAX_CHARS = 5000;

export default function Home() {
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [resultSource, setResultSource] = useState<"ai" | "rules">("rules");
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [storedAnalyses, setStoredAnalyses] = useState<StoredAnalysis[]>([]);

  // API key banner state
  const [apiKey, setApiKey] = useState("");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keySaved, setKeySaved] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load stored analyses + API key on mount
  useEffect(() => {
    setStoredAnalyses(getStoredAnalyses());
    const saved = getApiKey();
    setApiKey(saved);
    setApiKeyInput(saved);
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  }, [isDark]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 300)}px`;
    }
  }, [text]);

  const handleSaveKey = () => {
    saveApiKey(apiKeyInput);
    setApiKey(apiKeyInput);
    setKeySaved(true);
    setTimeout(() => {
      setKeySaved(false);
      if (apiKeyInput) setShowKeyInput(false);
    }, 1500);
  };

  const handleAnalyze = useCallback(async () => {
    if (!text.trim() || isLoading) return;
    setError(null);
    setResult(null);
    setIsLoading(true);
    setLoadingStage(0);

    const stageTimer1 = setTimeout(() => setLoadingStage(1), 600);
    const stageTimer2 = setTimeout(() => setLoadingStage(2), 1400);
    const stageTimer3 = setTimeout(() => setLoadingStage(3), 2400);

    try {
      const key = getApiKey();
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, apiKey: key || undefined }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      setResult(data.result);
      setResultSource(data.source || "rules");

      const stored: StoredAnalysis = {
        id: crypto.randomUUID(),
        result: data.result,
        createdAt: Date.now(),
      };
      saveAnalysis(stored);
      setStoredAnalyses(getStoredAnalyses());

      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
      clearTimeout(stageTimer3);
      setIsLoading(false);
    }
  }, [text, isLoading]);

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      setText(clipText.slice(0, MAX_CHARS));
      textareaRef.current?.focus();
    } catch {
      setError("Clipboard access denied. Please paste manually.");
    }
  };

  const handleExample = (key: keyof typeof EXAMPLE_MESSAGES) => {
    setText(EXAMPLE_MESSAGES[key].text);
    setResult(null);
    setError(null);
    textareaRef.current?.focus();
  };

  const handleScanAnother = () => {
    setResult(null);
    setError(null);
    setText("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoadStored = (index: number) => {
    const stored = storedAnalyses[index];
    if (stored) {
      setResult(stored.result);
      setResultSource("rules");
      setText(stored.result.inputText);
    }
  };

  const hasKey = Boolean(apiKey);

  return (
    <div className="min-h-screen bg-grid" style={{ background: "var(--bg-primary)" }}>
      {/* Ambient glow orbs */}
      <div style={{ position: "fixed", top: "-20%", left: "-10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(6, 182, 212, 0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "-20%", right: "-10%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(59, 130, 246, 0.06) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1 }}>

        {/* ════════ HEADER ════════ */}
        <header style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-glass)", backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 40px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <motion.div animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} style={{ fontSize: "1.6rem" }}>
                🛡️
              </motion.div>
              <div>
                <span className="font-black text-xl gradient-text" style={{ letterSpacing: "-0.02em" }}>PulseGuard</span>
                <span className="font-black text-xl" style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}> AI</span>
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-3">
              <span className="badge hidden sm:inline-flex" style={{ background: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.25)", color: "#60a5fa", fontSize: "0.68rem" }}>
                ✦ HackPulse 2026
              </span>
              <button
                onClick={() => setIsDark(!isDark)}
                className="px-3 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                {isDark ? "☀️" : "🌙"}
              </button>
            </div>
          </div>
        </header>

        {/* ════════ HERO ════════ */}
        <section style={{ padding: "72px 40px 40px", textAlign: "center", maxWidth: 860, margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] as const }}>
            {/* Floating badge */}
            <div className="flex justify-center mb-8">
              <motion.div
                className="badge"
                style={{ background: "rgba(6, 182, 212, 0.1)", border: "1px solid rgba(6, 182, 212, 0.25)", color: "#06b6d4", padding: "8px 20px", fontSize: "0.8rem" }}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <span>●</span> Live Scam Detection Powered by Claude 3.5 Sonnet
              </motion.div>
            </div>

            <h1 className="font-black mb-5" style={{ fontSize: "clamp(2.4rem, 6vw, 4rem)", lineHeight: 1.08, letterSpacing: "-0.03em", color: "var(--text-primary)" }}>
              Instant AI{" "}
              <span className="gradient-text">Scam Detection</span>
            </h1>

            <p className="text-lg mb-3" style={{ color: "var(--text-secondary)", maxWidth: 580, margin: "0 auto 12px" }}>
              Protect yourself in seconds. Paste any suspicious message and let PulseGuard AI detect scams with professional-grade accuracy.
            </p>

            <p className="text-sm" style={{ color: "var(--text-muted)", marginBottom: 32 }}>
              SMS • Email • WhatsApp • URLs • Investment offers • Job listings
            </p>

            <button
              onClick={() => {
                document.getElementById('input-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => textareaRef.current?.focus(), 500);
              }}
              className="btn-primary"
              style={{ padding: "14px 32px", borderRadius: 12, fontSize: "1rem", fontWeight: 700 }}
            >
              Get Started ↓
            </button>
          </motion.div>
        </section>

        {/* ════════ API STATUS BANNER ════════ */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          style={{ maxWidth: 1400, margin: "0 auto", padding: "0 40px 36px" }}
        >
          <AnimatePresence mode="wait">
            {hasKey ? (
              /* ── AI key is set ── */
              <motion.div
                key="active"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="glass-card"
                style={{ padding: "18px 28px", border: "1px solid rgba(16, 185, 129, 0.28)", background: "rgba(16, 185, 129, 0.05)" }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px #10b981", flexShrink: 0 }} />
                    <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#10b981" }}>AI Mode Active</span>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>— Claude powered analysis is enabled</span>
                  </div>
                  <button
                    onClick={() => setShowKeyInput(!showKeyInput)}
                    style={{ padding: "8px 18px", borderRadius: 10, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.25)", color: "#10b981", flexShrink: 0 }}
                  >
                    {showKeyInput ? "Hide" : "Change Key"}
                  </button>
                </div>

                <AnimatePresence>
                  {showKeyInput && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ overflow: "hidden" }}>
                      <div style={{ display: "flex", gap: 10, marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                        <input
                          type="password"
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder="sk-ant-..."
                          className="pg-input flex-1"
                          style={{ borderRadius: 10, padding: "11px 16px", fontSize: "0.85rem" }}
                        />
                        <button onClick={handleSaveKey} className="btn-primary" style={{ padding: "11px 22px", borderRadius: 10, fontSize: "0.85rem", fontWeight: 600, flexShrink: 0 }}>
                          {keySaved ? "✓ Saved" : "Update"}
                        </button>
                        <button
                          onClick={() => { saveApiKey(""); setApiKey(""); setApiKeyInput(""); setShowKeyInput(false); }}
                          style={{ padding: "11px 18px", borderRadius: 10, fontSize: "0.85rem", fontWeight: 600, cursor: "pointer", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.22)", color: "#ef4444", flexShrink: 0 }}
                        >
                          Remove
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              /* ── No key — prominent callout ── */
              <motion.div
                key="no-key"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="glass-card"
                style={{ padding: "26px 32px", border: "1px solid rgba(6, 182, 212, 0.22)", background: "rgba(6, 182, 212, 0.03)" }}
              >
                {/* Header row */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20, flexWrap: "wrap", marginBottom: showKeyInput ? 20 : 16 }}>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <span style={{ fontSize: "1.15rem" }}>⚡</span>
                      <span style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)" }}>Boost accuracy with AI</span>
                      <span className="badge" style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.28)", color: "#f59e0b", fontSize: "0.63rem", letterSpacing: "0.06em" }}>
                        OPTIONAL
                      </span>
                    </div>
                    <p style={{ fontSize: "0.85rem", lineHeight: 1.65, color: "var(--text-secondary)", maxWidth: 520 }}>
                      Currently using <strong style={{ color: "var(--text-primary)" }}>rule-based detection</strong> — works great, but adding your Anthropic key unlocks Claude for deeper, more accurate analysis.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowKeyInput(!showKeyInput)}
                    className="btn-primary"
                    style={{ padding: "12px 26px", borderRadius: 12, fontSize: "0.9rem", fontWeight: 700, flexShrink: 0 }}
                  >
                    {showKeyInput ? "✕ Cancel" : "🔑 Add API Key"}
                  </button>
                </div>

                {/* Expandable key input */}
                <AnimatePresence>
                  {showKeyInput && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{ overflow: "hidden" }}
                    >
                      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 20 }}>
                        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 12 }}>
                          Stored only in this browser — never sent to our servers.{" "}
                          <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer" style={{ color: "#06b6d4" }}>Get a key →</a>
                        </p>
                        <div style={{ display: "flex", gap: 10 }}>
                          <input
                            type="password"
                            value={apiKeyInput}
                            onChange={(e) => setApiKeyInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSaveKey()}
                            placeholder="Paste your Anthropic key: sk-ant-..."
                            className="pg-input flex-1"
                            style={{ borderRadius: 10, padding: "13px 16px", fontSize: "0.88rem" }}
                            autoFocus
                          />
                          <button
                            onClick={handleSaveKey}
                            disabled={!apiKeyInput.trim()}
                            className="btn-primary"
                            style={{ padding: "13px 28px", borderRadius: 10, fontSize: "0.88rem", fontWeight: 700, opacity: apiKeyInput.trim() ? 1 : 0.4, flexShrink: 0 }}
                          >
                            {keySaved ? "✓ Activated!" : "Activate AI"}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Bottom hint */}
                {!showKeyInput && (
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 4 }}>
                    ✓ Works without a key &nbsp;•&nbsp; ✓ Key stored locally only &nbsp;•&nbsp; ✓ Claude 3.5 Haiku for cost efficiency
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ════════ MAIN LAYOUT ════════ */}
        <div className="app-layout">
          {/* ── Main Content Column ── */}
          <main style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* ── Input Card ── */}
            <motion.div
              id="input-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
              className="glass-card"
              style={{ padding: "28px", position: "relative" }}
            >
              {/* Textarea */}
              <div style={{ position: "relative", marginBottom: 16 }}>
                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value.slice(0, MAX_CHARS));
                    setError(null);
                    if (result) setResult(null);
                  }}
                  placeholder={`Paste any suspicious message here…\n\nExamples:\n• 'URGENT: Your account will be suspended, click here to verify...'\n• 'Guaranteed 30% weekly returns on crypto investment!'\n• 'I'm a doctor stationed overseas and need your help...'`}
                  className="pg-input text-sm leading-relaxed"
                  style={{ minHeight: 180, padding: "18px 18px 36px", fontSize: "0.9rem" }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAnalyze();
                  }}
                />
                {/* Character count */}
                <div style={{ position: "absolute", bottom: 12, right: 14, fontSize: "0.72rem", color: text.length > MAX_CHARS * 0.9 ? "#f59e0b" : "var(--text-muted)" }}>
                  {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
                </div>
              </div>

              {/* Paste + Clear row */}
              <div className="flex items-center justify-between gap-3" style={{ marginBottom: 16 }}>
                <button onClick={handlePaste} className="chip" title="Read from clipboard">
                  📋 Paste from Clipboard
                </button>
                {text && (
                  <button onClick={() => { setText(""); setResult(null); setError(null); }} className="chip" style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.2)" }}>
                    ✕ Clear
                  </button>
                )}
              </div>

              {/* Example chips */}
              <div style={{ marginBottom: 4 }}>
                <p className="text-xs" style={{ color: "var(--text-muted)", marginBottom: 10 }}>Try an example:</p>
                <div className="flex flex-wrap gap-2">
                  {(Object.entries(EXAMPLE_MESSAGES) as [keyof typeof EXAMPLE_MESSAGES, { label: string; icon: string }][]).map(([key, val]) => (
                    <button key={key} onClick={() => handleExample(key)} className="chip">
                      {val.icon} {val.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divider" />

              {/* Analyze button */}
              <button
                onClick={handleAnalyze}
                disabled={!text.trim() || isLoading}
                className="btn-primary w-full flex items-center justify-center gap-3"
                style={{
                  padding: "18px 24px",
                  fontSize: "1.05rem",
                  letterSpacing: "0.01em",
                  fontWeight: 700,
                  borderRadius: 14,
                  opacity: !text.trim() || isLoading ? 0.5 : 1,
                  cursor: !text.trim() || isLoading ? "not-allowed" : "pointer",
                }}
              >
                {isLoading ? (
                  <>
                    <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>⟳</motion.span>
                    Analyzing...
                  </>
                ) : (
                  <>
                    🛡️ Analyze with PulseGuard AI
                    <span className="text-xs font-normal hidden sm:inline" style={{ opacity: 0.65 }}>(⌘+Enter)</span>
                  </>
                )}
              </button>
            </motion.div>

            {/* ── Error ── */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="glass-card"
                  style={{ padding: "16px 20px", border: "1px solid rgba(239, 68, 68, 0.3)", background: "rgba(239, 68, 68, 0.05)", display: "flex", alignItems: "flex-start", gap: 12 }}
                >
                  <span>⚠️</span>
                  <p className="text-sm" style={{ color: "#ef4444" }}>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Loading ── */}
            <AnimatePresence>
              {isLoading && <LoadingOverlay stage={loadingStage} />}
            </AnimatePresence>

            {/* ── Results ── */}
            <AnimatePresence>
              {result && !isLoading && (
                <div id="results">
                  <ResultsPanel result={result} source={resultSource} onScanAnother={handleScanAnother} />
                </div>
              )}
            </AnimatePresence>
          </main>

          {/* ── Sidebar ── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const }}
          >
            <Sidebar storedCount={storedAnalyses.length} onLoadStored={handleLoadStored} storedAnalyses={storedAnalyses} />
          </motion.div>
        </div>

        {/* ════════ FOOTER ════════ */}
        <footer style={{ borderTop: "1px solid var(--border)", padding: "40px", textAlign: "center", marginTop: 32 }}>
          <div style={{ maxWidth: 1400, margin: "0 auto" }}>
            <div className="flex flex-wrap justify-center gap-3 mb-5">
              {["🤖 Artificial Intelligence", "🔐 Cybersecurity", "💰 FinTech", "🌐 HackPulse 2026"].map((tag) => (
                <span key={tag} className="badge" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "6px 14px" }}>
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              PulseGuard AI • Built for HackPulse 2026 •{" "}
              <span className="gradient-text font-semibold">Protecting people from digital fraud</span>
            </p>
            <p className="text-xs mt-2" style={{ color: "var(--text-muted)", opacity: 0.6 }}>
              Results are for informational purposes. Always verify with official sources.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
