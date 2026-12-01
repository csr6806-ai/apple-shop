"use client";

import {
  Banknote,
  ClipboardList,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Truck,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/data/products";
import { ADMIN_SESSION_KEY } from "@/lib/admin-auth";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderRow, OrderStatus } from "@/types";

const ORDER_STATUSES: OrderStatus[] = [
  "입금대기",
  "결제완료",
  "배송중",
  "배송완료",
];

const paymentLabels: Record<string, string> = {
  bank: "무통장입금",
  card: "신용/체크카드",
  kakaopay: "카카오페이",
  naverpay: "네이버페이",
  tosspay: "토스페이",
  samsungpay: "삼성페이",
  phone: "휴대폰 결제",
};

function isToday(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>(
    {},
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
      setAuthed(true);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setFetchError(
        "Supabase 환경변수가 설정되지 않았습니다. .env.local 의 URL/ANON KEY를 확인해 주세요.",
      );
      setOrders([]);
      return;
    }

    setLoading(true);
    setFetchError("");

    const { data, error } = await getSupabase()
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setFetchError(
        "주문 목록을 불러오지 못했습니다. SQL 테이블/RLS 정책을 확인해 주세요.",
      );
      setOrders([]);
    } else {
      const rows = (data ?? []) as OrderRow[];
      setOrders(rows);
      const drafts: Record<string, string> = {};
      rows.forEach((order) => {
        drafts[order.id] = order.tracking_number ?? "";
      });
      setTrackingDrafts(drafts);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (authed) {
      void loadOrders();
    }
  }, [authed, loadOrders]);

  const stats = useMemo(() => {
    const todayOrders = orders.filter((o) => isToday(o.created_at));
    return {
      todayCount: todayOrders.length,
      totalSales: orders.reduce((sum, o) => sum + o.total_amount, 0),
      waitingCount: orders.filter((o) => o.status === "입금대기").length,
      preparingCount: orders.filter(
        (o) => o.status === "결제완료" || o.status === "배송중",
      ).length,
    };
  }, [orders]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (loggingIn) return;

    setLoggingIn(true);
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };

      if (!res.ok || !data.ok) {
        setLoginError(data.message || "비밀번호가 올바르지 않습니다.");
        return;
      }

      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      setAuthed(true);
      setPassword("");
    } catch {
      setLoginError("로그인 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAuthed(false);
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setSavingId(orderId);
    const { error } = await getSupabase()
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (error) {
      console.error(error);
      alert("상태 변경에 실패했습니다.");
    } else {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status } : order,
        ),
      );
    }
    setSavingId(null);
  };

  const saveTracking = async (orderId: string) => {
    setSavingId(orderId);
    const tracking = trackingDrafts[orderId]?.trim() || null;
    const { error } = await getSupabase()
      .from("orders")
      .update({ tracking_number: tracking })
      .eq("id", orderId);

    if (error) {
      console.error(error);
      alert("송장번호 저장에 실패했습니다.");
    } else {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, tracking_number: tracking }
            : order,
        ),
      );
    }
    setSavingId(null);
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm border border-border bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warm-beige text-forest-green">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-center text-xl font-bold text-foreground">
            관리자 로그인
          </h1>
          <p className="mt-2 text-center text-sm text-muted">
            사장님 전용 주문 관리 페이지입니다.
          </p>
          <label className="mt-6 block text-sm font-medium text-foreground">
            비밀번호
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green"
              placeholder="관리자 비밀번호"
              autoFocus
            />
          </label>
          {loginError && (
            <p className="mt-2 text-xs text-deep-red">{loginError}</p>
          )}
          <button
            type="submit"
            disabled={loggingIn}
            className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-forest-green text-sm font-semibold text-white hover:bg-forest-green-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingIn ? "확인 중..." : "입장하기"}
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            기본 비밀번호: appleadmin123
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-forest-green">
              ADMIN
            </p>
            <h1 className="text-lg font-bold text-foreground sm:text-xl">
              아침이슬 과수원 주문 관리
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-warm-beige"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">새로고침</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2a2a28] px-3 text-sm font-medium text-white"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={ClipboardList}
            label="오늘 주문"
            value={`${stats.todayCount}건`}
          />
          <StatCard
            icon={Banknote}
            label="총 매출액"
            value={formatPrice(stats.totalSales)}
          />
          <StatCard
            icon={Package}
            label="입금 대기"
            value={`${stats.waitingCount}건`}
          />
          <StatCard
            icon={Truck}
            label="배송 준비/진행"
            value={`${stats.preparingCount}건`}
          />
        </div>

        {fetchError && (
          <p className="mt-6 rounded-lg bg-deep-red/10 px-4 py-3 text-sm text-deep-red">
            {fetchError}
          </p>
        )}

        <section className="mt-6 overflow-hidden border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <h2 className="text-base font-bold text-foreground">주문 내역</h2>
            <p className="text-xs text-muted">최신순 · 총 {orders.length}건</p>
          </div>

          {loading ? (
            <p className="px-4 py-10 text-center text-sm text-muted">
              주문을 불러오는 중...
            </p>
          ) : orders.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted">
              아직 주문이 없습니다.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {orders.map((order) => (
                <article key={order.id} className="px-4 py-5 sm:px-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {order.order_number}
                        <span className="ml-2 text-xs font-medium text-muted">
                          {new Date(order.created_at).toLocaleString("ko-KR")}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        {order.orderer_name} · {order.orderer_phone}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        [{order.zip_code}] {order.address}{" "}
                        {order.address_detail}
                        <br />
                        수령인 {order.recipient_name} ({order.recipient_phone})
                        {order.delivery_memo
                          ? ` · 요청: ${order.delivery_memo}`
                          : ""}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-base font-bold text-deep-red">
                        {formatPrice(order.total_amount)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {paymentLabels[order.payment_method] ??
                          order.payment_method}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1 rounded-lg bg-warm-beige/60 px-3 py-2 text-xs text-foreground sm:text-sm">
                    {order.items.map((item) => (
                      <li key={`${order.id}-${item.productId}`}>
                        {item.name} × {item.quantity} (
                        {formatPrice(item.price * item.quantity)})
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 grid gap-3 sm:grid-cols-[160px_1fr_auto]">
                    <label className="block text-xs font-medium text-muted">
                      주문 상태
                      <select
                        value={order.status}
                        disabled={savingId === order.id}
                        onChange={(e) =>
                          void updateStatus(
                            order.id,
                            e.target.value as OrderStatus,
                          )
                        }
                        className="mt-1 h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-forest-green"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium text-muted">
                      송장번호
                      <input
                        type="text"
                        value={trackingDrafts[order.id] ?? ""}
                        onChange={(e) =>
                          setTrackingDrafts((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        placeholder="예: 123456789012"
                        className="mt-1 h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-forest-green"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => void saveTracking(order.id)}
                      className="flex h-11 w-full items-center justify-center rounded-lg bg-forest-green px-4 text-sm font-semibold text-white hover:bg-forest-green-light disabled:opacity-60 sm:w-auto sm:self-end"
                    >
                      {savingId === order.id ? "저장 중" : "송장 저장"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Package;
  label: string;
  value: string;
}) {
  return (
    <div className="border border-border bg-white p-4">
      <div className="flex items-center gap-2 text-muted">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-2 text-xl font-bold text-foreground">{value}</p>
    </div>
  );
}
