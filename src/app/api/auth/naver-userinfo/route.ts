import { NextRequest, NextResponse } from "next/server";

/**
 * 네이버 userinfo 프록시 (Vercel 배포 URL용)
 * Supabase Custom Provider → Userinfo URL 에 등록:
 *   https://YOUR_DOMAIN/api/auth/naver-userinfo
 *
 * Edge Function을 쓸 수 없을 때의 대체 경로입니다.
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
    },
  });
}

export async function GET(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (!auth) {
    return NextResponse.json({ error: "missing_authorization" }, { status: 401 });
  }

  const naverRes = await fetch("https://openapi.naver.com/v1/nid/me", {
    headers: { Authorization: auth },
    cache: "no-store",
  });

  const payload = (await naverRes.json()) as {
    resultcode?: string;
    response?: {
      id?: string;
      email?: string;
      name?: string;
      nickname?: string;
      profile_image?: string;
    };
  };

  if (!naverRes.ok || payload.resultcode !== "00") {
    return NextResponse.json(
      { error: "naver_userinfo_failed", detail: payload },
      { status: 502 },
    );
  }

  const user = payload.response ?? {};
  return NextResponse.json({
    sub: String(user.id ?? ""),
    email: user.email ?? undefined,
    email_verified: Boolean(user.email),
    name: user.name || user.nickname || "네이버회원",
    picture: user.profile_image,
    preferred_username: user.nickname,
  });
}
