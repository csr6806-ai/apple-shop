import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-guard";
import { getSupabase } from "@/lib/supabase";

export async function GET() {
  const gate = await requireAdminApi();
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, message: gate.message },
      { status: gate.status },
    );
  }

  const supabase = getSupabase();
  const [ordersRes, profilesRes, reviewsRes, faqsRes] = await Promise.all([
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
  ]);

  if (ordersRes.error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          ordersRes.error.message ||
          "주문 목록을 불러오지 못했습니다. grants.sql을 확인해 주세요.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    orders: ordersRes.data ?? [],
    profiles: profilesRes.error ? [] : (profilesRes.data ?? []),
    reviews: reviewsRes.error ? [] : (reviewsRes.data ?? []),
    faqs: faqsRes.error ? [] : (faqsRes.data ?? []),
    warnings: [
      profilesRes.error
        ? `profiles: ${profilesRes.error.message}`
        : null,
      reviewsRes.error ? `reviews: ${reviewsRes.error.message}` : null,
      faqsRes.error ? `faqs: ${faqsRes.error.message}` : null,
    ].filter(Boolean),
  });
}
