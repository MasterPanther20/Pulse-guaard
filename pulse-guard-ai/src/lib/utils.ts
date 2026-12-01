import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extractUrls(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
  return text.match(urlRegex) || [];
}

export function getRiskLevel(score: number): "safe" | "medium" | "high" | "critical" {
  if (score <= 25) return "safe";
  if (score <= 50) return "medium";
  if (score <= 75) return "high";
  return "critical";
}

export function getRiskColor(level: "safe" | "medium" | "high" | "critical"): string {
  switch (level) {
    case "safe": return "#10b981";
    case "medium": return "#f59e0b";
    case "high": return "#f97316";
    case "critical": return "#ef4444";
  }
}

export function getRiskLabel(level: "safe" | "medium" | "high" | "critical"): string {
  switch (level) {
    case "safe": return "Safe";
    case "medium": return "Suspicious";
    case "high": return "High Risk";
    case "critical": return "Definite Scam";
  }
}

export function getRiskEmoji(level: "safe" | "medium" | "high" | "critical"): string {
  switch (level) {
    case "safe": return "✅";
    case "medium": return "⚠️";
    case "high": return "🚨";
    case "critical": return "🛑";
  }
}
