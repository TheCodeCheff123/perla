import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { brand } from "@/components/content";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  title: `${brand}: the crypto vault only you can open`,
  description: "One calm place to hold, move and protect your crypto. The keys stay on your phone, so nobody else can open your vault. Not even us.",
};
export const viewport: Viewport = { themeColor: "#eef5ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
