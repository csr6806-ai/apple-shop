"use client";

import {
  Banknote,
  ClipboardList,
  CircleHelp,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  Truck,
  Users,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { BRAND } from "@/data/brand";
import { FAQ_CATEGORIES, getFaqCategoryLabel } from "@/data/faq";
import { formatPrice } from "@/data/products";
import { ADMIN_SESSION_KEY } from "@/lib/admin-auth";
import { mapFaqRow, sortFaqs } from "@/lib/faqs";
import type {
  FaqCategory,
  FaqItem,
  FaqRow,
  OrderRow,
  OrderStatus,
  ProfileRow,
  ReviewRow,
} from "@/types";

const FAQ_CATEGORY_OPTIONS = FAQ_CATEGORIES.filter(
  (c): c is { id: FaqCategory; label: string } => c.id !== "all",
);

const ORDER_STATUSES: OrderStatus[] = [
  "입금대기",
  "결제완료",
  "배송중",
  "배송완료",
];

const paymentLabels: Record<string, string> = {
  naverpay: "카드 간편결제",
  account: "계좌 간편결제",
  npay_money: "Npay 머니",
  samsungpay: "삼성페이",
  card: "신용/체크카드",
  applepay: "애플페이",
  phone: "휴대폰",
  bank: "무통장입금",
  kakaopay: "카카오페이",
  tosspay: "토스페이",
};

type AdminTab = "orders" | "members" | "reviews" | "faqs";
type MemberFilter = "all" | "member" | "guest";

const emptyFaqForm = {
  category: "shipping" as FaqCategory,
  question: "",
  answer: "",
  sortOrder: 100,
  published: true,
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
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [reviewQuery, setReviewQuery] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>(
    {},
  );
  const [savingId, setSavingId] = useState<string | null>(null);

  const [orderQuery, setOrderQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [memberFilter, setMemberFilter] = useState<MemberFilter>("all");
  const [orderDateFrom, setOrderDateFrom] = useState("");
  const [orderDateTo, setOrderDateTo] = useState("");
  const [orderDatePreset, setOrderDatePreset] = useState<
    "all" | "today" | "7d" | "30d"
  >("all");
  const [faqQuery, setFaqQuery] = useState("");
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<
    FaqCategory | "all"
  >("all");
  const [faqForm, setFaqForm] = useState(emptyFaqForm);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqMessage, setFaqMessage] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
      setAuthed(true);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setFetchError("");

    try {
      const res = await fetch("/api/admin/data", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        orders?: OrderRow[];
        profiles?: ProfileRow[];
        reviews?: ReviewRow[];
        faqs?: FaqRow[];
        warnings?: string[];
      };

      if (!res.ok || !data.ok) {
        setFetchError(
          data.message ||
            "데이터를 불러오지 못했습니다. 관리자 로그인·Supabase 환경변수를 확인해 주세요.",
        );
        setOrders([]);
        setProfiles([]);
        setReviews([]);
        setFaqs([]);
        if (res.status === 401) {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
          setAuthed(false);
        }
        return;
      }

      const rows = (data.orders ?? []) as OrderRow[];
      setOrders(rows);
      const drafts: Record<string, string> = {};
      rows.forEach((order) => {
        drafts[order.id] = order.tracking_number ?? "";
      });
      setTrackingDrafts(drafts);
      setProfiles((data.profiles ?? []) as ProfileRow[]);
      setReviews((data.reviews ?? []) as ReviewRow[]);
      setFaqs(sortFaqs((data.faqs ?? []).map(mapFaqRow)));
      if (data.warnings?.length) {
        console.warn(data.warnings.join(" | "));
      }
    } catch {
      setFetchError("관리자 API 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      setOrders([]);
      setProfiles([]);
      setReviews([]);
      setFaqs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) void loadAll();
  }, [authed, loadAll]);

  const stats = useMemo(() => {
    const todayOrders = orders.filter((o) => isToday(o.created_at));
    const memberOrders = orders.filter((o) => Boolean(o.user_id));
    const dayCounts: number[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      dayCounts.push(
        orders.filter((o) => {
          const t = new Date(o.created_at).getTime();
          return t >= day.getTime() && t < next.getTime();
        }).length,
      );
    }
    return {
      todayCount: todayOrders.length,
      totalSales: orders.reduce((sum, o) => sum + o.total_amount, 0),
      waitingCount: orders.filter((o) => o.status === "입금대기").length,
      preparingCount: orders.filter(
        (o) => o.status === "결제완료" || o.status === "배송중",
      ).length,
      memberOrderCount: memberOrders.length,
      guestOrderCount: orders.length - memberOrders.length,
      memberCount: profiles.length,
      reviewCount: reviews.length,
      faqCount: faqs.length,
      faqPublished: faqs.filter((f) => f.published).length,
      last7Days: dayCounts,
    };
  }, [orders, profiles, reviews, faqs]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return faqs.filter((item) => {
      if (faqCategoryFilter !== "all" && item.category !== faqCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [faqs, faqQuery, faqCategoryFilter]);

  const applyOrderDatePreset = (preset: "all" | "today" | "7d" | "30d") => {
    setOrderDatePreset(preset);
    if (preset === "all") {
      setOrderDateFrom("");
      setOrderDateTo("");
      return;
    }
    const end = new Date();
    const start = new Date();
    if (preset === "today") {
      /* same day */
    } else if (preset === "7d") {
      start.setDate(start.getDate() - 6);
    } else {
      start.setDate(start.getDate() - 29);
    }
    const toInput = (d: Date) => d.toISOString().slice(0, 10);
    setOrderDateFrom(toInput(start));
    setOrderDateTo(toInput(end));
  };

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    const fromTs = orderDateFrom
      ? new Date(`${orderDateFrom}T00:00:00`).getTime()
      : null;
    const toTs = orderDateTo
      ? new Date(`${orderDateTo}T23:59:59`).getTime()
      : null;
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (memberFilter === "member" && !order.user_id) return false;
      if (memberFilter === "guest" && order.user_id) return false;
      const created = new Date(order.created_at).getTime();
      if (fromTs != null && created < fromTs) return false;
      if (toTs != null && created > toTs) return false;
      if (!q) return true;
      const hay = [
        order.order_number,
        order.orderer_name,
        order.orderer_phone,
        order.recipient_name,
        order.recipient_phone,
        order.address,
        order.tracking_number ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [
    orders,
    orderQuery,
    statusFilter,
    memberFilter,
    orderDateFrom,
    orderDateTo,
  ]);

  const derivedMembers = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        phone: string;
        orderCount: number;
        totalSpent: number;
        lastOrderAt: string;
        isRegistered: boolean;
        provider?: string;
        email?: string;
        loginId?: string;
      }
    >();

    for (const profile of profiles) {
      map.set(profile.id, {
        key: profile.id,
        name: profile.name || "회원",
        phone: profile.phone || "-",
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: profile.created_at,
        isRegistered: true,
        provider: profile.provider || "email",
        email: profile.email || undefined,
        loginId: profile.login_id || undefined,
      });
    }

    for (const order of orders) {
      if (order.user_id) {
        const existing = map.get(order.user_id);
        if (existing) {
          existing.orderCount += 1;
          existing.totalSpent += order.total_amount;
          if (order.created_at > existing.lastOrderAt) {
            existing.lastOrderAt = order.created_at;
          }
          if (!existing.phone || existing.phone === "-") {
            existing.phone = order.orderer_phone;
          }
        } else {
          map.set(order.user_id, {
            key: order.user_id,
            name: order.orderer_name,
            phone: order.orderer_phone,
            orderCount: 1,
            totalSpent: order.total_amount,
            lastOrderAt: order.created_at,
            isRegistered: false,
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.lastOrderAt < b.lastOrderAt ? 1 : -1,
    );
  }, [orders, profiles]);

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

  const handleLogout = async () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setAuthed(false);
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setSavingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        alert(data.message || "상태 변경에 실패했습니다.");
      } else {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId ? { ...order, status } : order,
          ),
        );
      }
    } catch {
      alert("상태 변경 요청에 실패했습니다.");
    }
    setSavingId(null);
  };

  const saveTracking = async (orderId: string) => {
    setSavingId(orderId);
    const tracking = trackingDrafts[orderId]?.trim() || null;
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, tracking_number: tracking }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        alert(data.message || "송장번호 저장에 실패했습니다.");
      } else {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId
              ? { ...order, tracking_number: tracking }
              : order,
          ),
        );
      }
    } catch {
      alert("송장 저장 요청에 실패했습니다.");
    }
    setSavingId(null);
  };

  const deleteReview = async (reviewId: string) => {
    if (!confirm("이 후기를 삭제할까요?")) return;
    setSavingId(reviewId);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reviewId }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        alert(data.message || "후기 삭제에 실패했습니다.");
      } else {
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      }
    } catch {
      alert("후기 삭제 요청에 실패했습니다.");
    }
    setSavingId(null);
  };

  const resetFaqForm = () => {
    setFaqForm(emptyFaqForm);
    setEditingFaqId(null);
  };

  const startEditFaq = (item: FaqItem) => {
    setEditingFaqId(item.id);
    setFaqForm({
      category: item.category,
      question: item.question,
      answer: item.answer,
      sortOrder: item.sortOrder,
      published: item.published,
    });
    setFaqMessage("");
  };

  const saveFaq = async (e: FormEvent) => {
    e.preventDefault();
    setSavingId(editingFaqId ?? "faq-new");
    setFaqMessage("");
    try {
      const res = await fetch("/api/admin/faqs", {
        method: editingFaqId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingFaqId
            ? {
                id: editingFaqId,
                category: faqForm.category,
                question: faqForm.question,
                answer: faqForm.answer,
                sortOrder: faqForm.sortOrder,
                published: faqForm.published,
              }
            : {
                action: "create",
                category: faqForm.category,
                question: faqForm.question,
                answer: faqForm.answer,
                sortOrder: faqForm.sortOrder,
                published: faqForm.published,
              },
        ),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        faq?: FaqItem;
      };
      if (!res.ok || !data.ok || !data.faq) {
        setFaqMessage(data.message || "FAQ 저장에 실패했습니다.");
      } else {
        setFaqs((prev) => {
          const next = editingFaqId
            ? prev.map((f) => (f.id === editingFaqId ? data.faq! : f))
            : [...prev, data.faq!];
          return sortFaqs(next);
        });
        resetFaqForm();
        setFaqMessage(editingFaqId ? "FAQ를 수정했습니다." : "FAQ를 등록했습니다.");
      }
    } catch {
      setFaqMessage("FAQ 저장 요청에 실패했습니다.");
    }
    setSavingId(null);
  };

  const deleteFaq = async (faqId: string) => {
    if (!confirm("이 FAQ를 삭제할까요?")) return;
    setSavingId(faqId);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: faqId }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        alert(data.message || "FAQ 삭제에 실패했습니다.");
      } else {
        setFaqs((prev) => prev.filter((f) => f.id !== faqId));
        if (editingFaqId === faqId) resetFaqForm();
      }
    } catch {
      alert("FAQ 삭제 요청에 실패했습니다.");
    }
    setSavingId(null);
  };

  const toggleFaqPublished = async (item: FaqItem) => {
    setSavingId(item.id);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, published: !item.published }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        faq?: FaqItem;
      };
      if (!res.ok || !data.ok || !data.faq) {
        alert(data.message || "게시 상태 변경에 실패했습니다.");
      } else {
        setFaqs((prev) =>
          sortFaqs(prev.map((f) => (f.id === item.id ? data.faq! : f))),
        );
      }
    } catch {
      alert("게시 상태 변경 요청에 실패했습니다.");
    }
    setSavingId(null);
  };

  const seedFaqs = async () => {
    if (!confirm("기본 FAQ 시드를 DB에 등록할까요? (비어 있을 때만)")) return;
    setSavingId("faq-seed");
    setFaqMessage("");
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        faqs?: FaqItem[];
      };
      if (!res.ok || !data.ok) {
        setFaqMessage(
          data.message ||
            "시드 등록 실패. Supabase SQL Editor에서 supabase/faqs.sql을 실행해 주세요.",
        );
      } else {
        if (data.faqs?.length) setFaqs(sortFaqs(data.faqs));
        else await loadAll();
        setFaqMessage(data.message || "시드 등록이 완료되었습니다.");
      }
    } catch {
      setFaqMessage("시드 등록 요청에 실패했습니다.");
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
            {BRAND.name} 주문·회원·후기·FAQ 관리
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
              {BRAND.name} 관리자
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            icon={ClipboardList}
            label="오늘 주문"
            value={`${stats.todayCount}건`}
            spark={stats.last7Days}
          />
          <StatCard icon={Banknote} label="총 매출액" value={formatPrice(stats.totalSales)} />
          <StatCard icon={Users} label="회원 주문 / 비회원" value={`${stats.memberOrderCount} / ${stats.guestOrderCount}`} />
          <StatCard icon={MessageSquare} label="후기 / 회원수" value={`${stats.reviewCount} / ${stats.memberCount}`} />
          <StatCard
            icon={CircleHelp}
            label="FAQ 게시 / 전체"
            value={`${stats.faqPublished} / ${stats.faqCount}`}
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-b border-border pb-3">
          {(
            [
              { id: "orders" as const, label: "주문 관리", icon: Package },
              { id: "members" as const, label: "회원 관리", icon: Users },
              { id: "reviews" as const, label: "후기 관리", icon: MessageSquare },
              { id: "faqs" as const, label: "FAQ 관리", icon: CircleHelp },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors ${
                tab === item.id
                  ? "bg-forest-green text-white"
                  : "border border-border bg-white text-foreground hover:bg-warm-beige"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </div>

        {fetchError && (
          <p className="mt-4 rounded-lg bg-deep-red/10 px-4 py-3 text-sm text-deep-red">
            {fetchError}
          </p>
        )}

        {tab === "orders" && (
          <section className="mt-4 overflow-hidden border border-border bg-white">
            <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <h2 className="text-base font-bold text-foreground">
                주문 내역
                <span className="ml-2 text-xs font-medium text-muted">
                  {filteredOrders.length}/{orders.length}건
                </span>
              </h2>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="주문번호·이름·연락처 검색"
                    className="h-10 w-full rounded-lg border border-border bg-cream pl-9 pr-3 text-sm outline-none focus:border-forest-green sm:w-56"
                  />
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as OrderStatus | "all")
                  }
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm"
                >
                  <option value="all">전체 상태</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={memberFilter}
                  onChange={(e) =>
                    setMemberFilter(e.target.value as MemberFilter)
                  }
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm"
                >
                  <option value="all">회원+비회원</option>
                  <option value="member">회원 주문</option>
                  <option value="guest">비회원 주문</option>
                </select>
                <select
                  value={orderDatePreset}
                  onChange={(e) =>
                    applyOrderDatePreset(
                      e.target.value as "all" | "today" | "7d" | "30d",
                    )
                  }
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm"
                  aria-label="주문 기간 프리셋"
                >
                  <option value="all">전체 기간</option>
                  <option value="today">오늘</option>
                  <option value="7d">최근 7일</option>
                  <option value="30d">최근 30일</option>
                </select>
                <label className="flex h-10 items-center gap-1 text-xs text-muted">
                  부터
                  <input
                    type="date"
                    value={orderDateFrom}
                    onChange={(e) => {
                      setOrderDatePreset("all");
                      setOrderDateFrom(e.target.value);
                    }}
                    className="h-10 rounded-lg border border-border bg-white px-2 text-sm text-foreground"
                  />
                </label>
                <label className="flex h-10 items-center gap-1 text-xs text-muted">
                  까지
                  <input
                    type="date"
                    value={orderDateTo}
                    onChange={(e) => {
                      setOrderDatePreset("all");
                      setOrderDateTo(e.target.value);
                    }}
                    className="h-10 rounded-lg border border-border bg-white px-2 text-sm text-foreground"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const rows = [
                      [
                        "order_number",
                        "status",
                        "orderer_name",
                        "orderer_phone",
                        "total_amount",
                        "payment_method",
                        "created_at",
                      ].join(","),
                      ...filteredOrders.map((o) =>
                        [
                          o.order_number,
                          o.status,
                          `"${o.orderer_name.replace(/"/g, '""')}"`,
                          o.orderer_phone,
                          o.total_amount,
                          o.payment_method,
                          o.created_at,
                        ].join(","),
                      ),
                    ].join("\n");
                    const blob = new Blob([`\uFEFF${rows}`], {
                      type: "text/csv;charset=utf-8",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="h-10 rounded-lg border border-forest-green px-3 text-xs font-semibold text-forest-green hover:bg-forest-green/5"
                >
                  CSV 내보내기
                </button>
                {(orderQuery ||
                  statusFilter !== "all" ||
                  memberFilter !== "all" ||
                  orderDateFrom ||
                  orderDateTo) && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrderQuery("");
                      setStatusFilter("all");
                      setMemberFilter("all");
                      applyOrderDatePreset("all");
                    }}
                    className="h-10 rounded-lg border border-border px-3 text-xs font-semibold text-muted hover:bg-warm-beige hover:text-foreground"
                  >
                    필터 초기화
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                불러오는 중...
              </p>
            ) : filteredOrders.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                조건에 맞는 주문이 없습니다.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {filteredOrders.map((order) => (
                  <article key={order.id} className="px-4 py-5 sm:px-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {order.order_number}
                          <span
                            className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              order.user_id
                                ? "bg-forest-green/10 text-forest-green"
                                : "bg-warm-beige text-muted"
                            }`}
                          >
                            {order.user_id ? "회원" : "비회원"}
                          </span>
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
                          {order.delivery_memo?.includes("선물주문") ? (
                            <span className="ml-1 inline-flex rounded bg-forest-green/10 px-1.5 py-0.5 text-[10px] font-bold text-forest-green">
                              선물
                            </span>
                          ) : null}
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
        )}

        {tab === "members" && (
          <section className="mt-4 overflow-hidden border border-border bg-white">
            <div className="border-b border-border px-4 py-3 sm:px-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    회원 관리
                    <span className="ml-2 text-xs font-medium text-muted" aria-live="polite">
                      {
                        derivedMembers.filter((m) => {
                          const q = memberQuery.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            m.name.toLowerCase().includes(q) ||
                            (m.email || "").toLowerCase().includes(q) ||
                            (m.loginId || "").toLowerCase().includes(q) ||
                            m.phone.includes(q)
                          );
                        }).length
                      }
                      /{derivedMembers.length}명
                    </span>
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    가입 회원(profiles)과 회원 주문 이력을 함께 봅니다. 비회원 주문은
                    주문 탭에서 필터하세요.
                  </p>
                </div>
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    value={memberQuery}
                    onChange={(e) => setMemberQuery(e.target.value)}
                    placeholder="이름·이메일·ID·연락처"
                    className="h-10 w-full rounded-lg border border-border bg-cream pl-9 pr-3 text-sm outline-none focus:border-forest-green sm:w-56"
                  />
                </label>
              </div>
            </div>
            {loading ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                불러오는 중...
              </p>
            ) : derivedMembers.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                아직 회원·회원 주문이 없습니다. 회원가입 후 주문이 들어오면 여기에
                표시됩니다.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {derivedMembers
                  .filter((member) => {
                    const q = memberQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      member.name.toLowerCase().includes(q) ||
                      (member.email || "").toLowerCase().includes(q) ||
                      (member.loginId || "").toLowerCase().includes(q) ||
                      member.phone.includes(q)
                    );
                  })
                  .map((member) => (
                  <article key={member.key} className="px-4 py-4 sm:px-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {member.name}
                          <span
                            className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              member.isRegistered
                                ? "bg-forest-green/10 text-forest-green"
                                : "bg-warm-beige text-muted"
                            }`}
                          >
                            {member.isRegistered
                              ? `가입 · ${member.provider || "email"}`
                              : "주문 연동만"}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {member.loginId ? `ID ${member.loginId} · ` : ""}
                          {member.email ? `${member.email} · ` : ""}
                          {member.phone}
                        </p>
                      </div>
                      <div className="text-left text-sm sm:text-right">
                        <p className="font-semibold text-foreground">
                          주문 {member.orderCount}건 ·{" "}
                          {formatPrice(member.totalSpent)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          최근{" "}
                          {new Date(member.lastOrderAt).toLocaleString("ko-KR")}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "reviews" && (
          <section className="mt-4 overflow-hidden border border-border bg-white">
            <div className="border-b border-border px-4 py-3 sm:px-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    후기 관리
                    <span className="ml-2 text-xs font-medium text-muted" aria-live="polite">
                      {
                        reviews.filter((r) => {
                          const q = reviewQuery.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            r.author_name.toLowerCase().includes(q) ||
                            r.product_name.toLowerCase().includes(q) ||
                            r.content.toLowerCase().includes(q)
                          );
                        }).length
                      }
                      /{reviews.length}건
                    </span>
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    부적절한 후기는 삭제할 수 있습니다. (삭제 정책: grants.sql /
                    admin-policies.sql)
                  </p>
                </div>
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    value={reviewQuery}
                    onChange={(e) => setReviewQuery(e.target.value)}
                    placeholder="작성자·상품·내용 검색"
                    className="h-10 w-full rounded-lg border border-border bg-cream pl-9 pr-3 text-sm outline-none focus:border-forest-green sm:w-56"
                  />
                </label>
              </div>
            </div>
            {loading ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                불러오는 중...
              </p>
            ) : reviews.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                등록된 후기가 없습니다.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {reviews
                  .filter((review) => {
                    const q = reviewQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      review.author_name.toLowerCase().includes(q) ||
                      review.product_name.toLowerCase().includes(q) ||
                      review.content.toLowerCase().includes(q)
                    );
                  })
                  .map((review) => (
                  <article
                    key={review.id}
                    className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5"
                  >
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {review.author_name}
                        <span className="ml-2 text-amber-500">
                          {"★".repeat(review.rating)}
                          {"☆".repeat(5 - review.rating)}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {review.product_name} ·{" "}
                        {new Date(review.created_at).toLocaleString("ko-KR")}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-foreground">
                        {review.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingId === review.id}
                      onClick={() => void deleteReview(review.id)}
                      className="h-10 shrink-0 rounded-lg border border-deep-red/30 px-3 text-sm font-semibold text-deep-red hover:bg-deep-red/5 disabled:opacity-60"
                    >
                      삭제
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "faqs" && (
          <section className="mt-4 space-y-4">
            <div className="border border-border bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    {editingFaqId ? "FAQ 수정" : "FAQ 등록"}
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    고객센터·홈 FAQ에 노출됩니다. DB 테이블이 없으면{" "}
                    <code className="rounded bg-warm-beige px-1">supabase/faqs.sql</code>
                    을 먼저 실행하세요. 정렬 숫자가 작을수록 위에 표시됩니다.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingId === "faq-seed"}
                  onClick={() => void seedFaqs()}
                  className="h-10 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-warm-beige disabled:opacity-60"
                >
                  {savingId === "faq-seed" ? "시드 중..." : "기본 FAQ 시드 등록"}
                </button>
              </div>

              <form onSubmit={saveFaq} className="mt-4 grid gap-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block text-xs font-medium text-muted">
                    카테고리
                    <select
                      value={faqForm.category}
                      onChange={(e) =>
                        setFaqForm((prev) => ({
                          ...prev,
                          category: e.target.value as FaqCategory,
                        }))
                      }
                      className="mt-1 h-11 w-full rounded-lg border border-border bg-cream px-3 text-sm text-foreground"
                    >
                      {FAQ_CATEGORY_OPTIONS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-medium text-muted">
                    정렬 순서
                    <input
                      type="number"
                      value={faqForm.sortOrder}
                      onChange={(e) =>
                        setFaqForm((prev) => ({
                          ...prev,
                          sortOrder: Number(e.target.value) || 0,
                        }))
                      }
                      className="mt-1 h-11 w-full rounded-lg border border-border bg-cream px-3 text-sm"
                    />
                  </label>
                  <label className="mt-6 inline-flex items-center gap-2 text-sm text-foreground sm:mt-8">
                    <input
                      type="checkbox"
                      checked={faqForm.published}
                      onChange={(e) =>
                        setFaqForm((prev) => ({
                          ...prev,
                          published: e.target.checked,
                        }))
                      }
                      className="accent-forest-green"
                    />
                    공개 게시
                  </label>
                </div>
                <label className="block text-xs font-medium text-muted">
                  질문
                  <input
                    required
                    value={faqForm.question}
                    onChange={(e) =>
                      setFaqForm((prev) => ({
                        ...prev,
                        question: e.target.value,
                      }))
                    }
                    placeholder="예: 배송비는 얼마인가요?"
                    className="mt-1 h-11 w-full rounded-lg border border-border bg-cream px-3 text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-muted">
                  답변
                  <textarea
                    required
                    rows={4}
                    value={faqForm.answer}
                    onChange={(e) =>
                      setFaqForm((prev) => ({
                        ...prev,
                        answer: e.target.value,
                      }))
                    }
                    placeholder="고객에게 안내할 답변을 적어 주세요."
                    className="mt-1 w-full resize-y rounded-lg border border-border bg-cream px-3 py-2.5 text-sm"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={savingId === (editingFaqId ?? "faq-new")}
                    className="h-11 rounded-lg bg-forest-green px-4 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {savingId === (editingFaqId ?? "faq-new")
                      ? "저장 중..."
                      : editingFaqId
                        ? "수정 저장"
                        : "새 FAQ 등록"}
                  </button>
                  {editingFaqId && (
                    <button
                      type="button"
                      onClick={resetFaqForm}
                      className="h-11 rounded-lg border border-border px-4 text-sm font-semibold"
                    >
                      작성 취소
                    </button>
                  )}
                </div>
                {faqMessage && (
                  <p className="text-sm text-forest-green">{faqMessage}</p>
                )}
              </form>
            </div>

            <div className="overflow-hidden border border-border bg-white">
              <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <h2 className="text-base font-bold text-foreground">
                  FAQ 목록
                  <span
                    className="ml-2 text-xs font-medium text-muted"
                    aria-live="polite"
                  >
                    {filteredFaqs.length}/{faqs.length}건
                    {faqQuery.trim() || faqCategoryFilter !== "all"
                      ? " · 필터 적용"
                      : ""}
                  </span>
                </h2>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label className="relative block">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder="질문·답변 검색"
                      className="h-10 w-full rounded-lg border border-border bg-cream pl-9 pr-3 text-sm outline-none focus:border-forest-green sm:w-52"
                    />
                  </label>
                  <select
                    value={faqCategoryFilter}
                    onChange={(e) =>
                      setFaqCategoryFilter(
                        e.target.value as FaqCategory | "all",
                      )
                    }
                    className="h-10 rounded-lg border border-border bg-white px-3 text-sm"
                  >
                    <option value="all">전체 카테고리</option>
                    {FAQ_CATEGORY_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {loading ? (
                <p className="px-4 py-10 text-center text-sm text-muted">
                  불러오는 중...
                </p>
              ) : filteredFaqs.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-muted">
                  {faqs.length === 0
                    ? "등록된 FAQ가 없습니다. 위 폼으로 추가하거나 시드 등록을 눌러 주세요."
                    : "조건에 맞는 FAQ가 없습니다."}
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {filteredFaqs.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-forest-green">
                          {getFaqCategoryLabel(item.category)}
                          <span className="ml-2 text-muted">
                            정렬 {item.sortOrder}
                          </span>
                          <span
                            className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              item.published
                                ? "bg-forest-green/10 text-forest-green"
                                : "bg-warm-beige text-muted"
                            }`}
                          >
                            {item.published ? "게시" : "비공개"}
                          </span>
                        </p>
                        <p className="mt-1 text-sm font-bold text-foreground">
                          {item.question}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {item.answer}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => startEditFaq(item)}
                          className="h-10 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-warm-beige"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => void toggleFaqPublished(item)}
                          className="h-10 rounded-lg border border-border px-3 text-xs font-semibold hover:bg-warm-beige disabled:opacity-60"
                        >
                          {item.published ? "비공개" : "게시"}
                        </button>
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => void deleteFaq(item.id)}
                          className="h-10 rounded-lg border border-deep-red/30 px-3 text-xs font-semibold text-deep-red hover:bg-deep-red/5 disabled:opacity-60"
                        >
                          삭제
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <p className="mt-6 flex items-center gap-2 text-xs text-muted">
          <Truck className="h-3.5 w-3.5" />
          입금 대기 {stats.waitingCount}건 · 배송 준비/진행 {stats.preparingCount}
          건 · FAQ {stats.faqCount}건
        </p>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  spark,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  spark?: number[];
}) {
  const max = spark ? Math.max(1, ...spark) : 1;
  return (
    <div className="border border-border bg-white p-4">
      <div className="flex items-center gap-2 text-muted">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-2 text-xl font-bold text-foreground">{value}</p>
      {spark && (
        <div
          className="mt-3 flex h-8 items-end gap-0.5"
          aria-label="최근 7일 주문 수"
          title="최근 7일 주문"
        >
          {spark.map((n, i) => (
            <span
              key={i}
              className="flex-1 rounded-sm bg-forest-green/70"
              style={{ height: `${Math.max(12, (n / max) * 100)}%` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
