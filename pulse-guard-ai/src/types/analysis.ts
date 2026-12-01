export interface RedFlag {
  icon: string;
  title: string;
  description: string;
}

export interface DetectedUrl {
  url: string;
  suspicious: boolean;
  reason?: string;
}

export interface AnalysisResult {
  riskScore: number; // 0-100
  riskLevel: "safe" | "medium" | "high" | "critical";
  verdict: string;
  confidence: number; // 0-100
  redFlags: RedFlag[];
  explanation: string;
  advice: string[];
  detectedUrls: DetectedUrl[];
  scamType?: string;
  timestamp: number;
  inputText: string;
}

export interface StoredAnalysis {
  id: string;
  result: AnalysisResult;
  createdAt: number;
}

export const EXAMPLE_MESSAGES = {
  bankPhishing: {
    label: "Bank Phishing",
    icon: "🏦",
    text: `URGENT: Your Bank of America account has been compromised! Verify your identity immediately or your account will be suspended within 24 hours. Click here: http://bankofamerica-secure-verify.tk/login?ref=urgent and enter your full SSN, card number, and OTP to restore access. Customer Service: 1-800-555-FAKE`,
  },
  cryptoScam: {
    label: "Crypto Scam",
    icon: "₿",
    text: `Hey! I'm a financial advisor at CryptoVault Pro. My AI trading bot made 847% profit last month. Minimum investment $500 USDT → guaranteed 30% returns weekly. Limited spots! Send to wallet: 0xABCDEF123456... Our VIP group shows daily proof. Don't miss this opportunity, spots filling fast! WhatsApp me now.`,
  },
  romanceScam: {
    label: "Romance Scam",
    icon: "💔",
    text: `My darling, I'm a US Army doctor stationed in Syria. I've fallen deeply in love with you these past weeks. Unfortunately I'm facing an emergency - my deployment funds are frozen and I need $2,000 via Western Union to get emergency leave and finally meet you in person. Once I'm back I'll repay everything triple. You're the only one I trust.`,
  },
  fakeJob: {
    label: "Fake Job Offer",
    icon: "💼",
    text: `Congratulations! You've been selected for our Work-From-Home Data Entry position. Earn $50-100/hour, flexible hours, no experience needed! To activate your position, pay a one-time training kit fee of $150 via Zelle to secure your spot. Start earning within 48 hours. Reply YES to confirm. Limited positions available!`,
  },
  safeAlert: {
    label: "Safe Bank Alert",
    icon: "✅",
    text: `Chase Bank: A purchase of $45.99 was made at Starbucks on your card ending in 4521. If you did not make this purchase, call the number on the back of your card. This is an automated alert. Do not reply to this message.`,
  },
} as const;
