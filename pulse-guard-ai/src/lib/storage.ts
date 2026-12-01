import { StoredAnalysis } from "@/types/analysis";

const STORAGE_KEY = "pulseguard_analyses";
const MAX_STORED = 3;

export function getStoredAnalyses(): StoredAnalysis[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAnalysis(analysis: StoredAnalysis): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getStoredAnalyses();
    const updated = [analysis, ...existing].slice(0, MAX_STORED);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredAnalyses(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("pulseguard_apikey") || "";
}

export function saveApiKey(key: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("pulseguard_apikey", key);
}
