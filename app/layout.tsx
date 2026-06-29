import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

// ⬇️ Adjust this import to match your project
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
      <body suppressHydrationWarning>
        <Navbar />
        {children}
      </body>
    </html>
  );
}