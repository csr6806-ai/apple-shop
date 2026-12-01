"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { BRAND } from "@/data/brand";
import { formatPhoneInput } from "@/lib/checkout-validation";
import { useAuth } from "@/contexts/AuthContext";
import { useToastStore } from "@/store/toastStore";

const TOPICS = [
  "배송",
  "결제·주문",
  "교환·환불",
  "상품·품질",
  "선물",
  "회원",
  "기타",
] as const;

const DRAFT_KEY = "apple-shop-inquiry-draft-v1";

type FormState = {
  name: string;
  email: string;
  phone: string;
  topic: (typeof TOPICS)[number];
  orderNumber: string;
  subject: string;
  message: string;
};

const initial: FormState = {
  name: "",
  email: "",
  phone: "",
  topic: "기타",
  orderNumber: "",
  subject: "",
  message: "",
};

export default function ContactInquiryForm() {
  const { profile, isLoggedIn } = useAuth();
  const showToast = useToastStore((s) => s.show);
  const [form, setForm] = useState<FormState>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState<string | null>(null);
  const draftLoaded = useRef(false);

  useEffect(() => {
    if (draftLoaded.current) return;
    draftLoaded.current = true;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<FormState>;
        setForm((prev) => ({ ...prev, ...draft }));
      }
      const last = sessionStorage.getItem("apple-shop-last-order");
      if (last) {
        const order = JSON.parse(last) as { orderNumber?: string };
        if (order.orderNumber) {
          setForm((prev) => ({
            ...prev,
            orderNumber: prev.orderNumber || order.orderNumber || "",
          }));
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || profile.name || "",
      email: prev.email || profile.email || "",
      phone: prev.phone || profile.phone || "",
    }));
  }, [profile]);

  useEffect(() => {
    if (doneId) return;
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      } catch {
        /* ignore */
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [form, doneId]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          topic: form.topic,
          orderNumber: form.orderNumber || undefined,
          subject: form.subject,
          message: form.message,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        id?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.message || "문의 접수에 실패했습니다.");
        setSubmitting(false);
        return;
      }
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setDoneId(data.id || "ok");
      showToast("문의가 접수되었습니다");
    } catch {
      setError("네트워크 오류로 접수에 실패했습니다.");
    }
    setSubmitting(false);
  };

  if (doneId) {
    return (
      <div className="animate-fade-up border border-forest-green/30 bg-forest-green/5 p-6 text-center sm:p-8">
        <p className="animate-[badge-pop_0.45s_ease] text-sm font-semibold tracking-wide text-forest-green">
          접수 완료
        </p>
        <h2 className="mt-2 text-xl font-bold text-foreground">
          문의가 정상적으로 접수되었습니다
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          영업일 기준 1~2일 내 {form.email}으로 답변드립니다.
          <br />
          급한 건은 {BRAND.phone} 또는 카카오톡 채널로 연락해 주세요.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/support/faq"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-4 text-sm font-semibold"
          >
            FAQ 보기
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
          >
            홈으로
          </Link>
          <button
            type="button"
            onClick={() => {
              setDoneId(null);
              setForm({
                ...initial,
                name: profile?.name || "",
                email: profile?.email || "",
                phone: profile?.phone || "",
              });
            }}
            className="inline-flex h-11 items-center rounded-lg border border-forest-green px-4 text-sm font-semibold text-forest-green"
          >
            추가 문의
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border border-border bg-white p-5 sm:p-6"
      noValidate
    >
      {isLoggedIn && (
        <p className="rounded-lg bg-cream px-3 py-2 text-xs text-muted">
          로그인 정보로 이름·이메일이 미리 채워졌습니다. 수정해도 됩니다.
        </p>
      )}

      <div>
        <p className="text-sm font-semibold text-foreground">문의 유형</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => update("topic", topic)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                form.topic === topic
                  ? "bg-forest-green text-white"
                  : "border border-border bg-cream text-foreground hover:bg-warm-beige"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          이름 <span className="text-deep-red">*</span>
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            autoComplete="name"
            className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
          />
        </label>
        <label className="block text-sm font-medium">
          이메일 <span className="text-deep-red">*</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
            autoComplete="email"
            className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
          />
        </label>
        <label className="block text-sm font-medium">
          연락처
          <input
            value={form.phone}
            onChange={(e) => update("phone", formatPhoneInput(e.target.value))}
            inputMode="numeric"
            placeholder="010-0000-0000"
            autoComplete="tel"
            className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
          />
        </label>
        <label className="block text-sm font-medium">
          주문번호
          <input
            value={form.orderNumber}
            onChange={(e) => update("orderNumber", e.target.value)}
            placeholder="있으면 입력"
            className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
          />
        </label>
      </div>

      <label className="block text-sm font-medium">
        제목 <span className="text-deep-red">*</span>
        <input
          value={form.subject}
          onChange={(e) => update("subject", e.target.value.slice(0, 80))}
          required
          maxLength={80}
          placeholder="예: 배송지 변경 요청"
          className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
        />
        <span className="mt-1 block text-right text-xs text-muted">
          {form.subject.length}/80
        </span>
      </label>

      <label className="block text-sm font-medium">
        문의 내용 <span className="text-deep-red">*</span>
        <textarea
          value={form.message}
          onChange={(e) => update("message", e.target.value.slice(0, 2000))}
          required
          rows={7}
          placeholder="상황·주문번호·희망 조치 등을 자세히 적어 주세요."
          className="mt-2 w-full resize-y rounded-lg border border-border bg-cream px-3 py-3 text-sm outline-none focus:border-forest-green"
        />
        <span
          className={`mt-1 block text-right text-xs ${
            form.message.length >= 1800 ? "text-deep-red" : "text-muted"
          }`}
        >
          {form.message.length}/2000
        </span>
        {form.message.trim() && (
          <div className="mt-3 rounded-lg border border-dashed border-border bg-white p-3">
            <p className="text-[11px] font-semibold tracking-wide text-forest-green">
              미리보기
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">
              {form.message.trim().slice(0, 160)}
              {form.message.trim().length > 160 ? "…" : ""}
            </p>
          </div>
        )}
      </label>

      {error && (
        <p className="rounded-lg bg-deep-red/10 px-3 py-2 text-sm text-deep-red" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={`${BRAND.emailMailto}?subject=${encodeURIComponent(form.subject || "부부워커 사과 문의")}`}
          className="text-xs text-muted underline-offset-2 hover:underline"
        >
          또는 {BRAND.email}로 직접 메일 보내기
        </a>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white hover:bg-deep-red-dark disabled:opacity-60"
        >
          {submitting ? "접수 중..." : "이메일 문의 접수"}
        </button>
      </div>
    </form>
  );
}
