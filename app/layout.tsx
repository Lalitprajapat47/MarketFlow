import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GlobalFeedback } from "@/components/GlobalFeedback";

import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import "./globals.css";

import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans-ui",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MarketFlow AI — Autonomous Marketing Studio",
  description:
    "Turn one product input into a complete marketing campaign — SEO blog, social posts and a marketing banner, generated, scheduled and published automatically.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${bricolage.variable} ${instrumentSerif.variable} ${lora.variable} h-full`}
    >
      <body className="min-h-full bg-background font-sans text-foreground antialiased selection:bg-coral/20 selection:text-coral">
        <GlobalFeedback />
        {children}
      </body>
    </html>
  );
}