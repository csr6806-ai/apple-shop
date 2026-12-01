"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("로그인 처리 중...");

  useEffect(() => {
    async function run() {
      const next = searchParams.get("next") || "/mypage";
      const code = searchParams.get("code");

      if (!isSupabaseConfigured()) {
        setMessage("Supabase 설정이 필요합니다.");
        router.replace("/login");
        return;
      }

      const supabase = getSupabase();

      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setMessage(error.message);
          router.replace("/login");
          return;
        }

        if (data.user) {
          const meta = data.user.user_metadata ?? {};
          const rawProvider = String(
            data.user.app_metadata?.provider || meta.provider || "email",
          );
          const provider = (
            rawProvider.startsWith("custom:")
              ? rawProvider.slice("custom:".length)
              : rawProvider
          ) as "kakao" | "naver" | "email";

          await supabase.from("profiles").upsert({
            id: data.user.id,
            email: data.user.email,
            name:
              meta.name ||
              meta.full_name ||
              meta.nickname ||
              meta.preferred_username ||
              "소셜회원",
            phone: meta.phone || "",
            login_id:
              meta.login_id ||
              data.user.email ||
              `${provider}_${data.user.id.slice(0, 8)}`,
            provider,
          });
        }
      }

      router.replace(next);
    }

    void run();
  }, [router, searchParams]);

  return (
    <div className="px-4 py-24 text-center text-sm text-muted">{message}</div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-24 text-center text-sm text-muted">
          로그인 처리 중...
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
