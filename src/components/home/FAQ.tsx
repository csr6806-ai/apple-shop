"use client";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { FAQ_CATEGORIES, getFaqCategoryLabel } from "@/data/faq";
import { filterFaqs, getSeedFaqs, sortFaqs } from "@/lib/faqs";
import type { FaqCategory, FaqItem } from "@/types";

type CategoryFilter = FaqCategory | "all";

export type FAQVariant = "preview" | "full";

function isFaqCategory(value: string | null): value is FaqCategory {
  return FAQ_CATEGORIES.some((c) => c.id === value && c.id !== "all");
}

function FAQInner({
  variant = "preview",
  previewLimit = 5,
}: {
  variant?: FAQVariant;
  previewLimit?: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [items, setItems] = useState<FaqItem[]>(() => getSeedFaqs(true));
  const [source, setSource] = useState<"seed" | "db">("seed");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [category, setCategory] = useState<CategoryFilter>(() => {
    const cat = searchParams.get("cat");
    return isFaqCategory(cat) ? cat : "all";
  });
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash || hash === "faq") return;
    const id = hash.startsWith("faq-") ? hash.replace(/^faq-/, "") : hash;
    setOpenId(id);
  }, []);

  useEffect(() => {
    const cat = searchParams.get("cat");
    if (isFaqCategory(cat)) setCategory(cat);
    else if (cat === null || cat === "all") setCategory("all");
    const q = searchParams.get("q");
    if (typeof q === "string") setQuery(q);
  }, [searchParams]);

  // URL 동기화 (공유·북마크) — 검색어는 디바운스
  useEffect(() => {
    if (variant === "preview" && pathname === "/") return;
    const handle = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category !== "all") params.set("cat", category);
      const next = params.toString();
      const current = searchParams.toString();
      if (next === current) return;
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [query, category, pathname, router, searchParams, variant]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/faqs", { cache: "no-store" });
        const data = (await res.json()) as {
          ok?: boolean;
          source?: "seed" | "db";
          faqs?: FaqItem[];
        };
        if (cancelled || !data.ok || !data.faqs?.length) return;
        const next = sortFaqs(data.faqs);
        setItems(next);
        setSource(data.source === "db" ? "db" : "seed");
      } catch {
        // keep seed
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => filterFaqs(items, { category, query }),
    [items, category, query],
  );

  const visible =
    variant === "preview" ? filtered.slice(0, previewLimit) : filtered;
  const hiddenCount = Math.max(0, filtered.length - visible.length);

  useEffect(() => {
    if (variant !== "preview") return;
    if (visible.length === 0) {
      setOpenId(null);
      return;
    }
    if (!openId || !visible.some((item) => item.id === openId)) {
      setOpenId(visible[0].id);
    }
  }, [visible, openId, variant]);

  return (
    <section id="faq" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div
        className={`mx-auto px-4 sm:px-6 ${
          variant === "full" ? "max-w-3xl" : "max-w-3xl"
        }`}
      >
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wide text-deep-red">
            자주 묻는 질문
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {variant === "full"
              ? "FAQ 전체 보기"
              : "배송·결제·보관부터 선물까지"}
          </h2>
          <p className="mt-3 text-sm text-muted">
            {items.length}개 질문 ·{" "}
            {source === "db" ? "최신 FAQ" : "기본 FAQ"}
            {variant === "preview" ? (
              <>
                {" · "}
                <Link
                  href="/support/faq"
                  className="underline hover:text-foreground"
                >
                  전체 FAQ
                </Link>
              </>
            ) : (
              <>
                {" · "}
                <Link
                  href="/support/inquiry"
                  className="underline hover:text-foreground"
                >
                  이메일 문의
                </Link>
              </>
            )}
          </p>
        </div>

        <label className="relative mt-8 block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="키워드로 검색 (예: 파손, 쿠폰, 냉장)"
            className="h-12 w-full rounded-lg border border-border bg-cream pl-10 pr-3 text-sm outline-none focus:border-forest-green"
          />
        </label>
        <p className="mt-2 text-xs text-muted" aria-live="polite">
          {filtered.length}개 결과
          {query.trim() || category !== "all" ? " · 필터 적용 중" : ""}
        </p>

        <div className="sticky top-14 z-10 -mx-1 mt-4 flex gap-2 overflow-x-auto bg-white/95 px-1 py-2 backdrop-blur-md sm:top-16">
          {FAQ_CATEGORIES.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-forest-green text-white"
                    : "border border-border bg-cream text-foreground hover:bg-warm-beige"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 divide-y divide-border border-y border-border">
          {visible.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted">
              <p>검색 결과가 없습니다.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="mt-3 text-xs font-semibold text-forest-green underline"
              >
                필터 초기화
              </button>
              <p className="mt-3">
                <Link href="/support/inquiry" className="underline">
                  이메일 문의
                </Link>
                로 남겨 주세요.
              </p>
            </div>
          ) : (
            visible.map((item, index) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-btn-${item.id}`;
              return (
                <div key={item.id}>
                  <div className="flex items-start gap-2">
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => {
                        const next = isOpen ? null : item.id;
                        setOpenId(next);
                        const url = `${window.location.pathname}${window.location.search}${
                          next ? `#${next}` : ""
                        }`;
                        window.history.replaceState(null, "", url);
                      }}
                      onKeyDown={(e) => {
                        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                        e.preventDefault();
                        const nextIndex =
                          e.key === "ArrowDown"
                            ? Math.min(visible.length - 1, index + 1)
                            : Math.max(0, index - 1);
                        const next = visible[nextIndex];
                        if (!next) return;
                        setOpenId(next.id);
                        window.requestAnimationFrame(() => {
                          document.getElementById(`faq-btn-${next.id}`)?.focus();
                        });
                      }}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex min-w-0 flex-1 items-center justify-between gap-4 py-5 text-left"
                    >
                      <span>
                        <span className="mb-1 block text-[11px] font-semibold tracking-wide text-forest-green">
                          {getFaqCategoryLabel(item.category)}
                        </span>
                        <span className="text-sm font-semibold text-foreground sm:text-base">
                          {item.question}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-muted transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className={`grid transition-all duration-300 ${
                      isOpen ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-sm leading-relaxed text-muted">
                        {item.answer}
                      </p>
                      <Link
                        href={`/support/faq/${item.id}`}
                        className="mt-3 inline-flex text-xs font-semibold text-deep-red underline-offset-2 hover:underline"
                      >
                        상세 페이지에서 보기
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {variant === "preview" && (
          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            {hiddenCount > 0 && (
              <p className="text-sm text-muted">
                미리보기 {previewLimit}개 · 나머지 {hiddenCount}개는 전체 FAQ에서
                확인하세요
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                href="/support/faq"
                className="inline-flex h-11 items-center rounded-lg bg-forest-green px-5 text-sm font-semibold text-white hover:bg-forest-green-light"
              >
                FAQ 전체 보기
              </Link>
              <Link
                href="/support/inquiry"
                className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-semibold hover:bg-warm-beige"
              >
                이메일 문의
              </Link>
            </div>
          </div>
        )}

        {variant === "full" && (
          <p className="mt-8 text-center text-sm text-muted">
            원하는 답이 없다면{" "}
            <Link
              href="/support/inquiry"
              className="font-semibold text-deep-red underline"
            >
              이메일 문의
            </Link>
            를 이용해 주세요.
          </p>
        )}
      </div>
    </section>
  );
}

export default function FAQ(props: {
  variant?: FAQVariant;
  previewLimit?: number;
}) {
  return (
    <Suspense
      fallback={
        <section id="faq" className="scroll-mt-20 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="mx-auto h-8 w-48 skeleton rounded" />
            <div className="mt-8 h-12 skeleton rounded-lg" />
          </div>
        </section>
      }
    >
      <FAQInner {...props} />
    </Suspense>
  );
}
