"use client";

import { motion } from "framer-motion";

interface RiskGaugeProps {
  score: number;
  level: "safe" | "medium" | "high" | "critical";
  animated?: boolean;
}

const LEVEL_COLORS = {
  safe: "#10b981",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

const LEVEL_LABELS = {
  safe: "SAFE",
  medium: "SUSPICIOUS",
  high: "HIGH RISK",
  critical: "CRITICAL",
};

export function RiskGauge({ score, level }: RiskGaugeProps) {
  const color = LEVEL_COLORS[level];
  const label = LEVEL_LABELS[level];

  // SVG parameters — cy=95 so the bottom of the 260° arc (y≈173) stays inside 200px height
  const cx = 110;
  const cy = 95;
  const r = 80;
  const startAngle = -220;
  const totalAngle = 260;
  const circumference = 2 * Math.PI * r;
  const arcLength = (totalAngle / 360) * circumference;
  const filled = (score / 100) * arcLength;
  const dashOffset = arcLength - filled;

  function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
    const angleRad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
  }

  function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
    const s = polarToCartesian(cx, cy, r, startAngle);
    const e = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  }

  const trackPath = describeArc(cx, cy, r, startAngle, startAngle + totalAngle);
  const needleAngle = startAngle + (score / 100) * totalAngle;
  const needleEnd = polarToCartesian(cx, cy, r - 12, needleAngle);
  const needleBase1 = polarToCartesian(cx, cy, 10, needleAngle + 90);
  const needleBase2 = polarToCartesian(cx, cy, 10, needleAngle - 90);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* SVG — 220×200 so the full 260° arc (max y ≈ 175) is never clipped */}
      <div style={{ position: "relative", width: 220, height: 200 }}>
        <svg
          width="220"
          height="200"
          viewBox="0 0 220 200"
          style={{ filter: `drop-shadow(0 0 18px ${color}40)` }}
        >
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="35%" stopColor="#f59e0b" />
              <stop offset="65%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>

          {/* Track (dark background) */}
          <path
            d={trackPath}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Rainbow tint track (very faint) */}
          <path
            d={trackPath}
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.18"
          />

          {/* Animated filled arc */}
          <motion.path
            d={trackPath}
            fill="none"
            stroke={color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            initial={{ strokeDashoffset: arcLength }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.15 }}
          />

          {/* Needle */}
          <motion.polygon
            points={`${needleBase1.x},${needleBase1.y} ${needleBase2.x},${needleBase2.y} ${needleEnd.x},${needleEnd.y}`}
            fill={color}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 1.3 }}
          />

          {/* Centre pivot */}
          <circle cx={cx} cy={cy} r="14" fill="var(--bg-card)" stroke={color} strokeWidth="2.5" />
          <circle cx={cx} cy={cy} r="5" fill={color} />

          {/* Score number */}
          <text
            x={cx}
            y={cy + 34}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="32"
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            {score}
          </text>
          <text
            x={cx}
            y={cy + 52}
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize="11"
            fontWeight="500"
            fontFamily="Inter, sans-serif"
          >
            / 100
          </text>
        </svg>
      </div>

      {/* Level badge */}
      <div
        className="badge"
        style={{
          background: `${color}18`,
          border: `1px solid ${color}40`,
          color: color,
          fontSize: "0.68rem",
          letterSpacing: "0.14em",
          padding: "6px 18px",
        }}
      >
        {label}
      </div>
    </div>
  );
}
