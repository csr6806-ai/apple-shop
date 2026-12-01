/** OAuth / Redirect 등록에 쓰는 프로젝트 고정값 */

export function getSupabaseProjectUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
}

export function getSupabaseProjectRef(): string {
  const url = getSupabaseProjectUrl();
  try {
    const host = new URL(url).hostname; // xxx.supabase.co
    return host.split(".")[0] || "";
  } catch {
    return "";
  }
}

/** 카카오/네이버 개발자 콘솔에 등록할 콜백 (Supabase Auth) */
export function getProviderCallbackUrl(): string {
  const base = getSupabaseProjectUrl();
  return base ? `${base}/auth/v1/callback` : "";
}

/** 앱으로 돌아올 주소 (Supabase Redirect URLs에도 등록) */
export function getAppAuthCallbackUrl(origin?: string): string {
  const site =
    origin ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return site ? `${site.replace(/\/$/, "")}/auth/callback` : "/auth/callback";
}

/** 네이버 Custom Provider userinfo (Edge Function 우선) */
export function getNaverUserinfoUrl(origin?: string): string {
  const projectUrl = getSupabaseProjectUrl();
  if (projectUrl) {
    return `${projectUrl}/functions/v1/naver-userinfo`;
  }
  const site = origin || process.env.NEXT_PUBLIC_SITE_URL || "";
  return site
    ? `${site.replace(/\/$/, "")}/api/auth/naver-userinfo`
    : "/api/auth/naver-userinfo";
}

export const OAUTH_PROVIDER_NOTES = {
  kakao: {
    supabaseProvider: "kakao",
    console: "https://developers.kakao.com",
  },
  naver: {
    // Supabase 내장 미지원 → Custom Provider
    supabaseProvider: "custom:naver",
    console: "https://developers.naver.com",
  },
} as const;
