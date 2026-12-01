"use client";

import { motion } from "framer-motion";

interface LoadingOverlayProps {
  stage: number; // 0-3
}

const STAGES = [
  "Receiving message...",
  "Scanning for patterns...",
  "Analyzing with AI...",
  "Generating report...",
];

export function LoadingOverlay({ stage }: LoadingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="glass-card p-8 text-center"
      style={{ minHeight: 260 }}
    >
      {/* Animated radar */}
      <div className="flex justify-center mb-6">
        <div style={{ position: "relative", width: 100, height: 100 }}>
          {/* Pulsing rings */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "1px solid rgba(6, 182, 212, 0.3)",
              }}
              animate={{
                scale: [1, 1.8, 1.8],
                opacity: [0.6, 0, 0],
              }}
              transition={{
                duration: 2,
                delay: i * 0.6,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}

          {/* Shield icon */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(6, 182, 212, 0.1)",
              border: "1px solid rgba(6, 182, 212, 0.3)",
              borderRadius: "50%",
            }}
          >
            <motion.span
              style={{ fontSize: "2rem" }}
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              🛡️
            </motion.span>
          </div>
        </div>
      </div>

      {/* Stage text */}
      <motion.div
        key={stage}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="shimmer-text text-lg font-semibold mb-2"
      >
        {STAGES[Math.min(stage, STAGES.length - 1)]}
      </motion.div>

      <p className="text-sm" style={{ color: "var(--text-muted)" }}>
        Analyzing message for 40+ scam patterns
      </p>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mt-6">
        {STAGES.map((_, i) => (
          <motion.div
            key={i}
            className="rounded-full"
            style={{ width: 8, height: 8 }}
            animate={{
              background: i <= stage
                ? "#06b6d4"
                : "rgba(255,255,255,0.1)",
              scale: i === stage ? [1, 1.3, 1] : 1,
            }}
            transition={{
              duration: 0.8,
              repeat: i === stage ? Infinity : 0,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
