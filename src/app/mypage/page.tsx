"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import TrackingStepper from "@/components/order/TrackingStepper";
import { formatPrice } from "@/data/products";
import { paymentLabels } from "@/data/payments";
import { useAuth } from "@/contexts/AuthContext";
import { formatPhoneInput } from "@/lib/checkout-validation";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { useCartStore } from "@/store/cartStore";
import type { OrderRow } from "@/types";

type Tab = "orders" | "profile" | "password";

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

  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reorderMsg, setReorderMsg] = useState<{
    id: string;
    text: string;
  } | null>(null);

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
      <div className="px-4 py-20 text-center text-sm text-muted">
        마이페이지를 불러오는 중...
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

        <div className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              ["orders", "주문내역"],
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
              <h2 className="font-bold text-foreground">주문 내역</h2>
            </div>
            {ordersError && (
              <p className="px-4 py-3 text-sm text-deep-red">{ordersError}</p>
            )}
            {ordersLoading ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                주문을 불러오는 중...
              </p>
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
            ) : (
              <ul className="divide-y divide-border">
                {orders.map((order) => (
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
                          setReorderMsg({
                            id: order.id,
                            text:
                              result.added > 0
                                ? `${result.added}개 상품을 장바구니에 담았습니다.${
                                    result.skipped
                                      ? ` (판매 종료 ${result.skipped}개 제외)`
                                      : ""
                                  }`
                                : "담을 수 있는 상품이 없습니다.",
                          });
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
                    {reorderMsg?.id === order.id && (
                      <p className="mt-2 text-xs text-forest-green">
                        {reorderMsg.text}
                      </p>
                    )}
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
