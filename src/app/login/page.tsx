"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

const REMEMBER_KEY = "apple-shop-remember-login-id";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/mypage";
  const resetFlag = searchParams.get("reset") === "1";
  const {
    signIn,
    signInWithKakao,
    signInWithNaver,
    resetPassword,
    isLoggedIn,
    loading,
  } = useAuth();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberId, setRememberId] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(
    resetFlag ? "비밀번호 재설정 메일의 링크로 들어오셨습니다. 새 비밀번호로 로그인해 주세요." : "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetting, setResetting] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        setLoginId(saved);
        setRememberId(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!loading && isLoggedIn) router.replace(redirectTo);
  }, [loading, isLoggedIn, redirectTo, router]);

  const redirectLabel =
    redirectTo === "/checkout"
      ? "주문서로 이동합니다"
      : redirectTo === "/mypage"
        ? "마이페이지로 이동합니다"
        : redirectTo === "/wishlist"
          ? "찜 목록으로 이동합니다"
          : `로그인 후 ${redirectTo} 로 이동합니다`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setInfo("");
    const result = await signIn(loginId, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message || "로그인에 실패했습니다.");
      return;
    }
    try {
      if (rememberId) localStorage.setItem(REMEMBER_KEY, loginId.trim());
      else localStorage.removeItem(REMEMBER_KEY);
    } catch {
      /* ignore */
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

  const handleReset = async () => {
    setResetting(true);
    setError("");
    setInfo("");
    const result = await resetPassword(resetEmail);
    setResetting(false);
    if (!result.ok) {
      setError(result.message || "재설정 메일 발송에 실패했습니다.");
      return;
    }
    setInfo(result.message || "메일을 보냈습니다.");
    setResetOpen(false);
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

        {searchParams.get("redirect") && (
          <p className="mt-4 rounded-lg bg-forest-green/10 px-3 py-2 text-xs font-medium text-forest-green">
            {redirectLabel}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <label className="block text-sm font-medium text-foreground">
            아이디
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              autoComplete="username"
              placeholder="아이디 또는 이메일"
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green focus-visible:ring-2 focus-visible:ring-forest-green/30"
              required
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            비밀번호
            <span className="relative mt-2 block">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                onKeyDown={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                autoComplete="current-password"
                placeholder="비밀번호"
                className="w-full rounded-lg border border-border bg-cream px-3 py-3 pr-12 outline-none focus:border-forest-green focus-visible:ring-2 focus-visible:ring-forest-green/30"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-warm-beige hover:text-foreground"
                aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </span>
            {capsLockOn && (
              <span className="mt-1.5 block text-xs font-medium text-amber-800" role="status">
                Caps Lock이 켜져 있습니다
              </span>
            )}
          </label>

          <div className="flex items-center justify-between gap-3 text-sm">
            <label className="inline-flex items-center gap-2 text-foreground">
              <input
                type="checkbox"
                checked={rememberId}
                onChange={(e) => setRememberId(e.target.checked)}
                className="accent-forest-green"
              />
              <span>
                아이디 저장
                {rememberId && loginId ? (
                  <span className="ml-1 text-xs text-muted">
                    ({loginId.length > 12 ? `${loginId.slice(0, 12)}…` : loginId})
                  </span>
                ) : null}
              </span>
            </label>
            <button
              type="button"
              onClick={() => {
                setResetOpen((v) => !v);
                setResetEmail(
                  loginId.includes("@") ? loginId : resetEmail,
                );
              }}
              className="font-medium text-muted underline-offset-2 hover:text-foreground hover:underline"
            >
              비밀번호 찾기
            </button>
          </div>

          {resetOpen && (
            <div className="space-y-2 rounded-lg border border-border bg-cream p-3">
              <p className="text-xs text-muted">
                가입 이메일을 입력하면 재설정 링크를 보내드립니다.
              </p>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-forest-green"
              />
              <button
                type="button"
                disabled={resetting}
                onClick={() => void handleReset()}
                className="h-10 w-full rounded-lg bg-forest-green text-sm font-semibold text-white disabled:opacity-60"
              >
                {resetting ? "발송 중..." : "재설정 메일 받기"}
              </button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              aria-live="assertive"
              className="rounded-lg bg-deep-red/10 px-3 py-2 text-sm text-deep-red"
            >
              {error}
            </p>
          )}
          {info && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg bg-forest-green/10 px-3 py-2 text-sm text-forest-green"
            >
              {info}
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
            className="flex h-12 items-center justify-center rounded-lg bg-[#FEE500] text-sm font-semibold text-[#191919] outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
          >
            카카오로 시작하기
          </button>
          <button
            type="button"
            onClick={handleNaver}
            className="flex h-12 items-center justify-center rounded-lg bg-[#03C75A] text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
          >
            네이버로 시작하기
          </button>
        </div>

        <div className="mt-6 space-y-2 text-center text-sm">
          <p className="text-muted">
            아직 회원이 아니신가요?{" "}
            <Link
              href={`/signup${redirectTo !== "/mypage" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
              className="font-semibold text-forest-green underline"
            >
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
