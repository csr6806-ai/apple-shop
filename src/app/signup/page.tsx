"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import AgreementModal from "@/components/legal/AgreementModal";
import { getLegalDoc, type LegalDocId } from "@/data/legal";
import { useAuth } from "@/contexts/AuthContext";
import { formatPhoneInput } from "@/lib/checkout-validation";

function passwordScore(pw: string) {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/mypage";
  const { signUp, signInWithKakao, signInWithNaver, isLoggedIn, loading } =
    useAuth();
  const [form, setForm] = useState({
    loginId: "",
    email: "",
    password: "",
    passwordConfirm: "",
    name: "",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [legalOpen, setLegalOpen] = useState<LegalDocId | null>(null);
  const [error, setError] = useState("");
  const [fieldHints, setFieldHints] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isLoggedIn) router.replace(redirectTo);
  }, [loading, isLoggedIn, redirectTo, router]);

  const score = useMemo(() => passwordScore(form.password), [form.password]);
  const scoreLabel =
    score <= 1 ? "약함" : score === 2 ? "보통" : score === 3 ? "좋음" : "안전";

  const validateLive = (key: string, value: string) => {
    setFieldHints((prev) => {
      const next = { ...prev };
      if (key === "loginId") {
        if (!value) delete next.loginId;
        else if (!/^[a-zA-Z0-9_]{4,20}$/.test(value))
          next.loginId = "영문/숫자/밑줄 4~20자";
        else delete next.loginId;
      }
      if (key === "email") {
        if (!value) delete next.email;
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          next.email = "올바른 이메일 형식이 아닙니다";
        else delete next.email;
      }
      if (key === "phone") {
        if (!value) delete next.phone;
        else if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(value.replace(/\s/g, "")))
          next.phone = "휴대폰 번호 형식을 확인해 주세요";
        else delete next.phone;
      }
      if (key === "passwordConfirm") {
        if (!value) delete next.passwordConfirm;
        else if (value !== form.password)
          next.passwordConfirm = "비밀번호가 일치하지 않습니다";
        else delete next.passwordConfirm;
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!agreeTerms || !agreePrivacy) {
      setError("이용약관과 개인정보 처리방침에 동의해 주세요.");
      return;
    }
    if (form.password !== form.passwordConfirm) {
      setError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(form.loginId.trim())) {
      setError("아이디는 영문/숫자/밑줄 4~20자로 입력해 주세요.");
      return;
    }
    if (form.password.length < 6) {
      setError("비밀번호는 6자 이상이어야 합니다.");
      return;
    }

    setSubmitting(true);
    const result = await signUp({
      loginId: form.loginId,
      email: form.email,
      password: form.password,
      name: form.name,
      phone: form.phone,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.message || "회원가입에 실패했습니다.");
      return;
    }
    router.push(redirectTo);
  };

  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-md border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">회원가입</h1>
        <p className="mt-2 text-sm text-muted">
          가입 후에도 비회원 구매는 계속 이용할 수 있습니다.
        </p>

        <div className="mt-5 grid gap-2">
          <button
            type="button"
            onClick={() => void signInWithKakao()}
            className="flex h-11 items-center justify-center rounded-lg bg-[#FEE500] text-sm font-semibold text-[#191919] outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
          >
            카카오로 3초 가입
          </button>
          <button
            type="button"
            onClick={() => void signInWithNaver()}
            className="flex h-11 items-center justify-center rounded-lg bg-[#03C75A] text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
          >
            네이버로 3초 가입
          </button>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted">또는 이메일 가입</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field
            label="아이디"
            value={form.loginId}
            onChange={(v) => {
              setForm((p) => ({ ...p, loginId: v }));
              validateLive("loginId", v);
            }}
            placeholder="영문/숫자 4~20자"
            autoComplete="username"
            hint={fieldHints.loginId}
          />
          <Field
            label="이메일"
            type="email"
            value={form.email}
            onChange={(v) => {
              setForm((p) => ({ ...p, email: v }));
              validateLive("email", v);
            }}
            placeholder="example@email.com"
            autoComplete="email"
            hint={fieldHints.email}
          />
          <Field
            label="이름"
            value={form.name}
            onChange={(v) => setForm((p) => ({ ...p, name: v }))}
            placeholder="홍길동"
            autoComplete="name"
          />
          <Field
            label="연락처"
            value={form.phone}
            onChange={(v) => {
              const phone = formatPhoneInput(v);
              setForm((p) => ({ ...p, phone }));
              validateLive("phone", phone);
            }}
            placeholder="010-1234-5678"
            autoComplete="tel"
            hint={fieldHints.phone}
          />
          <label className="block text-sm font-medium text-foreground">
            비밀번호
            <span className="relative mt-2 block">
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="6자 이상"
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-border bg-cream px-3 py-3 pr-12 outline-none focus:border-forest-green"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-warm-beige"
                aria-label="비밀번호 표시"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </span>
            {form.password && (
              <span className="mt-2 block">
                <span className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${
                        score >= i ? "bg-forest-green" : "bg-border"
                      }`}
                    />
                  ))}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  비밀번호 강도:{" "}
                  <span
                    className={
                      score >= 3
                        ? "font-semibold text-forest-green"
                        : score === 2
                          ? "font-semibold text-amber-700"
                          : "font-semibold text-deep-red"
                    }
                  >
                    {scoreLabel}
                  </span>
                </span>
              </span>
            )}
          </label>
          <Field
            label="비밀번호 확인"
            type="password"
            value={form.passwordConfirm}
            onChange={(v) => {
              setForm((p) => ({ ...p, passwordConfirm: v }));
              validateLive("passwordConfirm", v);
            }}
            placeholder="비밀번호 재입력"
            autoComplete="new-password"
            hint={fieldHints.passwordConfirm}
          />

          <div className="space-y-3 rounded-lg border border-border bg-cream p-3 text-sm">
            <div className="flex items-start justify-between gap-2">
              <label className="flex min-w-0 flex-1 items-start gap-2">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 accent-forest-green"
                />
                <span>
                  <span className="text-deep-red">*</span> 이용약관 동의
                </span>
              </label>
              <button
                type="button"
                onClick={() => setLegalOpen("terms")}
                className="shrink-0 text-xs font-semibold text-deep-red underline underline-offset-2"
              >
                내용 보기
              </button>
            </div>
            <div className="flex items-start justify-between gap-2">
              <label className="flex min-w-0 flex-1 items-start gap-2">
                <input
                  type="checkbox"
                  checked={agreePrivacy}
                  onChange={(e) => setAgreePrivacy(e.target.checked)}
                  className="mt-0.5 accent-forest-green"
                />
                <span>
                  <span className="text-deep-red">*</span> 개인정보 처리방침 동의
                </span>
              </label>
              <button
                type="button"
                onClick={() => setLegalOpen("privacy")}
                className="shrink-0 text-xs font-semibold text-deep-red underline underline-offset-2"
              >
                내용 보기
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setAgreeTerms(true);
                setAgreePrivacy(true);
              }}
              className="text-xs font-semibold text-forest-green underline"
            >
              전체 동의
            </button>
          </div>

          {error && (
            <p className="rounded-lg bg-deep-red/10 px-3 py-2 text-sm text-deep-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-forest-green text-sm font-semibold text-white hover:bg-forest-green-light disabled:opacity-60"
          >
            {submitting ? "가입 중..." : "가입하기"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          이미 계정이 있으신가요?{" "}
          <Link href="/login" className="font-semibold text-deep-red underline">
            로그인
          </Link>
        </p>
      </div>

      <AgreementModal
        open={Boolean(legalOpen)}
        doc={legalOpen ? getLegalDoc(legalOpen) : null}
        onClose={() => setLegalOpen(null)}
        onAgree={
          legalOpen === "terms"
            ? () => setAgreeTerms(true)
            : legalOpen === "privacy"
              ? () => setAgreePrivacy(true)
              : undefined
        }
      />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-20 text-center text-sm text-muted">
          회원가입 페이지를 불러오는 중...
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
}) {
  return (
    <label className="block text-sm font-medium text-foreground">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        className={`mt-2 w-full rounded-lg border bg-cream px-3 py-3 outline-none focus:border-forest-green ${
          hint ? "border-deep-red" : "border-border"
        }`}
      />
      {hint && <span className="mt-1 block text-xs text-deep-red">{hint}</span>}
    </label>
  );
}
