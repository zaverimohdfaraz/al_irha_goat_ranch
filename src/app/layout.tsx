import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import "@fontsource/rye/400.css";
import "@fontsource/special-elite/400.css";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/600.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { getSettings } from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.seoDefaultTitle || s.siteName;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: title, template: `%s | ${s.siteName}` },
    description: s.seoDefaultDescription,
    keywords: s.seoKeywords ? s.seoKeywords.split(",").map((k) => k.trim()) : undefined,
    openGraph: { siteName: s.siteName, title, description: s.seoDefaultDescription, images: s.ogImage ? [s.ogImage.url] : undefined, type: "website", locale: "en_IN" },
    icons: { icon: "/brand/icon.png", apple: "/brand/icon.png" },
  };
}

export const viewport: Viewport = { themeColor: "#1a2536", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Render pages per request instead of during `next build`, so a deploy never depends on reaching
  // MongoDB. Database reads are still cached (lib/queries.ts), so this stays fast.
  await connection();
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
