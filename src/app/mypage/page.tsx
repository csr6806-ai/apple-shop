"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Heart, Package, Search, ShoppingBag } from "lucide-react";
import TrackingStepper from "@/components/order/TrackingStepper";
import { formatPrice } from "@/data/products";
import { paymentLabels } from "@/data/payments";
import { useAuth } from "@/contexts/AuthContext";
import { formatPhoneInput } from "@/lib/checkout-validation";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { useCartStore } from "@/store/cartStore";
import { useToastStore } from "@/store/toastStore";
import type { OrderRow, OrderStatus } from "@/types";

type Tab = "orders" | "profile" | "password" | "addresses";
const ORDER_STATUSES: Array<OrderStatus | "all"> = [
  "all",
  "입금대기",
  "결제완료",
  "배송중",
  "배송완료",
];

export default function MyPage() {
  const router = useRouter();
  const {
    loading,
    isLoggedIn,
    profile,
    signOut,
    updateProfile,
    changePassword,
  } = useAuth();
  const reorderFromItems = useCartStore((s) => s.reorderFromItems);
  const setAddressDraft = useCartStore((s) => s.setAddressDraft);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);

  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderQuery, setOrderQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [hiddenAddressKeys, setHiddenAddressKeys] = useState<string[]>([]);

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    email: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    nextPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace("/login?redirect=/mypage");
    }
  }, [loading, isLoggedIn, router]);

  useEffect(() => {
    if (!profile) return;
    setProfileForm({
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
    });
  }, [profile]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("apple-shop-hidden-addresses-v1");
      if (!raw) return;
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) setHiddenAddressKeys(parsed);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!profile) return;

    async function loadOrders() {
      setOrdersLoading(true);
      setOrdersError("");

      if (!isSupabaseConfigured()) {
        setOrders([]);
        setOrdersError("주문 조회를 위해 Supabase 연결이 필요합니다.");
        setOrdersLoading(false);
        return;
      }

      const { data, error: fetchError } = await getSupabase()
        .from("orders")
        .select("*")
        .eq("user_id", profile!.id)
        .order("created_at", { ascending: false });

      if (fetchError) {
        console.error(fetchError);
        setOrders([]);
        setOrdersError(
          fetchError.message ||
            "주문 내역을 불러오지 못했습니다. DB 권한을 확인해 주세요.",
        );
      } else {
        setOrders((data ?? []) as OrderRow[]);
      }
      setOrdersLoading(false);
    }

    void loadOrders();
  }, [profile]);

  if (loading || !isLoggedIn || !profile) {
    return (
      <div className="bg-cream px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-8 w-40 max-w-full skeleton rounded" />
          <div className="h-4 w-64 max-w-full skeleton rounded" />
          <div className="mt-6 border border-border bg-white p-5">
            <div className="h-5 w-32 skeleton rounded" />
            <div className="mt-4 space-y-3">
              <div className="h-16 skeleton rounded-lg" />
              <div className="h-16 skeleton rounded-lg" />
              <div className="h-16 skeleton rounded-lg" />
            </div>
          </div>
          <p className="pt-2 text-center text-xs text-muted">
            마이페이지를 불러오는 중...
          </p>
        </div>
      </div>
    );
  }

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const result = await updateProfile(profileForm);
    if (!result.ok) {
      setError(result.message || "정보 수정에 실패했습니다.");
      return;
    }
    setMessage("회원 정보가 저장되었습니다.");
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (passwordForm.nextPassword !== passwordForm.confirmPassword) {
      setError("새 비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    const result = await changePassword(
      passwordForm.currentPassword,
      passwordForm.nextPassword,
    );
    if (!result.ok) {
      setError(result.message || "비밀번호 변경에 실패했습니다.");
      return;
    }
    setPasswordForm({
      currentPassword: "",
      nextPassword: "",
      confirmPassword: "",
    });
    setMessage("비밀번호가 변경되었습니다.");
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/");
  };

  const isSocial =
    profile.provider === "kakao" || profile.provider === "naver";

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        order.order_number,
        order.recipient_name,
        order.tracking_number ?? "",
        ...order.items.map((i) => i.name),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, orderQuery, statusFilter]);

  const stats = useMemo(() => {
    const totalSpent = orders.reduce((sum, o) => sum + o.total_amount, 0);
    const shipping = orders.filter(
      (o) => o.status === "배송중" || o.status === "결제완료",
    ).length;
    const done = orders.filter((o) => o.status === "배송완료").length;
    return { totalSpent, shipping, done, count: orders.length };
  }, [orders]);

  const savedAddresses = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        recipientName: string;
        recipientPhone: string;
        zipCode: string;
        address: string;
        addressDetail: string;
        count: number;
      }
    >();
    for (const order of orders) {
      const key = `${order.zip_code}|${order.address}|${order.recipient_name}`;
      const prev = map.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        map.set(key, {
          key,
          recipientName: order.recipient_name,
          recipientPhone: order.recipient_phone,
          zipCode: order.zip_code,
          address: order.address,
          addressDetail: order.address_detail || "",
          count: 1,
        });
      }
    }
    return [...map.values()]
      .filter((a) => !hiddenAddressKeys.includes(a.key))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [orders, hiddenAddressKeys]);

  const hideAddress = (key: string) => {
    const next = [...new Set([...hiddenAddressKeys, key])];
    setHiddenAddressKeys(next);
    try {
      localStorage.setItem(
        "apple-shop-hidden-addresses-v1",
        JSON.stringify(next),
      );
    } catch {
      /* ignore */
    }
    setMessage("배송지를 목록에서 숨겼습니다.");
  };

  return (
    <div className="bg-cream px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col gap-3 border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-forest-green">
              MY PAGE
            </p>
            <h1 className="mt-1 text-2xl font-bold text-foreground">
              {profile.name}님
            </h1>
            <p className="mt-1 text-sm text-muted">
              {profile.loginId} · {profile.email || "이메일 없음"}
              {isSocial ? ` · ${profile.provider}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="h-11 rounded-lg border border-border px-4 text-sm font-semibold text-foreground hover:bg-warm-beige"
          >
            로그아웃
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-3">
          <div className="border border-border bg-white p-3 text-center">
            <p className="text-[11px] text-muted">총 주문</p>
            <p className="mt-1 text-lg font-bold text-foreground">
              {stats.count}건
            </p>
          </div>
          <div className="border border-border bg-white p-3 text-center">
            <p className="text-[11px] text-muted">진행중</p>
            <p className="mt-1 text-lg font-bold text-forest-green">
              {stats.shipping}건
            </p>
          </div>
          <div className="border border-border bg-white p-3 text-center">
            <p className="text-[11px] text-muted">누적 구매</p>
            <p className="mt-1 text-sm font-bold text-deep-red sm:text-base">
              {formatPrice(stats.totalSpent)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/wishlist"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold"
          >
            <Heart className="h-3.5 w-3.5" /> 찜 목록
          </Link>
          <Link
            href="/order-track"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold"
          >
            <Package className="h-3.5 w-3.5" /> 주문조회
          </Link>
          <Link
            href="/products"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> 쇼핑하기
          </Link>
          <Link
            href="/support"
            className="inline-flex h-10 items-center rounded-lg border border-border bg-white px-3 text-xs font-semibold"
          >
            고객센터
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["orders", "주문내역"],
              ["addresses", "배송지"],
              ["profile", "정보수정"],
              ["password", "비밀번호"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setMessage("");
                setError("");
              }}
              className={`h-11 rounded-lg text-sm font-semibold ${
                tab === key
                  ? "bg-forest-green text-white"
                  : "border border-border bg-white text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(message || error) && (
          <p
            className={`mt-4 rounded-lg px-3 py-2 text-sm ${
              error
                ? "bg-deep-red/10 text-deep-red"
                : "bg-forest-green/10 text-forest-green"
            }`}
          >
            {error || message}
          </p>
        )}

        {tab === "orders" && (
          <div className="mt-4 border border-border bg-white">
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-bold text-foreground">
                주문 내역
                <span className="ml-2 text-xs font-medium text-muted">
                  {filteredOrders.length}/{orders.length}건
                </span>
              </h2>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label className="relative block flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="주문번호·상품·수령인 검색"
                    className="h-10 w-full rounded-lg border border-border bg-cream pl-9 pr-3 text-sm outline-none focus:border-forest-green"
                  />
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as OrderStatus | "all")
                  }
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s === "all" ? "전체 상태" : s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "전체"],
                    ["배송중", "배송중"],
                    ["배송완료", "완료"],
                    ["입금대기", "입금대기"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setStatusFilter(id)}
                    className={`h-8 rounded-full px-3 text-[11px] font-semibold ${
                      statusFilter === id
                        ? "bg-forest-green text-white"
                        : "border border-border bg-cream text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {ordersError && (
              <p className="px-4 py-3 text-sm text-deep-red">{ordersError}</p>
            )}
            {ordersLoading ? (
              <ul className="space-y-3 px-4 py-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <li key={i} className="rounded-lg border border-border p-4">
                    <div className="h-4 w-36 skeleton rounded" />
                    <div className="mt-3 h-3 w-48 skeleton rounded" />
                    <div className="mt-4 h-14 skeleton rounded-lg" />
                  </li>
                ))}
              </ul>
            ) : orders.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm text-muted">아직 주문 내역이 없습니다.</p>
                <Link
                  href="/products"
                  className="mt-4 inline-flex h-10 items-center rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
                >
                  사과 보러가기
                </Link>
              </div>
            ) : filteredOrders.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                조건에 맞는 주문이 없습니다.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {filteredOrders.some((o) => o.status === "배송완료") && (
                  <li className="border-b border-forest-green/20 bg-forest-green/5 px-4 py-3 text-sm text-foreground">
                    배송 완료된 주문이 있습니다. 맛보신 소감을 남겨 주시면 다른
                    고객에게 큰 도움이 됩니다.{" "}
                    <Link
                      href={`/products/${
                        filteredOrders.find((o) => o.status === "배송완료")
                          ?.items[0]?.productId || ""
                      }`}
                      className="font-semibold text-deep-red underline"
                    >
                      후기 쓰러 가기
                    </Link>
                  </li>
                )}
                {filteredOrders.map((order) => (
                  <li key={order.id} className="px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {order.order_number}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {new Date(order.created_at).toLocaleString("ko-KR")} ·{" "}
                          {paymentLabels[order.payment_method] ??
                            order.payment_method}
                        </p>
                        <p className="mt-2 text-xs text-muted">
                          {order.items
                            .map((item) => `${item.name} × ${item.quantity}`)
                            .join(", ")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-deep-red">
                          {formatPrice(order.total_amount)}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-forest-green">
                          {order.status}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <TrackingStepper
                        status={order.status}
                        trackingNumber={order.tracking_number}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const result = reorderFromItems(order.items);
                          if (result.added > 0) {
                            showToast(
                              `${result.added}개 상품을 담았습니다${
                                result.skipped
                                  ? ` · 판매종료 ${result.skipped}개 제외`
                                  : ""
                              }`,
                              {
                                label: "장바구니",
                                onClick: () => openCart(),
                              },
                            );
                          } else {
                            showToast("담을 수 있는 상품이 없습니다");
                          }
                        }}
                        className="h-10 rounded-lg bg-deep-red px-3 text-xs font-semibold text-white"
                      >
                        다시 담기
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          reorderFromItems(order.items);
                          useCartStore.getState().closeCart();
                          setAddressDraft({
                            ordererName: order.orderer_name,
                            ordererPhone: order.orderer_phone,
                            recipientName: order.recipient_name,
                            recipientPhone: order.recipient_phone,
                            zipCode: order.zip_code,
                            address: order.address,
                            addressDetail: order.address_detail || "",
                            deliveryRequest: order.delivery_memo || undefined,
                          });
                          router.push("/checkout");
                        }}
                        className="h-10 rounded-lg border border-border px-3 text-xs font-semibold"
                      >
                        배송지 포함 재주문
                      </button>
                      {order.status === "배송완료" && (
                        <Link
                          href={`/products/${order.items[0]?.productId || ""}`}
                          className="inline-flex h-10 items-center rounded-lg border border-forest-green px-3 text-xs font-semibold text-forest-green"
                        >
                          후기 쓰기
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "addresses" && (
          <div className="mt-4 border border-border bg-white">
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-bold text-foreground">자주 쓰는 배송지</h2>
              <p className="mt-1 text-xs text-muted">
                최근 주문에서 자동으로 모은 주소입니다. 재주문 시 바로 쓸 수
                있어요.
              </p>
            </div>
            {savedAddresses.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                아직 저장된 배송지가 없습니다. 주문 후 여기에 표시됩니다.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {savedAddresses.map((addr) => (
                  <li
                    key={addr.key}
                    className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {addr.recipientName}
                        <span className="ml-2 text-xs font-medium text-muted">
                          {addr.count}회 사용
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {addr.recipientPhone}
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        [{addr.zipCode}] {addr.address} {addr.addressDetail}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAddressDraft({
                            ordererName: profile.name,
                            ordererPhone: profile.phone,
                            recipientName: addr.recipientName,
                            recipientPhone: addr.recipientPhone,
                            zipCode: addr.zipCode,
                            address: addr.address,
                            addressDetail: addr.addressDetail,
                          });
                          setMessage(
                            "배송지 초안을 저장했습니다. 주문서로 이동하세요.",
                          );
                          router.push("/checkout");
                        }}
                        className="h-10 rounded-lg bg-forest-green px-3 text-xs font-semibold text-white"
                      >
                        이 주소로 주문
                      </button>
                      <button
                        type="button"
                        onClick={() => hideAddress(addr.key)}
                        className="h-10 rounded-lg border border-border px-3 text-xs font-semibold text-muted"
                      >
                        숨기기
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleProfileSubmit}
            className="mt-4 space-y-4 border border-border bg-white p-5"
          >
            <h2 className="font-bold text-foreground">회원 정보 수정</h2>
            <label className="block text-sm font-medium">
              이름
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                required
                className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
              />
            </label>
            <label className="block text-sm font-medium">
              이메일
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, email: e.target.value }))
                }
                className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
              />
            </label>
            <label className="block text-sm font-medium">
              연락처
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({
                    ...p,
                    phone: formatPhoneInput(e.target.value),
                  }))
                }
                className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
              />
            </label>
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-lg bg-forest-green text-sm font-semibold text-white"
            >
              저장하기
            </button>
          </form>
        )}

        {tab === "password" && (
          <form
            onSubmit={handlePasswordSubmit}
            className="mt-4 space-y-4 border border-border bg-white p-5"
          >
            <h2 className="font-bold text-foreground">비밀번호 변경</h2>
            {isSocial ? (
              <p className="text-sm text-muted">
                소셜 로그인 계정은 해당 서비스에서 비밀번호를 관리합니다.
              </p>
            ) : (
              <>
                <label className="block text-sm font-medium">
                  현재 비밀번호
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        currentPassword: e.target.value,
                      }))
                    }
                    required
                    className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
                  />
                </label>
                <label className="block text-sm font-medium">
                  새 비밀번호
                  <input
                    type="password"
                    value={passwordForm.nextPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        nextPassword: e.target.value,
                      }))
                    }
                    required
                    minLength={6}
                    className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
                  />
                </label>
                <label className="block text-sm font-medium">
                  새 비밀번호 확인
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        confirmPassword: e.target.value,
                      }))
                    }
                    required
                    minLength={6}
                    className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
                  />
                </label>
                <button
                  type="submit"
                  className="flex h-12 w-full items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white"
                >
                  비밀번호 변경
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
