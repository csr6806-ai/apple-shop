import { NextResponse } from "next/server";
import {
  getAppAuthCallbackUrl,
  getNaverUserinfoUrl,
  getProviderCallbackUrl,
  getSupabaseProjectRef,
  getSupabaseProjectUrl,
} from "@/lib/auth-oauth";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * 5·6번 등록 상태 점검용 (시크릿 값은 노출하지 않음)
 * GET /api/setup/status
 */
export async function GET() {
  const projectUrl = getSupabaseProjectUrl();
  const projectRef = getSupabaseProjectRef();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  const hasAdminPassword = Boolean(
    (process.env.ADMIN_PASSWORD || process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "").trim(),
  );

  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const keyKind = key.startsWith("sb_publishable_")
    ? "publishable"
    : key.startsWith("eyJ")
      ? "legacy_anon_jwt"
      : key
        ? "unknown"
        : "missing";

  return NextResponse.json({
    supabase: {
      configured: isSupabaseConfigured(),
      projectUrl: projectUrl || null,
      projectRef: projectRef || null,
      keyKind,
    },
    vercelEnv: {
      NEXT_PUBLIC_SUPABASE_URL: Boolean(projectUrl),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: Boolean(key),
      ADMIN_PASSWORD: hasAdminPassword,
      NEXT_PUBLIC_ADMIN_PASSWORD: Boolean(
        (process.env.NEXT_PUBLIC_ADMIN_PASSWORD ?? "").trim(),
      ),
      NEXT_PUBLIC_SITE_URL: Boolean(siteUrl),
    },
    oauthRegistration: {
      /** 카카오/네이버 개발자 콘솔 Redirect URI */
      providerCallbackUrl: getProviderCallbackUrl() || null,
      /** Supabase Auth → Redirect URLs 에 등록 */
      appCallbackLocal: "http://localhost:3000/auth/callback",
      appCallbackProd: siteUrl
        ? getAppAuthCallbackUrl(siteUrl)
        : "https://YOUR_DOMAIN.vercel.app/auth/callback",
      naverUserinfoUrl: getNaverUserinfoUrl(siteUrl || undefined),
      kakao: {
        supabasePath: "Authentication → Providers → Kakao",
        enable: true,
      },
      naver: {
        supabasePath: "Authentication → Sign In / Providers → Custom Providers",
        identifier: "naver",
        authorizationUrl: "https://nid.naver.com/oauth2/authorize",
        tokenUrl: "https://nid.naver.com/oauth2/token",
        scopes: "profile",
        note: "이메일 필수동의 + userinfo 프록시 필요",
      },
    },
    nextActions: [
      "Supabase SQL Editor에서 supabase/grants.sql 실행 (권한 401 해결)",
      "Kakao Provider에 Client ID/Secret 등록",
      "Naver Custom Provider + naver-userinfo 함수/라우트 등록",
      "npm run sync:vercel-env 로 Vercel 환경변수 등록 후 Redeploy",
    ],
  });
}
