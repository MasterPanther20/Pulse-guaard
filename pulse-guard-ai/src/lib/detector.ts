import { AnalysisResult, RedFlag, DetectedUrl } from "@/types/analysis";
import { extractUrls, getRiskLevel } from "@/lib/utils";

// Rule-based fallback detector (no API key needed)
export function ruleBasedDetection(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  let score = 0;
  const redFlags: RedFlag[] = [];
  const advice: string[] = [];

  // Urgency patterns
  if (/urgent|immediately|within \d+ hour|expires|last chance|act now|limited time/i.test(text)) {
    score += 20;
    redFlags.push({
      icon: "⏰",
      title: "Artificial Urgency",
      description: "Creates pressure to act quickly without time to think.",
    });
  }

  // Financial requests
  if (/send money|wire transfer|western union|zelle|bitcoin|crypto|usdt|gift card|paypal/i.test(text)) {
    score += 25;
    redFlags.push({
      icon: "💰",
      title: "Suspicious Payment Request",
      description: "Requests unusual or irreversible payment methods.",
    });
  }

  // Credential harvesting
  if (/password|ssn|social security|cvv|pin|otp|verification code|account number|card number/i.test(text)) {
    score += 30;
    redFlags.push({
      icon: "🔑",
      title: "Credential Request",
      description: "Asks for sensitive personal or financial information.",
    });
  }

  // Suspicious URLs
  const urls = extractUrls(text);
  const suspiciousUrls: DetectedUrl[] = [];
  urls.forEach((url) => {
    const isSuspicious =
      /\.tk|\.ml|\.ga|\.cf|\.bit\.ly|tinyurl|secure.*login|verify.*account|update.*info/i.test(url);
    suspiciousUrls.push({ url, suspicious: isSuspicious, reason: isSuspicious ? "Suspicious domain pattern" : undefined });
    if (isSuspicious) {
      score += 15;
    }
  });

  // Romance/emotional manipulation
  if (/i love you|fallen for you|soulmate|destiny|my darling|army|deployed|stuck|emergency|hospital/i.test(text)) {
    score += 15;
    redFlags.push({
      icon: "💔",
      title: "Emotional Manipulation",
      description: "Uses romantic or emotional language to build false trust.",
    });
  }

  // Investment promises
  if (/guaranteed|% return|profit|investment|trading bot|passive income|get rich/i.test(text)) {
    score += 20;
    redFlags.push({
      icon: "📈",
      title: "Unrealistic Investment Claims",
      description: "Promises guaranteed or unusually high returns.",
    });
  }

  // Too good to be true
  if (/you.ve been selected|congratulations|you won|prize|lottery|inherit/i.test(text)) {
    score += 15;
    redFlags.push({
      icon: "🎰",
      title: "Too Good to Be True",
      description: "Unsolicited winning or prize notifications are almost always scams.",
    });
  }

  // Upfront payment
  if (/pay.*fee|training fee|registration fee|processing fee|release your/i.test(text)) {
    score += 20;
    redFlags.push({
      icon: "🪤",
      title: "Advance Fee Fraud",
      description: "Requires upfront payment before receiving promised reward.",
    });
  }

  score = Math.min(score, 100);
  const riskLevel = getRiskLevel(score);

  // Build advice
  if (score > 60) {
    advice.push("Do NOT click any links or download any attachments.");
    advice.push("Never provide personal information, passwords, or payment details.");
    advice.push("Block and report the sender immediately.");
    advice.push("If you already shared information, contact your bank and change passwords.");
  } else if (score > 30) {
    advice.push("Exercise extreme caution before responding.");
    advice.push("Verify the sender's identity through official channels.");
    advice.push("Do not click links — navigate to official websites directly.");
  } else {
    advice.push("This message appears legitimate, but always verify important requests.");
    advice.push("Contact the organization directly using official contact information.");
  }

  const verdicts: Record<string, string> = {
    safe: "Appears Legitimate",
    medium: "Potentially Suspicious",
    high: "High Risk — Likely Scam",
    critical: "Definite Scam — Do Not Engage",
  };

  return {
    riskScore: score,
    riskLevel,
    verdict: verdicts[riskLevel],
    confidence: 65,
    redFlags,
    explanation:
      score > 60
        ? "Multiple high-risk patterns detected including urgency tactics, suspicious payment requests, and credential harvesting. This message exhibits classic scam characteristics."
        : score > 30
        ? "Some suspicious patterns detected. This message warrants careful scrutiny before any action is taken."
        : "No major red flags detected by rule-based analysis. The message appears consistent with legitimate communication.",
    advice,
    detectedUrls: suspiciousUrls,
    timestamp: Date.now(),
    inputText: text,
  };
}

export const SYSTEM_PROMPT = `You are PulseGuard AI, an elite cybersecurity AI assistant specializing in scam detection as of 2026. Your task is to analyze messages for scam indicators with extreme accuracy.

Analyze the provided message and return a JSON object with this EXACT structure:
{
  "riskScore": <number 0-100>,
  "riskLevel": <"safe" | "medium" | "high" | "critical">,
  "verdict": <concise verdict string>,
  "confidence": <number 0-100>,
  "scamType": <string or null>,
  "redFlags": [
    {
      "icon": <single emoji>,
      "title": <short title>,
      "description": <one sentence explanation>
    }
  ],
  "explanation": <2-3 sentence detailed explanation>,
  "advice": [<actionable advice strings, 3-5 items>],
  "detectedUrls": [
    {
      "url": <url string>,
      "suspicious": <boolean>,
      "reason": <string or null>
    }
  ]
}

Risk scoring:
- 0-25: SAFE (legitimate, no red flags)
- 26-50: MEDIUM (suspicious, some red flags)
- 51-75: HIGH (likely scam, clear patterns)
- 76-100: CRITICAL (definite scam, multiple severe indicators)

2026 Scam Patterns to detect:
1. Phishing: fake bank/service alerts, credential harvesting, fake login pages
2. Advance Fee Fraud: upfront payments, training fees, processing fees
3. Investment Scams: crypto pump-and-dump, AI trading bots, guaranteed returns, pig-butchering
4. Romance Scams: fake military/doctors, long-distance relationships, emergency money requests
5. Impersonation: fake government agencies, tech support, CEO fraud
6. Job Scams: fake WFH jobs, mystery shopper, data entry with upfront fees
7. Lottery/Prize: unsolicited winnings, inheritance claims
8. OTP/SIM Swap: requests for one-time passwords, verification codes
9. Deepfake Impersonation: AI voice/video scams claiming urgency
10. QR Code Scams: malicious QR codes in physical/digital contexts
11. Package Delivery Scams: fake USPS/FedEx/UPS with payment requests
12. Tax Scams: IRS/HMRC impersonation with immediate payment demands

Legitimate patterns (low risk):
- Real bank transaction alerts (no links to click, standard format)
- Two-factor authentication codes from known services
- Package tracking with official carrier branding
- Calendar/appointment reminders

Be precise, professional, and thorough. Return ONLY valid JSON, no markdown.`;
