import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-guard";
import { getSupabase } from "@/lib/supabase";
import type { OrderStatus } from "@/types";

export async function PATCH(request: Request) {
  const gate = await requireAdminApi();
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, message: gate.message },
      { status: gate.status },
    );
  }

  const body = (await request.json()) as {
    id?: string;
    status?: OrderStatus;
    tracking_number?: string | null;
  };

  if (!body.id) {
    return NextResponse.json(
      { ok: false, message: "주문 id가 필요합니다." },
      { status: 400 },
    );
  }

  const patch: Record<string, unknown> = {};
  if (body.status) patch.status = body.status;
  if (body.tracking_number !== undefined) {
    patch.tracking_number = body.tracking_number?.trim() || null;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json(
      { ok: false, message: "변경할 값이 없습니다." },
      { status: 400 },
    );
  }

  const { error } = await getSupabase()
    .from("orders")
    .update(patch)
    .eq("id", body.id);

  if (error) {
    return NextResponse.json(
      { ok: false, message: error.message || "주문 수정에 실패했습니다." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
