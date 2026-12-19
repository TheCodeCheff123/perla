import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { brand } from "@/components/content";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font" });

const title = `${brand}: the crypto vault only you can open`;
const description = "One calm place to hold, move and protect your crypto. The keys stay on your phone, so nobody else can open your vault. Not even us.";
// Share images need a full address. Cloudflare Pages sets CF_PAGES_URL during its own builds.
const site = process.env.NEXT_PUBLIC_SITE_URL || process.env.CF_PAGES_URL || "http://localhost:3014";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  openGraph: { type: "website", siteName: brand, title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { themeColor: "#eef5ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
