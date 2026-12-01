import { faqItems } from "@/data/faq";
import type { FaqCategory, FaqItem } from "@/types";
import type { FaqRow } from "@/types/database";

const CATEGORIES: FaqCategory[] = [
  "shipping",
  "order",
  "return",
  "storage",
  "product",
  "gift",
  "member",
];

export function isFaqCategory(value: string): value is FaqCategory {
  return (CATEGORIES as string[]).includes(value);
}

export function mapFaqRow(row: FaqRow): FaqItem {
  return {
    id: row.id,
    category: isFaqCategory(row.category) ? row.category : "order",
    question: row.question,
    answer: row.answer,
    sortOrder: row.sort_order,
    published: row.published,
  };
}

export function sortFaqs(items: FaqItem[]): FaqItem[] {
  return [...items].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.question.localeCompare(b.question, "ko");
  });
}

/** DB 미연결·빈 테이블일 때 쓰는 공개용 시드 */
export function getSeedFaqs(publishedOnly = true): FaqItem[] {
  const list = publishedOnly
    ? faqItems.filter((item) => item.published)
    : faqItems;
  return sortFaqs(list);
}

export function filterFaqs(
  items: FaqItem[],
  opts: { category?: FaqCategory | "all"; query?: string },
): FaqItem[] {
  const q = opts.query?.trim().toLowerCase() ?? "";
  return items.filter((item) => {
    if (opts.category && opts.category !== "all" && item.category !== opts.category) {
      return false;
    }
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q)
    );
  });
}

export function seedRowsForInsert() {
  return faqItems.map((item) => ({
    category: item.category,
    question: item.question,
    answer: item.answer,
    sort_order: item.sortOrder,
    published: item.published,
  }));
}
