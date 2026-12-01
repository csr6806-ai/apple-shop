import type { Metadata, Viewport } from "next";
import { BRAND } from "@/data/brand";
import Providers from "@/components/layout/Providers";
import SiteShell from "@/components/layout/SiteShell";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://apple-shop.vercel.app";

const ogImage =
  "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=1200&q=80";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FAF9F6",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} | 청송 산지 직송 꿀사과`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    "부부워커사과",
    "청송사과",
    "산지직송",
    "꿀사과",
    "부사",
    "선물세트",
    "부부농장",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteUrl,
    siteName: BRAND.name,
    title: `${BRAND.name} | 청송 산지 직송 꿀사과`,
    description: BRAND.description,
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: `${BRAND.name} 산지 직송 꿀사과`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | 청송 산지 직송 꿀사과`,
    description: BRAND.description,
    images: [ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <SiteShell>{children}</SiteShell>
        </Providers>
      </body>
    </html>
  );
}
