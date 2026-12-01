"use client";

import { Star } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { products } from "@/data/products";
import { initialReviews } from "@/data/reviews";
import {
  appendStoredReview,
  loadStoredReviews,
  mergeReviews,
} from "@/lib/reviews-storage";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Review } from "@/types";

function StarRating({
  rating,
  onChange,
  size = "sm",
}: {
  rating: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md";
}) {
  const iconClass = size === "md" ? "h-6 w-6" : "h-4 w-4";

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
            className={`${iconClass} ${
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

function formatReviewDate(iso: string) {
  return new Date(iso)
    .toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/\. /g, ".")
    .replace(/\.$/, "");
}

function mapRemoteReview(row: {
  id: string;
  author_name: string;
  rating: number;
  content: string;
  product_name: string;
  created_at: string;
}): Review {
  return {
    id: row.id,
    author: row.author_name,
    rating: row.rating,
    content: row.content,
    productName: row.product_name,
    date: formatReviewDate(row.created_at),
  };
}

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [productName, setProductName] = useState(
    products[1]?.name ?? products[0]?.name ?? "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      const stored = loadStoredReviews();

      if (!isSupabaseConfigured()) {
        if (!cancelled) {
          setReviews(mergeReviews(stored));
          setLoading(false);
        }
        return;
      }

      const { data, error: fetchError } = await getSupabase()
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (cancelled) return;

      if (fetchError) {
        console.error(fetchError);
        // DB 실패해도 로컬 저장 후기는 보여줌
        setReviews(mergeReviews(stored));
        setLoading(false);
        return;
      }

      const remote = (data ?? []).map((row) =>
        mapRemoteReview(
          row as {
            id: string;
            author_name: string;
            rating: number;
            content: string;
            product_name: string;
            created_at: string;
          },
        ),
      );

      setReviews(mergeReviews(stored, remote));
      setLoading(false);
    }

    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !author.trim() || submitting) return;

    setSubmitting(true);
    setError("");

    const payload = {
      author_name: author.trim(),
      rating,
      content: content.trim(),
      product_name: productName,
    };

    let newReview: Review | null = null;

    if (isSupabaseConfigured()) {
      const { data, error: insertError } = await getSupabase()
        .from("reviews")
        .insert([payload])
        .select("*")
        .single();

      if (insertError || !data) {
        console.error(insertError);
        // DB 저장 실패해도 로컬에 저장해 새로고침 후에도 보이게 함
        newReview = {
          id: `local-${Date.now()}`,
          author: payload.author_name,
          rating: payload.rating,
          content: payload.content,
          productName: payload.product_name,
          date: formatReviewDate(new Date().toISOString()),
        };
        setError(
          "서버 저장에 실패해 이 브라우저에만 임시 저장되었습니다. Supabase 설정을 확인해 주세요.",
        );
      } else {
        newReview = mapRemoteReview(
          data as {
            id: string;
            author_name: string;
            rating: number;
            content: string;
            product_name: string;
            created_at: string;
          },
        );
      }
    } else {
      newReview = {
        id: `local-${Date.now()}`,
        author: payload.author_name,
        rating: payload.rating,
        content: payload.content,
        productName: payload.product_name,
        date: formatReviewDate(new Date().toISOString()),
      };
    }

    if (newReview) {
      appendStoredReview(newReview);
      setReviews((prev) => mergeReviews([newReview!], prev));
    }

    setContent("");
    setAuthor("");
    setRating(5);
    setShowForm(false);
    setSubmitting(false);
  };

  return (
    <section id="reviews" className="scroll-mt-20 bg-cream py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-forest-green">
              고객 후기
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              먼저 드셔본 분들의 이야기
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-forest-green px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-green-light sm:w-auto"
          >
            {showForm ? "작성 취소" : "후기 작성하기"}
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
            className="mt-8 rounded-xl border border-border bg-white p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="text-sm font-semibold text-foreground">
                별점
                <div className="mt-2">
                  <StarRating rating={rating} onChange={setRating} size="md" />
                </div>
              </label>
              <label className="block text-sm font-semibold text-foreground sm:w-48">
                닉네임
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="예: 김*영"
                  required
                  className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm font-normal outline-none focus:border-forest-green"
                />
              </label>
            </div>
            <label className="mt-4 block text-sm font-semibold text-foreground">
              구매 상품
              <select
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm font-normal outline-none focus:border-forest-green"
              >
                {products.map((product) => (
                  <option key={product.id} value={product.name}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-semibold text-foreground">
              한줄평
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="맛과 배송, 포장에 대한 느낌을 남겨주세요"
                required
                maxLength={120}
                className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm font-normal outline-none focus:border-forest-green"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 h-11 rounded-lg bg-deep-red px-6 text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark disabled:opacity-60"
            >
              {submitting ? "등록 중..." : "등록하기"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="mt-10 text-center text-sm text-muted">
            후기를 불러오는 중...
          </p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col border border-border bg-white p-5"
              >
                <StarRating rating={review.rating} />
                <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{review.content}&rdquo;
                </p>
                <div className="mt-4 border-t border-border pt-3">
                  <p className="text-sm font-semibold text-foreground">
                    {review.author}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {review.productName} · {review.date}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
