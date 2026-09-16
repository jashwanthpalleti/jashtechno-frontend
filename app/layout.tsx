import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

import Navbar from "./components/Navbar";
export const metadata: Metadata = {
  metadataBase: new URL("https://jashtechno.com"),
  title: "JashTechno — Software, cooked to order",
  description:
    "Independent software studio in New Jersey. We research how your business works, then build the software it runs on: AI document tools, voice agents, SaaS platforms, mobile apps, and internal systems.",
  keywords: [
    "software studio New Jersey",
    "AI document automation",
    "voice AI agent developer",
    "custom SaaS development",
    "PropTech software",
  ],
  openGraph: {
    title: "JashTechno — Software, cooked to order",
    description:
      "We build the software your business runs on. AI document tools, voice agents, SaaS, mobile, and internal systems.",
    url: "https://jashtechno.com",
    siteName: "JashTechno",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "JashTechno — Software, cooked to order" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Homepage fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,700;0,800;1,600;1,700&family=Spline+Sans:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {/* Portfolio page fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,700;1,9..144,400&family=JetBrains+Mono:wght@400;500&family=Inter+Tight:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <Navbar />
        {children}
      </body>
    </html>
  );
}