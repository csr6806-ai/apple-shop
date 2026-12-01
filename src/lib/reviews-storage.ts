import { initialReviews } from "@/data/reviews";
import type { Review } from "@/types";

const STORAGE_KEY = "apple-shop-user-reviews";

export function loadStoredReviews(): Review[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Review[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r) =>
        r &&
        typeof r.id === "string" &&
        typeof r.author === "string" &&
        typeof r.content === "string" &&
        typeof r.rating === "number",
    );
  } catch {
    return [];
  }
}

export function saveStoredReviews(reviews: Review[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

/** 사용자가 작성한 후기를 앞에 두고 기본 샘플 후기와 합칩니다. */
export function mergeReviews(userReviews: Review[], remoteReviews?: Review[]) {
  const map = new Map<string, Review>();

  // 우선순위: 사용자 저장분 > 원격(DB) > 기본 샘플
  for (const review of initialReviews) map.set(review.id, review);
  if (remoteReviews) {
    for (const review of remoteReviews) map.set(review.id, review);
  }
  for (const review of userReviews) map.set(review.id, review);

  const merged = Array.from(map.values());

  // 사용자 작성분(샘플이 아닌 id)을 앞으로
  const sampleIds = new Set(initialReviews.map((r) => r.id));
  merged.sort((a, b) => {
    const aUser = !sampleIds.has(a.id);
    const bUser = !sampleIds.has(b.id);
    if (aUser && !bUser) return -1;
    if (!aUser && bUser) return 1;
    return 0;
  });

  return merged;
}

export function appendStoredReview(review: Review) {
  const current = loadStoredReviews();
  const next = [review, ...current.filter((r) => r.id !== review.id)];
  saveStoredReviews(next);
  return next;
}
