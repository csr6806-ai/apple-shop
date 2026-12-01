import type { Metadata, Viewport } from "next";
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
    default: "아침이슬 과수원 | 청송 산지 직송 꿀사과",
    template: "%s | 아침이슬 과수원",
  },
  description:
    "청송 해발 400m에서 당일 수확한 15Brix 이상 고당도 사과를 문 앞까지 보내드립니다. 산지 직송 · 당일 발송 · 100% 파손 보상.",
  keywords: [
    "청송사과",
    "산지직송",
    "꿀사과",
    "부사",
    "선물세트",
    "아침이슬과수원",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteUrl,
    siteName: "아침이슬 과수원",
    title: "아침이슬 과수원 | 청송 산지 직송 꿀사과",
    description:
      "청송 해발 400m 일교차가 빚어낸 아삭한 식감과 15Brix 이상 고당도 사과를 문 앞까지.",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "아침이슬 과수원 산지 직송 꿀사과",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "아침이슬 과수원 | 청송 산지 직송 꿀사과",
    description:
      "청송 해발 400m에서 당일 수확한 고당도 사과를 문 앞까지 보내드립니다.",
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
