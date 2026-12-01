import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-auth";
import { verifyAdminSessionToken } from "@/lib/admin-session";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function requireAdminApi() {
  if (!isSupabaseConfigured()) {
    return {
      ok: false as const,
      status: 503,
      message:
        "Supabase 환경변수가 서버에 없습니다. Vercel Environments에 NEXT_PUBLIC_SUPABASE_URL / ANON_KEY를 넣고 Redeploy 하세요.",
    };
  }

  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) {
    return {
      ok: false as const,
      status: 401,
      message: "관리자 로그인이 필요합니다.",
    };
  }

  return { ok: true as const };
}
