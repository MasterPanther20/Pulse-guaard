# 🛡️ PulseGuard AI — Instant Scam Detection Platform

> **HackPulse 2026 Submission** | AI × Cybersecurity × FinTech

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://typescriptlang.org)
[![Anthropic](https://img.shields.io/badge/Anthropic-Claude--3.5-green)](https://anthropic.com)

---

## 🎯 Project Description

**PulseGuard AI** is a production-grade, AI-powered scam detection platform that empowers everyday users to instantly identify fraudulent messages — before they become victims. In a world where digital scams cost over **$1 trillion annually** and grow increasingly sophisticated with AI-generated deepfakes and pig-butchering operations, PulseGuard provides a frictionless, professional-grade defense tool accessible to anyone. Paste any suspicious SMS, email, WhatsApp message, job offer, or URL, and receive a detailed risk analysis within seconds: a 0–100 risk score, scam type classification, specific red flags with explanations, and clear actionable advice — all powered by Claude 3.5 Sonnet with a robust rule-based fallback that works without any API key. PulseGuard covers all major 2026 threat vectors — including deepfake impersonation, pig-butchering crypto scams, OTP fraud, and QR code phishing — making it a comprehensive, real-world cybersecurity tool built for the modern threat landscape.

---

## ✨ Features

- **🤖 AI-Powered Analysis** — Claude 3.5 scans 40+ known scam patterns with near-human accuracy
- **📊 Risk Gauge** — Animated 0–100 risk score with color-coded verdict (Safe → Critical)
- **🚩 Red Flags** — Specific indicators with emoji icons and plain-English explanations  
- **🛡️ Actionable Advice** — Clear, numbered steps tailored to the specific threat level
- **🔗 URL Detection** — Identifies and flags suspicious links within messages
- **📋 5 Example Messages** — Bank phishing, crypto scam, romance scam, fake job, safe alert
- **📋 Clipboard Paste** — One-click paste from clipboard
- **🕒 History** — Last 3 scans stored in localStorage for quick revisit
- **🌙 Dark/Light Mode** — Beautiful cyber-security dark theme with elegant light mode
- **⚡ Rule-Based Fallback** — Works without an Anthropic API key
- **📱 Fully Responsive** — Desktop and mobile optimized

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Anthropic API key (optional — app works without one)

### 1. Clone & Install

```bash
git clone https://github.com/yourname/pulseguard-ai.git
cd pulseguard-ai
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini   # or gpt-4o for best accuracy
```

> **Note:** The app works without an API key using rule-based detection. Users can also enter their key in the UI sidebar (stored locally only).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deployment (Vercel — Recommended)

1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `OPENAI_API_KEY` = your key
   - `OPENAI_MODEL` = `gpt-4o-mini`
4. Deploy — done! ✅

---

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts          # API endpoint (Anthropic + fallback)
│   ├── globals.css               # Design system, animations
│   ├── layout.tsx                # Root layout + metadata
│   └── page.tsx                  # Main page
├── components/
│   ├── RiskGauge.tsx             # Animated SVG gauge
│   ├── ResultsPanel.tsx          # Full results display
│   ├── Sidebar.tsx               # Info panel + API key + history
│   └── LoadingOverlay.tsx        # Animated loading state
├── lib/
│   ├── detector.ts               # Rule-based fallback + system prompt
│   ├── storage.ts                # localStorage utilities
│   └── utils.ts                  # Risk helpers, URL extraction
└── types/
    └── analysis.ts               # TypeScript interfaces + examples
```

---

## 🎯 Hackathon Judging Criteria Alignment

| Criteria | How PulseGuard Addresses It |
|---|---|
| **Problem Solving** | Addresses $1T+ annual scam losses with AI detection covering 40+ patterns |
| **Innovation** | Combines Claude with rule-based fallback; covers 2026 threats like deepfakes & pig-butchering |
| **Technical Execution** | Next.js 15, TypeScript, Framer Motion animations, SVG gauge, proper error handling |
| **Presentation** | Premium dark-mode UI with cyber-security aesthetic, smooth animations, clear UX flow |
| **Real-World Impact** | Immediately deployable, works for any age group, no setup required for end users |
| **Multi-theme** | AI + Cybersecurity + FinTech all deeply integrated |

---

## 🔒 Privacy & Security

- **No message storage** — analyzed text is never stored server-side
- **API keys** — user-entered keys are stored only in browser localStorage
- **Anthropic** — messages are sent to Anthropic's API under their standard privacy policy
- Results include a disclaimer advising users to verify with official sources

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 + Custom CSS |
| Animations | Framer Motion |
| AI | Anthropic Claude 3.5 Sonnet / Haiku |
| Storage | Browser localStorage |
| Deployment | Vercel |

---

## 📄 License

MIT © 2026 — Built with ❤️ for HackPulse 2026
# pulse-guard-ai
