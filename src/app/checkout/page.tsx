"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  SHIPPING_FEE,
} from "@/data/products";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { useCartStore } from "@/store/cartStore";
import type { CheckoutFormData, OrderCompleteInfo, PaymentMethod } from "@/types";

const deliveryOptions = [
  "문 앞에 놓아주세요",
  "경비실에 맡겨주세요",
  "배송 전 연락 부탁드립니다",
  "부재 시 연락 주세요",
  "직접 입력",
];

const paymentOptions: { id: PaymentMethod; label: string; desc: string }[] = [
  {
    id: "bank",
    label: "무통장입금",
    desc: "입금 확인 후 발송됩니다",
  },
  {
    id: "card",
    label: "신용카드",
    desc: "국내 주요 카드사 결제",
  },
  {
    id: "kakaopay",
    label: "카카오페이",
    desc: "간편하고 빠른 결제",
  },
];

const initialForm: CheckoutFormData = {
  ordererName: "",
  ordererPhone: "",
  recipientName: "",
  recipientPhone: "",
  zipCode: "",
  address: "",
  addressDetail: "",
  deliveryRequest: deliveryOptions[0],
  paymentMethod: "bank",
};

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const [hydrated, setHydrated] = useState(false);
  const [form, setForm] = useState<CheckoutFormData>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [customRequest, setCustomRequest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    setHydrated(true);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items],
  );
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof CheckoutFormData, string>> = {};
    if (!form.ordererName.trim()) next.ordererName = "주문자 이름을 입력해 주세요.";
    if (!form.ordererPhone.trim()) next.ordererPhone = "주문자 연락처를 입력해 주세요.";
    if (!form.recipientName.trim()) next.recipientName = "받는 분 이름을 입력해 주세요.";
    if (!form.recipientPhone.trim())
      next.recipientPhone = "받는 분 연락처를 입력해 주세요.";
    if (!form.zipCode.trim()) next.zipCode = "우편번호를 입력해 주세요.";
    if (!form.address.trim()) next.address = "주소를 입력해 주세요.";
    if (
      form.deliveryRequest === "직접 입력" &&
      !customRequest.trim()
    ) {
      next.deliveryRequest = "배송 요청사항을 입력해 주세요.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError("");

    const orderNumber = `AI${Date.now().toString().slice(-8)}${Math.floor(
      Math.random() * 90 + 10,
    )}`;
    const deliveryMemo =
      form.deliveryRequest === "직접 입력"
        ? customRequest.trim()
        : form.deliveryRequest;

    const orderItems = items.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.image,
    }));

    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("orders").insert([
        {
          order_number: orderNumber,
          orderer_name: form.ordererName.trim(),
          orderer_phone: form.ordererPhone.trim(),
          recipient_name: form.recipientName.trim(),
          recipient_phone: form.recipientPhone.trim(),
          zip_code: form.zipCode.trim(),
          address: form.address.trim(),
          address_detail: form.addressDetail.trim() || null,
          delivery_memo: deliveryMemo,
          items: orderItems,
          total_amount: total,
          payment_method: form.paymentMethod,
          status: "입금대기",
          tracking_number: null,
        },
      ]);

      if (error) {
        console.error(error);
        setSubmitError(
          "주문 저장에 실패했습니다. Supabase 키·테이블 생성 여부를 확인해 주세요.",
        );
        setSubmitting(false);
        return;
      }
    } else {
      console.warn(
        "Supabase 미설정: .env.local 값을 채우면 주문이 DB에 저장됩니다. 로컬 시뮬레이션으로 진행합니다.",
      );
    }

    const orderInfo: OrderCompleteInfo = {
      orderNumber,
      paymentMethod: form.paymentMethod,
      totalAmount: total,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    };

    sessionStorage.setItem("apple-shop-last-order", JSON.stringify(orderInfo));
    clearCart();
    router.push("/order-complete");
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-muted sm:px-6">
        주문 정보를 불러오는 중...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">장바구니가 비어 있습니다</h1>
        <p className="mt-3 text-sm text-muted">
          주문할 상품을 먼저 담아주세요.
        </p>
        <Link
          href="/#products"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white hover:bg-deep-red-dark"
        >
          상품 보러가기
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream pb-16 pt-8 sm:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          주문서 작성
        </h1>
        <p className="mt-2 text-sm text-muted">
          배송지와 결제 수단을 확인한 뒤 주문을 완료해 주세요.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr]"
          noValidate
        >
          <div className="space-y-6">
            <section className="border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">주문자 정보</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="이름"
                  value={form.ordererName}
                  error={errors.ordererName}
                  onChange={(v) => updateField("ordererName", v)}
                  placeholder="홍길동"
                />
                <Field
                  label="연락처"
                  value={form.ordererPhone}
                  error={errors.ordererPhone}
                  onChange={(v) => updateField("ordererPhone", v)}
                  placeholder="010-1234-5678"
                />
              </div>
            </section>

            <section className="border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">배송지 정보</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  label="받는 분"
                  value={form.recipientName}
                  error={errors.recipientName}
                  onChange={(v) => updateField("recipientName", v)}
                  placeholder="홍길동"
                />
                <Field
                  label="연락처"
                  value={form.recipientPhone}
                  error={errors.recipientPhone}
                  onChange={(v) => updateField("recipientPhone", v)}
                  placeholder="010-1234-5678"
                />
                <Field
                  label="우편번호"
                  value={form.zipCode}
                  error={errors.zipCode}
                  onChange={(v) => updateField("zipCode", v)}
                  placeholder="12345"
                />
                <div className="sm:col-span-2">
                  <Field
                    label="주소"
                    value={form.address}
                    error={errors.address}
                    onChange={(v) => updateField("address", v)}
                    placeholder="도로명 주소"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Field
                    label="상세 주소"
                    value={form.addressDetail}
                    onChange={(v) => updateField("addressDetail", v)}
                    placeholder="동/호수 (선택)"
                    required={false}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-foreground">
                    배송 요청사항
                    <select
                      value={form.deliveryRequest}
                      onChange={(e) =>
                        updateField("deliveryRequest", e.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green"
                    >
                      {deliveryOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                  {form.deliveryRequest === "직접 입력" && (
                    <input
                      type="text"
                      value={customRequest}
                      onChange={(e) => {
                        setCustomRequest(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          deliveryRequest: undefined,
                        }));
                      }}
                      placeholder="요청사항을 입력해 주세요"
                      className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green"
                    />
                  )}
                  {errors.deliveryRequest && (
                    <p className="mt-1.5 text-xs text-deep-red">
                      {errors.deliveryRequest}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">결제 수단</h2>
              <div className="mt-4 grid gap-3">
                {paymentOptions.map((option) => (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
                      form.paymentMethod === option.id
                        ? "border-deep-red bg-deep-red/5"
                        : "border-border hover:border-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={form.paymentMethod === option.id}
                      onChange={() => updateField("paymentMethod", option.id)}
                      className="mt-1 accent-deep-red"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-foreground">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {option.desc}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <aside className="h-fit border border-border bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-foreground">주문 상품</h2>
            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-warm-beige">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatPrice(item.product.price)} × {item.quantity}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">상품 금액</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">배송비</dt>
                <dd>{shippingFee === 0 ? "무료" : formatPrice(shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt className="font-bold">최종 결제 금액</dt>
                <dd className="font-bold text-deep-red">{formatPrice(total)}</dd>
              </div>
            </dl>

            {submitError && (
              <p className="mt-4 rounded-lg bg-deep-red/10 px-3 py-2 text-xs text-deep-red">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "주문 처리 중..." : "결제하기"}
            </button>
            <p className="mt-3 text-center text-xs text-muted">
              * 실제 PG 결제 전 시뮬레이션 단계입니다.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-foreground">
      {label}
      {required && <span className="ml-0.5 text-deep-red">*</span>}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`mt-2 w-full rounded-lg border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green ${
          error ? "border-deep-red" : "border-border"
        }`}
      />
      {error && <p className="mt-1.5 text-xs text-deep-red">{error}</p>}
    </label>
  );
}
