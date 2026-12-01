"use client";

import { Star } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { seedReviews } from "@/data/reviews";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Review } from "@/types";

function seedForProduct(productName: string): Review[] {
  return seedReviews.filter((r) => r.productName === productName);
}

function Stars({
  rating,
  onChange,
  size = "sm",
}: {
  rating: number;
  onChange?: (v: number) => void;
  size?: "sm" | "md";
}) {
  const cls = size === "md" ? "h-6 w-6" : "h-4 w-4";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(value)}
          aria-label={`${value}점`}
          className={onChange ? "cursor-pointer" : "cursor-default"}
        >
          <Star
            className={`${cls} ${
              value <= rating
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-border"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso)
    .toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/\. /g, ".")
    .replace(/\.$/, "");
}

export default function ProductReviews({
  productName,
}: {
  productName: string;
}) {
  const { profile, isLoggedIn } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [starFilter, setStarFilter] = useState<"all" | "5" | "4plus">("all");
  const [sort, setSort] = useState<"newest" | "rating" | "helpful">("newest");
  const [helpful, setHelpful] = useState<Record<string, number>>({});
  const [myHelpful, setMyHelpful] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (profile?.name) setAuthor(profile.name);
  }, [profile]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("apple-shop-review-helpful-v1");
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        counts?: Record<string, number>;
        mine?: Record<string, boolean>;
      };
      if (parsed.counts) setHelpful(parsed.counts);
      if (parsed.mine) setMyHelpful(parsed.mine);
    } catch {
      /* ignore */
    }
  }, []);

  const persistHelpful = (
    counts: Record<string, number>,
    mine: Record<string, boolean>,
  ) => {
    setHelpful(counts);
    setMyHelpful(mine);
    try {
      localStorage.setItem(
        "apple-shop-review-helpful-v1",
        JSON.stringify({ counts, mine }),
      );
    } catch {
      /* ignore */
    }
  };

  const toggleHelpful = (id: string) => {
    const mine = { ...myHelpful };
    const counts = { ...helpful };
    if (mine[id]) {
      delete mine[id];
      counts[id] = Math.max(0, (counts[id] || 1) - 1);
    } else {
      mine[id] = true;
      counts[id] = (counts[id] || 0) + 1;
    }
    persistHelpful(counts, mine);
  };

  useEffect(() => {
    if (!showForm) return;
    const t = window.setTimeout(() => {
      document.getElementById("review-author")?.focus();
    }, 50);
    return () => window.clearTimeout(t);
  }, [showForm]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!isSupabaseConfigured()) {
        setReviews(seedForProduct(productName));
        setLoading(false);
        return;
      }
      const { data, error: fetchError } = await getSupabase()
        .from("reviews")
        .select("*")
        .eq("product_name", productName)
        .order("created_at", { ascending: false })
        .limit(20);

      if (cancelled) return;
      if (fetchError) {
        setReviews(seedForProduct(productName));
        setLoading(false);
        return;
      }
      const remote = (data ?? []).map((row) => ({
        id: row.id as string,
        author: row.author_name as string,
        rating: row.rating as number,
        content: row.content as string,
        productName: row.product_name as string,
        date: formatDate(row.created_at as string),
      }));
      const seeds = seedForProduct(productName).filter(
        (s) => !remote.some((r) => r.content.trim() === s.content.trim()),
      );
      setReviews(remote.length > 0 ? [...remote, ...seeds] : seeds);
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [productName]);

  const avg = useMemo(() => {
    if (reviews.length === 0) return 0;
    return (
      Math.round(
        (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10,
      ) / 10
    );
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    let list =
      starFilter === "5"
        ? reviews.filter((r) => r.rating === 5)
        : starFilter === "4plus"
          ? reviews.filter((r) => r.rating >= 4)
          : [...reviews];
    if (sort === "rating") {
      list = [...list].sort(
        (a, b) => b.rating - a.rating || b.date.localeCompare(a.date),
      );
    } else if (sort === "helpful") {
      list = [...list].sort(
        (a, b) =>
          (helpful[b.id] || 0) - (helpful[a.id] || 0) ||
          b.date.localeCompare(a.date),
      );
    } else {
      list = [...list].sort((a, b) => b.date.localeCompare(a.date));
    }
    return list;
  }, [reviews, starFilter, sort, helpful]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !author.trim() || submitting) return;
    if (!isSupabaseConfigured()) {
      setError("후기 저장을 위해 Supabase 연결이 필요합니다.");
      return;
    }
    setSubmitting(true);
    setError("");
    const { data, error: insertError } = await getSupabase()
      .from("reviews")
      .insert([
        {
          author_name: author.trim(),
          rating,
          content: content.trim(),
          product_name: productName,
        },
      ])
      .select("*")
      .single();

    if (insertError || !data) {
      setError(insertError?.message || "후기 저장에 실패했습니다.");
      setSubmitting(false);
      return;
    }

    setReviews((prev) => [
      {
        id: data.id as string,
        author: data.author_name as string,
        rating: data.rating as number,
        content: data.content as string,
        productName: data.product_name as string,
        date: formatDate(data.created_at as string),
      },
      ...prev,
    ]);
    setContent("");
    setRating(5);
    setShowForm(false);
    setSubmitting(false);
  };

  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">구매 후기</h2>
          <div className="mt-2 flex items-center gap-2 text-sm text-muted">
            <Stars rating={Math.round(avg)} />
            <span className="font-semibold text-foreground">
              {reviews.length === 0 ? "아직 후기 없음" : `${avg}점`}
            </span>
            <span>· {reviews.length}개</span>
          </div>
          {reviews.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {(
                [
                  ["all", "전체"],
                  ["5", "5점"],
                  ["4plus", "4점 이상"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStarFilter(id)}
                  aria-pressed={starFilter === id}
                  className={`h-8 rounded-full px-3 text-xs font-semibold ${
                    starFilter === id
                      ? "bg-forest-green text-white"
                      : "border border-border bg-white text-foreground hover:bg-warm-beige"
                  }`}
                >
                  {label}
                </button>
              ))}
              <label className="ml-1 inline-flex items-center gap-1.5 text-xs text-muted">
                정렬
                <select
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as "newest" | "rating" | "helpful")
                  }
                  className="h-8 rounded-lg border border-border bg-white px-2 text-xs font-semibold text-foreground"
                >
                  <option value="newest">최신순</option>
                  <option value="rating">별점 높은순</option>
                  <option value="helpful">도움돼요순</option>
                </select>
              </label>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 items-center rounded-lg bg-forest-green px-4 text-sm font-semibold text-white"
        >
          {showForm ? "작성 취소" : "이 상품 후기 쓰기"}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-deep-red/10 px-3 py-2 text-sm text-deep-red">
          {error}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-3 border border-border bg-white p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="text-sm font-semibold">
              별점
              <div className="mt-2">
                <Stars rating={rating} onChange={setRating} size="md" />
              </div>
            </label>
            <label className="block text-sm font-semibold sm:w-48">
              닉네임
              <input
                id="review-author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                placeholder={isLoggedIn ? "회원 이름" : "예: 김*영"}
                className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm font-normal outline-none focus:border-forest-green"
              />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            한줄평
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              maxLength={120}
              placeholder="맛·포장·배송 느낌을 남겨 주세요"
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm font-normal outline-none focus:border-forest-green"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="h-11 rounded-lg bg-deep-red px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitting ? "등록 중..." : "등록하기"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-muted">후기 불러오는 중...</p>
      ) : reviews.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-white px-4 py-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            아직 후기가 없습니다
          </p>
          <p className="mt-2 text-sm text-muted">
            이 상품의 첫 후기를 남겨 주세요. 다른 고객에게 큰 도움이 됩니다.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-forest-green px-4 text-sm font-semibold text-white"
          >
            첫 후기 작성하기
          </button>
        </div>
      ) : visibleReviews.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          선택한 별점 조건에 맞는 후기가 없습니다.
        </p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {visibleReviews.map((review) => (
            <li key={review.id} className="border border-border bg-white p-4">
              <Stars rating={review.rating} />
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                “{review.content}”
              </p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-xs text-muted">
                  {review.author} · {review.date}
                </p>
                <button
                  type="button"
                  onClick={() => toggleHelpful(review.id)}
                  aria-pressed={Boolean(myHelpful[review.id])}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    myHelpful[review.id]
                      ? "bg-forest-green/10 text-forest-green"
                      : "border border-border text-muted hover:bg-warm-beige"
                  }`}
                >
                  도움돼요 {helpful[review.id] ? helpful[review.id] : ""}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
