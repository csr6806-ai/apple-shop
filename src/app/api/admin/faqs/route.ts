import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-guard";
import {
  isFaqCategory,
  mapFaqRow,
  seedRowsForInsert,
  sortFaqs,
} from "@/lib/faqs";
import { getSupabase } from "@/lib/supabase";
import type { FaqRow } from "@/types";

async function gateOrResponse() {
  const gate = await requireAdminApi();
  if (!gate.ok) {
    return {
      error: NextResponse.json(
        { ok: false, message: gate.message },
        { status: gate.status },
      ),
    };
  }
  return { supabase: getSupabase() };
}

export async function GET() {
  const gated = await gateOrResponse();
  if ("error" in gated) return gated.error;

  const { data, error } = await gated.supabase
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error.message ||
          "FAQ를 불러오지 못했습니다. supabase/faqs.sql을 실행해 주세요.",
        faqs: [],
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    faqs: sortFaqs(((data ?? []) as FaqRow[]).map(mapFaqRow)),
  });
}

export async function POST(request: Request) {
  const gated = await gateOrResponse();
  if ("error" in gated) return gated.error;

  const body = (await request.json()) as {
    action?: "create" | "seed";
    category?: string;
    question?: string;
    answer?: string;
    sortOrder?: number;
    published?: boolean;
  };

  if (body.action === "seed") {
    const { count, error: countError } = await gated.supabase
      .from("faqs")
      .select("*", { count: "exact", head: true });

    if (countError) {
      return NextResponse.json(
        {
          ok: false,
          message:
            countError.message ||
            "FAQ 테이블을 확인하지 못했습니다. faqs.sql을 실행해 주세요.",
        },
        { status: 500 },
      );
    }

    if ((count ?? 0) > 0) {
      return NextResponse.json({
        ok: true,
        seeded: 0,
        message: "이미 FAQ 데이터가 있어 시드를 건너뛰었습니다.",
      });
    }

    const { data, error } = await gated.supabase
      .from("faqs")
      .insert(seedRowsForInsert())
      .select("*");

    if (error) {
      return NextResponse.json(
        { ok: false, message: error.message || "시드 등록에 실패했습니다." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      seeded: data?.length ?? 0,
      faqs: sortFaqs(((data ?? []) as FaqRow[]).map(mapFaqRow)),
      message: `${data?.length ?? 0}개의 FAQ를 등록했습니다.`,
    });
  }

  const category = body.category?.trim() ?? "";
  const question = body.question?.trim() ?? "";
  const answer = body.answer?.trim() ?? "";

  if (!isFaqCategory(category) || !question || !answer) {
    return NextResponse.json(
      {
        ok: false,
        message: "카테고리·질문·답변을 모두 입력해 주세요.",
      },
      { status: 400 },
    );
  }

  const { data, error } = await gated.supabase
    .from("faqs")
    .insert([
      {
        category,
        question,
        answer,
        sort_order: Number.isFinite(body.sortOrder) ? Number(body.sortOrder) : 0,
        published: body.published !== false,
      },
    ])
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error?.message ||
          "FAQ 등록에 실패했습니다. faqs.sql / grants.sql을 확인해 주세요.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, faq: mapFaqRow(data as FaqRow) });
}

export async function PUT(request: Request) {
  const gated = await gateOrResponse();
  if ("error" in gated) return gated.error;

  const body = (await request.json()) as {
    id?: string;
    category?: string;
    question?: string;
    answer?: string;
    sortOrder?: number;
    published?: boolean;
  };

  if (!body.id) {
    return NextResponse.json(
      { ok: false, message: "FAQ id가 필요합니다." },
      { status: 400 },
    );
  }

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.category !== undefined) {
    if (!isFaqCategory(body.category)) {
      return NextResponse.json(
        { ok: false, message: "유효하지 않은 카테고리입니다." },
        { status: 400 },
      );
    }
    patch.category = body.category;
  }
  if (typeof body.question === "string") {
    const q = body.question.trim();
    if (!q) {
      return NextResponse.json(
        { ok: false, message: "질문을 입력해 주세요." },
        { status: 400 },
      );
    }
    patch.question = q;
  }
  if (typeof body.answer === "string") {
    const a = body.answer.trim();
    if (!a) {
      return NextResponse.json(
        { ok: false, message: "답변을 입력해 주세요." },
        { status: 400 },
      );
    }
    patch.answer = a;
  }
  if (body.sortOrder !== undefined) {
    patch.sort_order = Number(body.sortOrder) || 0;
  }
  if (body.published !== undefined) {
    patch.published = Boolean(body.published);
  }

  const { data, error } = await gated.supabase
    .from("faqs")
    .update(patch)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { ok: false, message: error?.message || "FAQ 수정에 실패했습니다." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, faq: mapFaqRow(data as FaqRow) });
}

export async function DELETE(request: Request) {
  const gated = await gateOrResponse();
  if ("error" in gated) return gated.error;

  const body = (await request.json()) as { id?: string };
  if (!body.id) {
    return NextResponse.json(
      { ok: false, message: "FAQ id가 필요합니다." },
      { status: 400 },
    );
  }

  const { error } = await gated.supabase.from("faqs").delete().eq("id", body.id);

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message || "FAQ 삭제에 실패했습니다." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
