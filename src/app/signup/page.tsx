"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { formatPhoneInput } from "@/lib/checkout-validation";

export default function SignupPage() {
  const router = useRouter();
  const { signUp, isLoggedIn, loading } = useAuth();
  const [form, setForm] = useState({
    loginId: "",
    email: "",
    password: "",
    passwordConfirm: "",
    name: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isLoggedIn) router.replace("/mypage");
  }, [loading, isLoggedIn, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.passwordConfirm) {
      setError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(form.loginId.trim())) {
      setError("아이디는 영문/숫자/밑줄 4~20자로 입력해 주세요.");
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
    router.push("/mypage");
  };

  return (
    <div className="bg-cream px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-md border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">회원가입</h1>
        <p className="mt-2 text-sm text-muted">
          가입 후에도 비회원 구매는 계속 이용할 수 있습니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <Field
            label="아이디"
            value={form.loginId}
            onChange={(v) => setForm((p) => ({ ...p, loginId: v }))}
            placeholder="영문/숫자 4~20자"
            autoComplete="username"
          />
          <Field
            label="이메일"
            type="email"
            value={form.email}
            onChange={(v) => setForm((p) => ({ ...p, email: v }))}
            placeholder="example@email.com"
            autoComplete="email"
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
            onChange={(v) =>
              setForm((p) => ({ ...p, phone: formatPhoneInput(v) }))
            }
            placeholder="010-1234-5678"
            autoComplete="tel"
          />
          <Field
            label="비밀번호"
            type="password"
            value={form.password}
            onChange={(v) => setForm((p) => ({ ...p, password: v }))}
            placeholder="6자 이상"
            autoComplete="new-password"
          />
          <Field
            label="비밀번호 확인"
            type="password"
            value={form.passwordConfirm}
            onChange={(v) => setForm((p) => ({ ...p, passwordConfirm: v }))}
            placeholder="비밀번호 재입력"
            autoComplete="new-password"
          />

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
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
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
        className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
      />
    </label>
  );
}
