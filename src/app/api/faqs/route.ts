import { NextResponse } from "next/server";
import { getSeedFaqs, mapFaqRow, sortFaqs } from "@/lib/faqs";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { FaqRow } from "@/types";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      source: "seed",
      faqs: getSeedFaqs(true),
    });
  }

  const { data, error } = await getSupabase()
    .from("faqs")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json({
      ok: true,
      source: "seed",
      faqs: getSeedFaqs(true),
      warning: error.message,
    });
  }

  const rows = (data ?? []) as FaqRow[];
  if (rows.length === 0) {
    return NextResponse.json({
      ok: true,
      source: "seed",
      faqs: getSeedFaqs(true),
    });
  }

  return NextResponse.json({
    ok: true,
    source: "db",
    faqs: sortFaqs(rows.map(mapFaqRow)),
  });
}
