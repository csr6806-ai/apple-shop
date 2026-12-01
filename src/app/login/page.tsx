"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/mypage";
  const { signIn, signInWithKakao, signInWithNaver, isLoggedIn, loading } =
    useAuth();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isLoggedIn) router.replace(redirectTo);
  }, [loading, isLoggedIn, redirectTo, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const result = await signIn(loginId, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message || "로그인에 실패했습니다.");
      return;
    }
    router.push(redirectTo);
  };

  const handleKakao = async () => {
    setError("");
    const result = await signInWithKakao();
    if (!result.ok) setError(result.message || "카카오 로그인 실패");
  };

  const handleNaver = async () => {
    setError("");
    const result = await signInWithNaver();
    if (!result.ok) setError(result.message || "네이버 로그인 실패");
  };

  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-md border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">로그인</h1>
        <p className="mt-2 text-sm text-muted">
          회원은 마이페이지에서 주문·정보 관리가 가능합니다.
          <br />
          비회원도 장바구니에서 바로 구매할 수 있습니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <label className="block text-sm font-medium text-foreground">
            아이디
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              autoComplete="username"
              placeholder="아이디 또는 이메일"
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
              required
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            비밀번호
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="비밀번호"
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
              required
            />
          </label>

          {error && (
            <p className="rounded-lg bg-deep-red/10 px-3 py-2 text-sm text-deep-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white hover:bg-deep-red-dark disabled:opacity-60"
          >
            {submitting ? "로그인 중..." : "로그인"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted">간편 로그인</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="grid gap-2">
          <button
            type="button"
            onClick={handleKakao}
            className="flex h-12 items-center justify-center rounded-lg bg-[#FEE500] text-sm font-semibold text-[#191919]"
          >
            카카오로 시작하기
          </button>
          <button
            type="button"
            onClick={handleNaver}
            className="flex h-12 items-center justify-center rounded-lg bg-[#03C75A] text-sm font-semibold text-white"
          >
            네이버로 시작하기
          </button>
        </div>

        <div className="mt-6 space-y-2 text-center text-sm">
          <p className="text-muted">
            아직 회원이 아니신가요?{" "}
            <Link href="/signup" className="font-semibold text-forest-green underline">
              회원가입
            </Link>
          </p>
          <Link
            href="/checkout"
            className="inline-block font-semibold text-deep-red underline"
          >
            비회원으로 구매하기
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-20 text-center text-sm text-muted">
          로그인 페이지를 불러오는 중...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
