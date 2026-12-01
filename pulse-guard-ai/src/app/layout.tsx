import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "PulseGuard AI — Instant Scam Detection",
  description:
    "PulseGuard AI instantly detects scams in any message — SMS, email, WhatsApp, or links. Powered by Claude. Built for HackPulse 2026.",
  keywords: [
    "scam detector",
    "phishing detection",
    "AI cybersecurity",
    "fraud protection",
    "PulseGuard",
  ],
  openGraph: {
    title: "PulseGuard AI — Instant Scam Detection",
    description: "Protect yourself from scams in seconds. Paste any suspicious message and get an instant AI risk analysis.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={inter.variable} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#080c14" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
