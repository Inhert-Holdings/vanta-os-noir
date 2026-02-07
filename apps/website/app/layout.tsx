import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope, Sora } from "next/font/google";
import "@vanta/ui/styles/tokens.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3005";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap"
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vanta OS · Quiet Luxury Restaurant POS",
    template: "%s · Vanta OS"
  },
  description:
    "Vanta OS is a local-first restaurant POS, KDS, and Admin system with premium UI, real-time sync, and offline-ready reliability. Powered by Inhert Studio.",
  keywords: [
    "restaurant POS",
    "KDS",
    "kitchen display system",
    "local-first POS",
    "offline POS",
    "restaurant software",
    "table management",
    "order management",
    "Vanta OS",
    "Inhert Studio"
  ],
  alternates: {
    canonical: siteUrl
  },
  openGraph: {
    title: "Vanta OS · Quiet Luxury Restaurant OS",
    description:
      "Local-first POS/KDS/Admin built for premium dining. Real-time lanes, table universe, reporting, and branded workflows.",
    url: siteUrl,
    siteName: "Vanta OS",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Vanta OS · Quiet Luxury Restaurant OS",
    description:
      "Local-first POS/KDS/Admin built for premium dining. Real-time lanes, table universe, reporting, and branded workflows."
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${sora.variable} ${plexMono.variable}`}>{children}</body>
    </html>
  );
}
