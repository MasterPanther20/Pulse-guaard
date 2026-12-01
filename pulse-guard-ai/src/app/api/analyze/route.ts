import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { ruleBasedDetection, SYSTEM_PROMPT } from "@/lib/detector";
import { AnalysisResult } from "@/types/analysis";
import { extractUrls, getRiskLevel } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, apiKey } = body as { text: string; apiKey?: string };

    if (!text || text.trim().length < 5) {
      return NextResponse.json({ error: "Message too short to analyze." }, { status: 400 });
    }

    if (text.trim().length > 5000) {
      return NextResponse.json({ error: "Message too long. Please limit to 5000 characters." }, { status: 400 });
    }

    // Try Anthropic if key is available
    const anthropicKey = apiKey || process.env.ANTHROPIC_API_KEY;

    if (anthropicKey) {
      try {
        const client = new Anthropic({ apiKey: anthropicKey });

        const message = await client.messages.create({
          model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest",
          max_tokens: 1500,
          temperature: 0.1,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: "user",
              content: `Analyze this message for scam indicators:\n\n---\n${text}\n---\n\nReturn only valid JSON without any markdown formatting.`,
            },
          ],
        });

        let raw = "";
        if (message.content[0].type === "text") {
          raw = message.content[0].text;
        }

        // Clean markdown backticks if Claude added them
        raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();

        if (!raw) throw new Error("Empty response from Anthropic");

        const parsed = JSON.parse(raw);

        // Ensure all required fields are present
        const result: AnalysisResult = {
          riskScore: Math.min(100, Math.max(0, Number(parsed.riskScore) || 0)),
          riskLevel: parsed.riskLevel || getRiskLevel(Number(parsed.riskScore) || 0),
          verdict: parsed.verdict || "Analysis complete",
          confidence: Math.min(100, Math.max(0, Number(parsed.confidence) || 80)),
          scamType: parsed.scamType || undefined,
          redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
          explanation: parsed.explanation || "",
          advice: Array.isArray(parsed.advice) ? parsed.advice : [],
          detectedUrls: Array.isArray(parsed.detectedUrls)
            ? parsed.detectedUrls
            : extractUrls(text).map((url) => ({ url, suspicious: false })),
          timestamp: Date.now(),
          inputText: text,
        };

        return NextResponse.json({ result, source: "ai" });
      } catch (aiError) {
        console.error("Anthropic error, falling back to rule-based:", aiError);
        // Fall through to rule-based
      }
    }

    // Fallback: rule-based detection
    const result = ruleBasedDetection(text);
    return NextResponse.json({ result, source: "rules" });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
  }
}
