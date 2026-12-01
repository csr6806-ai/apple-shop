"use client";

import Link from "next/link";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getFaqCategoryLabel } from "@/data/faq";
import { getSeedFaqs, sortFaqs } from "@/lib/faqs";
import { useToastStore } from "@/store/toastStore";
import type { FaqItem } from "@/types";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export default function FaqDetail({ faqId }: { faqId: string }) {
  const showToast = useToastStore((s) => s.show);
  const [items, setItems] = useState<FaqItem[]>(() => getSeedFaqs(true));
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/faqs", { cache: "no-store" });
        const data = (await res.json()) as {
          ok?: boolean;
          faqs?: FaqItem[];
        };
        if (cancelled || !data.ok || !data.faqs?.length) return;
        setItems(sortFaqs(data.faqs));
      } catch {
        /* seed */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const item = useMemo(
    () => items.find((f) => f.id === faqId) ?? null,
    [items, faqId],
  );

  const related = useMemo(() => {
    if (!item) return [];
    return items
      .filter((f) => f.id !== item.id && f.category === item.category)
      .slice(0, 4);
  }, [items, item]);

  if (!item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">FAQ를 찾을 수 없습니다</h1>
        <p className="mt-3 text-sm text-muted">삭제되었거나 잘못된 주소입니다.</p>
        <Link
          href="/support/faq"
          className="mt-8 inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white"
        >
          FAQ 목록으로
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <Breadcrumbs
        items={[
          { label: "홈", href: "/" },
          { label: "고객센터", href: "/support" },
          { label: "FAQ", href: "/support/faq" },
          { label: item.question.slice(0, 24) + (item.question.length > 24 ? "…" : "") },
        ]}
      />
      <p className="mt-6 text-xs font-semibold tracking-wide text-forest-green">
        {getFaqCategoryLabel(item.category)}
      </p>
      <h1 className="mt-2 text-2xl font-bold leading-snug text-foreground sm:text-3xl">
        {item.question}
      </h1>
      <div className="mt-8 border border-border bg-white p-5 sm:p-6">
        <p className="text-sm leading-7 text-foreground whitespace-pre-wrap">
          {item.answer}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-cream px-4 py-3">
        <p className="text-sm font-medium text-foreground">이 답변이 도움이 되었나요?</p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={feedback !== null}
            onClick={() => {
              setFeedback("up");
              showToast("소중한 의견 감사합니다");
            }}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
              feedback === "up"
                ? "border-forest-green bg-forest-green/10 text-forest-green"
                : "border-border bg-white hover:bg-warm-beige"
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            도움됨
          </button>
          <button
            type="button"
            disabled={feedback !== null}
            onClick={() => {
              setFeedback("down");
              showToast("문의로 남겨 주시면 더 도와드릴게요");
            }}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
              feedback === "down"
                ? "border-deep-red bg-deep-red/10 text-deep-red"
                : "border-border bg-white hover:bg-warm-beige"
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            아쉬움
          </button>
        </div>
      </div>

      {feedback === "down" && (
        <p className="mt-3 text-sm text-muted">
          더 자세한 도움이 필요하면{" "}
          <Link href="/support/inquiry" className="font-semibold text-deep-red underline">
            이메일 문의
          </Link>
          를 남겨 주세요.
        </p>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-bold text-foreground">같은 주제의 FAQ</h2>
          <ul className="mt-3 divide-y divide-border border border-border bg-white">
            {related.map((faq) => (
              <li key={faq.id}>
                <Link
                  href={`/support/faq/${faq.id}`}
                  className="block px-4 py-3 text-sm font-medium text-foreground hover:bg-warm-beige/60"
                >
                  {faq.question}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/support/faq"
          className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-4 text-sm font-semibold"
        >
          FAQ 목록
        </Link>
        <Link
          href="/support/inquiry"
          className="inline-flex h-11 items-center rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
        >
          이메일 문의
        </Link>
      </div>
    </article>
  );
}
