/**
 * 네이버 userinfo → OIDC 표준 형식으로 변환하는 Edge Function
 *
 * 배포:
 *   npx supabase functions deploy naver-userinfo --no-verify-jwt --project-ref gdmfxmxzppyemwscnpwj
 *
 * Supabase Custom Provider Userinfo URL:
 *   https://gdmfxmxzppyemwscnpwj.supabase.co/functions/v1/naver-userinfo
 */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  const auth = req.headers.get("Authorization");
  if (!auth) {
    return Response.json({ error: "missing_authorization" }, { status: 401 });
  }

  const naverRes = await fetch("https://openapi.naver.com/v1/nid/me", {
    headers: { Authorization: auth },
  });

  const payload = await naverRes.json();
  if (!naverRes.ok || payload?.resultcode !== "00") {
    return Response.json(
      { error: "naver_userinfo_failed", detail: payload },
      { status: 502 },
    );
  }

  const user = payload.response ?? {};
  return Response.json({
    sub: String(user.id ?? ""),
    email: user.email ?? undefined,
    email_verified: Boolean(user.email),
    name: user.name || user.nickname || "네이버회원",
    picture: user.profile_image,
    preferred_username: user.nickname,
  });
});
