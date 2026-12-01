import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api-guard";
import { getSupabase } from "@/lib/supabase";

export async function DELETE(request: Request) {
  const gate = await requireAdminApi();
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, message: gate.message },
      { status: gate.status },
    );
  }

  const body = (await request.json()) as { id?: string };
  if (!body.id) {
    return NextResponse.json(
      { ok: false, message: "후기 id가 필요합니다." },
      { status: 400 },
    );
  }

  const { error } = await getSupabase()
    .from("reviews")
    .delete()
    .eq("id", body.id);

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error.message ||
          "후기 삭제에 실패했습니다. grants.sql / admin-policies.sql을 확인해 주세요.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
