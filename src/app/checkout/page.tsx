"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FormEvent,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type RefObject,
} from "react";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import {
  Check,
  CreditCard,
  Gift,
  MapPin,
  Search,
  Smartphone,
  Truck,
  Wallet,
} from "lucide-react";
import DaumPostcodeModal from "@/components/checkout/DaumPostcodeModal";
import AgreementModal from "@/components/legal/AgreementModal";
import { getLegalDoc, type LegalDocId } from "@/data/legal";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  SHIPPING_FEE,
} from "@/data/products";
import {
  CHECKOUT_TEST_DEFAULTS,
  checkoutDefaultForm,
} from "@/data/checkout-defaults";
import {
  BANK_ACCOUNT,
  CARD_INSTALLMENTS,
  CASH_RECEIPT_HINT,
  NPAY_CARD_COMPANIES,
  isSelectablePaymentMethod,
  paymentOrderStatus,
  paymentSubmitLabel,
  resolvePaymentMode,
  withEffectivePaymentModes,
} from "@/data/payments";
import { estimateArrivalLabel } from "@/lib/shipping-eta";
import {
  calcCouponDiscount,
  findCoupon,
  type Coupon,
} from "@/data/coupons";
import {
  formatPhoneInput,
  scrollToFirstError,
  validateCheckout,
  type CheckoutErrors,
} from "@/lib/checkout-validation";
import {
  buildTossRequestPaymentOptions,
  isTossClientConfigured,
  shouldUseTossCheckout,
  type TossCheckoutMethod,
} from "@/lib/toss-pay-client";
import { useAuth } from "@/contexts/AuthContext";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { useCartStore } from "@/store/cartStore";
import type { CheckoutFormData, OrderCompleteInfo, PaymentMethod } from "@/types";

const deliveryOptions = [
  "문 앞에 놓아주세요",
  "경비실에 맡겨주세요",
  "배송 전 연락 부탁드립니다",
  "부재 시 연락 주세요",
  "택배함에 넣어주세요",
  "벨 누르지 말아주세요",
  "직접 입력",
];

const CHECKOUT_DRAFT_KEY = "apple-shop-checkout-draft-v2";
const CHECKOUT_STEPS = [
  { id: "orderer", label: "주문자" },
  { id: "shipping", label: "배송지" },
  { id: "payment", label: "결제" },
  { id: "confirm", label: "확인" },
] as const;

const initialForm: CheckoutFormData = { ...checkoutDefaultForm };

type RecentAddress = {
  key: string;
  recipientName: string;
  recipientPhone: string;
  zipCode: string;
  address: string;
  addressDetail: string;
};

function badgeClass(mode: "real" | "sim" | "deposit") {
  if (mode === "real") return "bg-forest-green text-white";
  if (mode === "sim") return "bg-amber-700 text-white";
  return "bg-deep-red/80 text-white";
}

function paymentIcon(method: PaymentMethod) {
  if (method === "card" || method === "naverpay" || method === "applepay") {
    return CreditCard;
  }
  if (method === "phone") return Smartphone;
  if (method === "samsungpay") return Wallet;
  return Wallet;
}

/** 데모용 Npay 포인트 보유액 (실연동 전 UI 동작용) */
const DEMO_NPAY_POINTS = 5000;

function CheckoutPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, isLoggedIn } = useAuth();
  const allItems = useCartStore((s) => s.items);
  const checkoutProductIds = useCartStore((s) => s.checkoutProductIds);
  const finishCheckout = useCartStore((s) => s.finishCheckout);
  const setAddressDraft = useCartStore((s) => s.setAddressDraft);
  const items = useMemo(() => {
    if (!checkoutProductIds || checkoutProductIds.length === 0) return allItems;
    const allow = new Set(checkoutProductIds);
    return allItems.filter((item) => allow.has(item.product.id));
  }, [allItems, checkoutProductIds]);
  const detailRef = useRef<HTMLInputElement>(null);
  const draftApplied = useRef(false);

  const [hydrated, setHydrated] = useState(false);
  const [form, setForm] = useState<CheckoutFormData>(initialForm);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [customRequest, setCustomRequest] = useState("");
  const [sameAsOrderer, setSameAsOrderer] = useState(
    CHECKOUT_TEST_DEFAULTS.sameAsOrderer,
  );
  const [giftMode, setGiftMode] = useState(false);
  const [giftMessage, setGiftMessage] = useState(
    CHECKOUT_TEST_DEFAULTS.giftMessage,
  );
  const [giftMessageError, setGiftMessageError] = useState("");
  const [addressFromSearch, setAddressFromSearch] = useState(
    CHECKOUT_TEST_DEFAULTS.addressFromSearch,
  );
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [depositorName, setDepositorName] = useState(
    CHECKOUT_TEST_DEFAULTS.depositorName,
  );
  const [cardInstallment, setCardInstallment] = useState(
    CHECKOUT_TEST_DEFAULTS.cardInstallment,
  );
  const [agreePrivacy, setAgreePrivacy] = useState(
    CHECKOUT_TEST_DEFAULTS.agreePrivacy,
  );
  const [agreePurchase, setAgreePurchase] = useState(
    CHECKOUT_TEST_DEFAULTS.agreePurchase,
  );
  const [agreeAll, setAgreeAll] = useState(CHECKOUT_TEST_DEFAULTS.agreeAll);
  const [legalOpen, setLegalOpen] = useState<LegalDocId | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [touched, setTouched] = useState<Partial<Record<string, boolean>>>({});
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [npayPointsInput, setNpayPointsInput] = useState("");
  const [npayPointsUsed, setNpayPointsUsed] = useState(0);
  const [npayPointsMessage, setNpayPointsMessage] = useState("");
  const [recentAddresses, setRecentAddresses] = useState<RecentAddress[]>([]);
  const [draftNotice, setDraftNotice] = useState("");
  const sessionDraftApplied = useRef(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (searchParams.get("gift") === "1") {
      setGiftMode(true);
      setSameAsOrderer(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!hydrated || sessionDraftApplied.current) return;
    sessionDraftApplied.current = true;
    try {
      const raw = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        form?: Partial<CheckoutFormData>;
        customRequest?: string;
        giftMode?: boolean;
        giftMessage?: string;
        couponInput?: string;
        cardInstallment?: string;
        depositorName?: string;
        addressFromSearch?: boolean;
      };
      if (draft.form) {
        const rawMethod = draft.form.paymentMethod;
        const paymentMethod = (
          rawMethod && isSelectablePaymentMethod(rawMethod)
            ? rawMethod
            : CHECKOUT_TEST_DEFAULTS.paymentMethod
        ) as PaymentMethod;
        setForm((prev) => {
          const merged = { ...prev, ...draft.form, paymentMethod };
          const fill = <K extends keyof CheckoutFormData>(key: K) => {
            const value = merged[key];
            if (typeof value === "string" && value.trim()) return value;
            return checkoutDefaultForm[key];
          };
          return {
            ordererName: fill("ordererName"),
            ordererPhone: fill("ordererPhone"),
            recipientName: fill("recipientName"),
            recipientPhone: fill("recipientPhone"),
            zipCode: fill("zipCode"),
            address: fill("address"),
            addressDetail: fill("addressDetail"),
            deliveryRequest: fill("deliveryRequest"),
            paymentMethod,
          };
        });
      }
      if (typeof draft.customRequest === "string") {
        setCustomRequest(draft.customRequest);
      }
      if (typeof draft.giftMode === "boolean") setGiftMode(draft.giftMode);
      if (typeof draft.giftMessage === "string" && draft.giftMessage.trim()) {
        setGiftMessage(draft.giftMessage);
      }
      if (typeof draft.couponInput === "string") {
        setCouponInput(draft.couponInput);
      }
      if (typeof draft.cardInstallment === "string" && draft.cardInstallment) {
        setCardInstallment(draft.cardInstallment);
      }
      if (typeof draft.depositorName === "string" && draft.depositorName.trim()) {
        setDepositorName(draft.depositorName);
      } else {
        setDepositorName(CHECKOUT_TEST_DEFAULTS.depositorName);
      }
      setAddressFromSearch(
        Boolean(draft.addressFromSearch) ||
          CHECKOUT_TEST_DEFAULTS.addressFromSearch,
      );
      setDraftNotice("이전에 작성하던 주문서를 불러왔습니다. (빈 항목은 테스트 기본값 유지)");
    } catch {
      /* ignore */
    }
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated || draftApplied.current) return;
    const draft = useCartStore.getState().addressDraft;
    if (!draft) {
      draftApplied.current = true;
      return;
    }
    draftApplied.current = true;
    setForm((prev) => ({
      ...prev,
      ordererName: draft.ordererName || prev.ordererName,
      ordererPhone: draft.ordererPhone || prev.ordererPhone,
      recipientName: draft.recipientName || prev.recipientName,
      recipientPhone: draft.recipientPhone || prev.recipientPhone,
      zipCode: draft.zipCode || prev.zipCode,
      address: draft.address || prev.address,
      addressDetail: draft.addressDetail || prev.addressDetail,
      deliveryRequest:
        draft.deliveryRequest &&
        deliveryOptions.includes(draft.deliveryRequest)
          ? draft.deliveryRequest
          : draft.deliveryRequest
            ? "직접 입력"
            : prev.deliveryRequest,
    }));
    if (draft.deliveryRequest && !deliveryOptions.includes(draft.deliveryRequest)) {
      setCustomRequest(draft.deliveryRequest);
    }
    if (draft.zipCode && draft.address) setAddressFromSearch(true);
    setSameAsOrderer(false);
    setAddressDraft(null);
  }, [hydrated, setAddressDraft]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      const payload = {
        form,
        customRequest,
        giftMode,
        giftMessage,
        couponInput,
        cardInstallment,
        depositorName,
        addressFromSearch,
      };
      try {
        sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(payload));
      } catch {
        /* ignore quota */
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [
    hydrated,
    form,
    customRequest,
    giftMode,
    giftMessage,
    couponInput,
    cardInstallment,
    depositorName,
    addressFromSearch,
  ]);

  useEffect(() => {
    if (!hydrated || !isLoggedIn || !profile?.id || !isSupabaseConfigured()) {
      setRecentAddresses([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await getSupabase()
        .from("orders")
        .select(
          "recipient_name, recipient_phone, zip_code, address, address_detail, created_at",
        )
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(8);
      if (cancelled || !data) return;
      const seen = new Set<string>();
      const chips: RecentAddress[] = [];
      for (const row of data) {
        const key = `${row.zip_code}|${row.address}|${row.address_detail || ""}`;
        if (seen.has(key)) continue;
        seen.add(key);
        chips.push({
          key,
          recipientName: row.recipient_name,
          recipientPhone: row.recipient_phone,
          zipCode: row.zip_code,
          address: row.address,
          addressDetail: row.address_detail || "",
        });
        if (chips.length >= 3) break;
      }
      setRecentAddresses(chips);
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, isLoggedIn, profile?.id]);

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      ordererName: prev.ordererName || profile.name || "",
      ordererPhone: prev.ordererPhone || profile.phone || "",
      recipientName:
        giftMode
          ? prev.recipientName
          : prev.recipientName || profile.name || "",
      recipientPhone:
        giftMode
          ? prev.recipientPhone
          : prev.recipientPhone || profile.phone || "",
    }));
    if (profile.name) setDepositorName((v) => v || profile.name);
  }, [profile, giftMode]);

  useEffect(() => {
    if (!sameAsOrderer || giftMode) return;
    setForm((prev) => ({
      ...prev,
      recipientName: prev.ordererName,
      recipientPhone: prev.ordererPhone,
    }));
    setErrors((prev) => ({
      ...prev,
      recipientName: undefined,
      recipientPhone: undefined,
    }));
  }, [sameAsOrderer, giftMode, form.ordererName, form.ordererPhone]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items],
  );
  const baseShippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const couponResult = useMemo(() => {
    if (!appliedCoupon) {
      return { discount: 0, shippingAfter: baseShippingFee };
    }
    return calcCouponDiscount(appliedCoupon, subtotal, baseShippingFee);
  }, [appliedCoupon, subtotal, baseShippingFee]);
  const shippingFee = couponResult.shippingAfter;
  const couponDiscount = couponResult.discount;
  const afterCoupon = Math.max(0, subtotal - couponDiscount + shippingFee);
  const pointsDiscount = Math.min(npayPointsUsed, afterCoupon);
  const discountAmount = couponDiscount + pointsDiscount;
  const total = Math.max(0, afterCoupon - pointsDiscount);
  const freeShipRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShipProgress = Math.min(
    100,
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100,
  );
  const arrivalLabel = useMemo(() => estimateArrivalLabel(), []);
  const itemCountLabel = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const checkoutStepIndex = useMemo(() => {
    if (!agreePrivacy || !agreePurchase) return 2;
    if (!form.paymentMethod) return 2;
    if (!form.zipCode || !form.address) return 1;
    if (!form.ordererName || !form.ordererPhone) return 0;
    return 3;
  }, [
    agreePrivacy,
    agreePurchase,
    form.paymentMethod,
    form.zipCode,
    form.address,
    form.ordererName,
    form.ordererPhone,
  ]);

  const applyRecentAddress = (addr: RecentAddress) => {
    setSameAsOrderer(false);
    setForm((prev) => ({
      ...prev,
      recipientName: addr.recipientName || prev.recipientName,
      recipientPhone: addr.recipientPhone || prev.recipientPhone,
      zipCode: addr.zipCode,
      address: addr.address,
      addressDetail: addr.addressDetail,
    }));
    setAddressFromSearch(true);
    setErrors((prev) => ({
      ...prev,
      recipientName: undefined,
      recipientPhone: undefined,
      zipCode: undefined,
      address: undefined,
      addressDetail: undefined,
    }));
    setTimeout(() => detailRef.current?.focus(), 80);
  };

  const clearCheckoutDraft = () => {
    try {
      sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } catch {
      /* ignore */
    }
  };

  const applyCoupon = () => {
    const found = findCoupon(couponInput);
    if (!found) {
      setAppliedCoupon(null);
      setCouponMessage("유효하지 않은 쿠폰 코드입니다.");
      return;
    }
    const result = calcCouponDiscount(found, subtotal, baseShippingFee);
    if (result.message) {
      setAppliedCoupon(null);
      setCouponMessage(result.message);
      return;
    }
    setAppliedCoupon(found);
    setCouponMessage(`${found.label}이(가) 적용되었습니다.`);
  };

  const applyNpayPoints = (raw?: string) => {
    const payable = Math.max(0, subtotal - couponDiscount + shippingFee);
    const parsed = Number(
      String(raw ?? npayPointsInput).replace(/[^\d]/g, "") || "0",
    );
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setNpayPointsUsed(0);
      setNpayPointsInput("");
      setNpayPointsMessage("사용할 포인트를 입력해 주세요.");
      return;
    }
    const capped = Math.min(parsed, DEMO_NPAY_POINTS, payable);
    setNpayPointsUsed(capped);
    setNpayPointsInput(String(capped));
    setNpayPointsMessage(
      capped < parsed
        ? `보유·결제금액 한도에 맞춰 ${capped.toLocaleString("ko-KR")}P 적용`
        : `${capped.toLocaleString("ko-KR")}P 사용`,
    );
  };

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const markTouched = (key: string) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const runValidation = () =>
    validateCheckout({
      form,
      customRequest,
      depositorName,
      cardInstallment,
      agreePrivacy,
      agreePurchase,
      addressFromSearch,
      totalAmount: total,
    });

  const handleSearchAddress = () => {
    setAddressModalOpen(true);
  };

  const handleAddressComplete = useCallback(
    ({ zipCode, address }: { zipCode: string; address: string }) => {
      setForm((prev) => ({
        ...prev,
        zipCode,
        address,
      }));
      setAddressFromSearch(true);
      setErrors((prev) => ({
        ...prev,
        zipCode: undefined,
        address: undefined,
      }));
      setTimeout(() => detailRef.current?.focus(), 100);
    },
    [],
  );

  const handleCloseAddressModal = useCallback(() => {
    setAddressModalOpen(false);
  }, []);

  const handleAgreeAll = (checked: boolean) => {
    setAgreeAll(checked);
    setAgreePrivacy(checked);
    setAgreePurchase(checked);
    if (checked) {
      setErrors((prev) => ({
        ...prev,
        agreePrivacy: undefined,
        agreePurchase: undefined,
      }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    const nextErrors = runValidation();
    setErrors(nextErrors);
    setTouched({
      ordererName: true,
      ordererPhone: true,
      recipientName: true,
      recipientPhone: true,
      zipCode: true,
      address: true,
      addressDetail: true,
      customRequest: true,
      paymentMethod: true,
      depositorName: true,
      cardInstallment: true,
      agreePrivacy: true,
      agreePurchase: true,
    });

    const trimmedGift = giftMessage.trim();
    if (giftMode && !trimmedGift) {
      setGiftMessageError("선물 카드에 남길 메시지를 입력해 주세요.");
    } else {
      setGiftMessageError("");
    }

    if (Object.keys(nextErrors).length > 0 || (giftMode && !trimmedGift)) {
      setTimeout(() => scrollToFirstError(nextErrors), 50);
      return;
    }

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

    const paymentExtra =
      form.paymentMethod === "bank"
        ? `입금자:${depositorName.trim()}`
        : form.paymentMethod === "card"
          ? `할부:${cardInstallment === "0" ? "일시불" : `${cardInstallment}개월`}`
          : null;

    const couponExtra = appliedCoupon
      ? `쿠폰:${appliedCoupon.code}(-${couponDiscount.toLocaleString("ko-KR")}원)`
      : null;

    const pointsExtra =
      pointsDiscount > 0
        ? `Npay포인트:-${pointsDiscount.toLocaleString("ko-KR")}P`
        : null;

    const giftExtra = giftMode
      ? `선물주문 / 카드문구:${trimmedGift.slice(0, 80)}`
      : null;

    if (!isSupabaseConfigured()) {
      setSubmitError(
        "주문은 DB에만 저장됩니다. .env.local에 Supabase URL/키를 설정해 주세요.",
      );
      setSubmitting(false);
      return;
    }

    const memoJoined = [
      giftExtra,
      deliveryMemo,
      paymentExtra,
      couponExtra,
      pointsExtra,
    ]
      .filter(Boolean)
      .join(" / ");
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const itemName =
      items.length === 1
        ? items[0].product.name
        : `${items[0].product.name} 외 ${items.length - 1}건`;

    const orderInfoBase: OrderCompleteInfo = {
      orderNumber,
      paymentMethod: form.paymentMethod,
      totalAmount: total,
      itemCount,
      depositorName:
        form.paymentMethod === "bank" ? depositorName.trim() : undefined,
      cardInstallment:
        form.paymentMethod === "card" ? cardInstallment : undefined,
      couponCode: appliedCoupon?.code,
      discountAmount: discountAmount || undefined,
      isGift: giftMode || undefined,
      giftMessage: giftMode ? trimmedGift : undefined,
      recipientName: form.recipientName.trim(),
    };

    // 포인트로 전액 결제된 경우 PG 없이 주문 완료
    if (total < 1) {
      const { error } = await getSupabase().from("orders").insert([
        {
          order_number: orderNumber,
          user_id: profile?.id || null,
          orderer_name: form.ordererName.trim(),
          orderer_phone: form.ordererPhone.trim(),
          recipient_name: form.recipientName.trim(),
          recipient_phone: form.recipientPhone.trim(),
          zip_code: form.zipCode.trim(),
          address: form.address.trim(),
          address_detail: form.addressDetail.trim() || null,
          delivery_memo: memoJoined || null,
          items: orderItems,
          total_amount: 0,
          payment_method: form.paymentMethod,
          status: "결제완료",
          tracking_number: null,
        },
      ]);
      if (error) {
        console.error(error);
        setSubmitError(
          error.message ||
            "주문 저장에 실패했습니다. Supabase 테이블·권한(grants.sql)을 확인해 주세요.",
        );
        setSubmitting(false);
        return;
      }
      sessionStorage.setItem(
        "apple-shop-last-order",
        JSON.stringify({ ...orderInfoBase, totalAmount: 0 }),
      );
      clearCheckoutDraft();
      finishCheckout();
      router.push("/order-complete");
      return;
    }

    // 카카오페이: 실제 ready → 카카오 결제창 → approve (레거시)
    if (form.paymentMethod === "kakaopay") {
      try {
        const res = await fetch("/api/payments/kakao/ready", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber,
            userId: profile?.id || null,
            ordererName: form.ordererName.trim(),
            ordererPhone: form.ordererPhone.trim(),
            recipientName: form.recipientName.trim(),
            recipientPhone: form.recipientPhone.trim(),
            zipCode: form.zipCode.trim(),
            address: form.address.trim(),
            addressDetail: form.addressDetail.trim() || null,
            deliveryMemo: memoJoined || null,
            items: orderItems,
            totalAmount: total,
            itemName,
            quantity: itemCount,
            isGift: giftMode || undefined,
            giftMessage: giftMode ? trimmedGift : undefined,
            couponCode: appliedCoupon?.code,
            discountAmount: discountAmount || undefined,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          redirectUrl?: string;
        };
        if (!res.ok || !data.ok || !data.redirectUrl) {
          setSubmitError(
            data.message ||
              "카카오페이 결제 준비에 실패했습니다. Secret Key·CID를 확인해 주세요.",
          );
          setSubmitting(false);
          return;
        }
        clearCheckoutDraft();
        window.location.href = data.redirectUrl;
        return;
      } catch {
        setSubmitError("카카오페이 결제 요청 중 오류가 발생했습니다.");
        setSubmitting(false);
        return;
      }
    }

    // 토스 키가 있을 때만 PG 결제창 (카드·계좌·Npay·삼성·애플·휴대폰)
    if (shouldUseTossCheckout(form.paymentMethod)) {
      try {
        const res = await fetch("/api/payments/toss/prepare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber,
            userId: profile?.id || null,
            ordererName: form.ordererName.trim(),
            ordererPhone: form.ordererPhone.trim(),
            recipientName: form.recipientName.trim(),
            recipientPhone: form.recipientPhone.trim(),
            zipCode: form.zipCode.trim(),
            address: form.address.trim(),
            addressDetail: form.addressDetail.trim() || null,
            deliveryMemo: memoJoined || null,
            items: orderItems,
            totalAmount: total,
            itemName,
            paymentMethod: form.paymentMethod,
            customerEmail: profile?.email || undefined,
            isGift: giftMode || undefined,
            giftMessage: giftMode ? trimmedGift : undefined,
            couponCode: appliedCoupon?.code,
            discountAmount: discountAmount || undefined,
            cardInstallment:
              form.paymentMethod === "card" ? cardInstallment : undefined,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          code?: string;
          fallback?: string;
          message?: string;
          clientKey?: string;
          customerKey?: string;
          orderId?: string;
          orderName?: string;
          amount?: number;
          paymentMethod?: string;
          cardInstallment?: string;
          customerName?: string;
          customerEmail?: string;
          customerMobilePhone?: string;
          successUrl?: string;
          failUrl?: string;
        };

        // 서버에 시크릿 키만 빠진 경우 → 시뮬레이션으로 전환
        if (
          !res.ok &&
          (data.code === "TOSS_NOT_CONFIGURED" || data.fallback === "simulation")
        ) {
          // fall through to local order insert below
        } else if (
          !res.ok ||
          !data.ok ||
          !data.clientKey ||
          !data.customerKey ||
          !data.orderId ||
          !data.successUrl ||
          !data.failUrl
        ) {
          setSubmitError(
            data.message ||
              "토스 결제 준비에 실패했습니다. 키·상점 설정을 확인해 주세요.",
          );
          setSubmitting(false);
          return;
        } else {
          sessionStorage.setItem(
            "apple-shop-last-order",
            JSON.stringify(orderInfoBase),
          );
          clearCheckoutDraft();

          const tossPayments = await loadTossPayments(data.clientKey);
          const payment = tossPayments.payment({
            customerKey: data.customerKey,
          });
          const request = buildTossRequestPaymentOptions({
            method: form.paymentMethod as TossCheckoutMethod,
            amount: data.amount || total,
            orderId: data.orderId,
            orderName: data.orderName || itemName,
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            customerMobilePhone: data.customerMobilePhone,
            cardInstallment: data.cardInstallment,
            successUrl: data.successUrl,
            failUrl: data.failUrl,
          });
          await payment.requestPayment(request as never);
          return;
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "토스 결제창을 열지 못했습니다.";
        if (!/취소|cancel|USER_CANCEL/i.test(msg)) {
          setSubmitError(msg);
        }
        setSubmitting(false);
        return;
      }
    }

    // 무통장(입금대기) · Npay 머니 · 토스 키 없을 때 PG 수단 시뮬레이션
    const effectiveMode = resolvePaymentMode(form.paymentMethod, false);
    const orderStatus = paymentOrderStatus(form.paymentMethod, effectiveMode);
    const simMemo =
      effectiveMode === "sim"
        ? `시뮬레이션결제:${paymentSubmitLabel(form.paymentMethod, { mode: "real" })}`
        : null;
    const finalMemo = [memoJoined, simMemo].filter(Boolean).join(" / ");

    const { error } = await getSupabase().from("orders").insert([
      {
        order_number: orderNumber,
        user_id: profile?.id || null,
        orderer_name: form.ordererName.trim(),
        orderer_phone: form.ordererPhone.trim(),
        recipient_name: form.recipientName.trim(),
        recipient_phone: form.recipientPhone.trim(),
        zip_code: form.zipCode.trim(),
        address: form.address.trim(),
        address_detail: form.addressDetail.trim() || null,
        delivery_memo: finalMemo || null,
        items: orderItems,
        total_amount: total,
        payment_method: form.paymentMethod,
        status: orderStatus,
        tracking_number: null,
      },
    ]);

    if (error) {
      console.error(error);
      setSubmitError(
        error.message ||
          "주문 저장에 실패했습니다. Supabase 테이블·권한(grants.sql)을 확인해 주세요.",
      );
      setSubmitting(false);
      return;
    }

    sessionStorage.setItem(
      "apple-shop-last-order",
      JSON.stringify(orderInfoBase),
    );
    clearCheckoutDraft();
    finishCheckout();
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
        <p className="mt-3 text-sm text-muted">주문할 상품을 먼저 담아주세요.</p>
        <Link
          href="/products"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white hover:bg-deep-red-dark"
        >
          상품 보러가기
        </Link>
      </div>
    );
  }

  const tossReady = isTossClientConfigured();
  const visiblePayments = withEffectivePaymentModes(tossReady);
  const selectedPayMode = resolvePaymentMode(form.paymentMethod, tossReady);
  const simplePay = visiblePayments.filter((o) => o.group === "간편결제");
  const normalPay = visiblePayments.filter((o) => o.group === "일반결제");

  return (
    <div className="bg-cream pb-28 pt-6 sm:pb-16 sm:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {giftMode ? "선물 주문서" : "주문서 작성"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {giftMode
            ? "받는 분 주소와 메시지 카드를 작성한 뒤 결제를 완료해 주세요."
            : "배송지와 결제 수단을 확인한 뒤 주문을 완료해 주세요."}
          {checkoutProductIds &&
          checkoutProductIds.length > 0 &&
          checkoutProductIds.length < allItems.length
            ? ` (선택 ${items.length}개 상품 · 나머지는 장바구니에 유지)`
            : ""}
        </p>
        <div className="mt-4 rounded-xl border border-forest-green/30 bg-forest-green/5 px-4 py-3 text-xs leading-relaxed text-foreground sm:text-sm">
          결제 테스트용 기본값이 적용되어 있습니다. 주문자·배송지·약관 동의가 미리
          채워져 있으니 결제 수단만 확인하고 바로 결제할 수 있습니다. (
          {CHECKOUT_TEST_DEFAULTS.ordererName} ·{" "}
          {CHECKOUT_TEST_DEFAULTS.ordererPhone} ·{" "}
          {CHECKOUT_TEST_DEFAULTS.addressDetail})
        </div>
        {!tossReady && (
          <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 sm:text-sm">
            토스페이먼츠 키가 없어 PG 수단(카드·계좌·삼성페이·애플페이·휴대폰·카드
            간편결제)은 <strong>시뮬레이션 주문</strong>으로 완료됩니다. 무통장은
            입금대기로 접수됩니다. 실결제창을 쓰려면{" "}
            <code className="rounded bg-white/80 px-1">.env.local</code>에{" "}
            <code className="rounded bg-white/80 px-1">
              NEXT_PUBLIC_TOSS_CLIENT_KEY
            </code>
            ·
            <code className="rounded bg-white/80 px-1">TOSS_SECRET_KEY</code>를
            넣고 개발 서버를 재시작하세요. (
            <a
              href="https://developers.tosspayments.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline"
            >
              developers.tosspayments.com
            </a>
            )
          </div>
        )}

        <div className="mt-5">
          <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-deep-red transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  ((checkoutStepIndex + 1) / CHECKOUT_STEPS.length) * 100,
                )}%`,
              }}
              aria-hidden
            />
          </div>
          <p className="mb-2 text-[11px] text-muted" aria-live="polite">
            진행 {checkoutStepIndex + 1}/{CHECKOUT_STEPS.length} ·{" "}
            {CHECKOUT_STEPS[Math.min(checkoutStepIndex, CHECKOUT_STEPS.length - 1)]
              ?.label ?? "작성"}
          </p>
        <ol className="grid grid-cols-4 gap-2">
          {CHECKOUT_STEPS.map((step, index) => {
            const done = index < checkoutStepIndex;
            const current = index === checkoutStepIndex;
            const scrollTarget =
              step.id === "orderer"
                ? "ordererName"
                : step.id === "shipping"
                  ? "zipCode"
                  : step.id === "payment"
                    ? "paymentMethod"
                    : "agreePrivacy";
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.querySelector(
                      `[data-field="${scrollTarget}"]`,
                    );
                    if (el instanceof HTMLElement) {
                      el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                  }}
                  className={`w-full rounded-lg border px-2 py-2 text-center transition-colors sm:px-3 ${
                    current
                      ? "border-deep-red bg-deep-red/5"
                      : done
                        ? "border-forest-green/40 bg-forest-green/5"
                        : "border-border bg-white hover:bg-warm-beige/50"
                  }`}
                >
                  <span
                    className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      current || done
                        ? "bg-deep-red text-white"
                        : "bg-cream text-muted"
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span
                    className={`mt-1 block text-[11px] font-semibold sm:text-xs ${
                      current ? "text-deep-red" : "text-muted"
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        </div>

        {draftNotice && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-forest-green/30 bg-white px-4 py-3 text-sm">
            <p className="text-foreground">{draftNotice}</p>
            <button
              type="button"
              onClick={() => {
                clearCheckoutDraft();
                setDraftNotice("");
              }}
              className="text-xs font-semibold text-muted underline"
            >
              알림 닫기
            </button>
          </div>
        )}

        <div className="mt-4 rounded-xl border border-border bg-white px-4 py-3 text-sm">
          {isLoggedIn ? (
            <p className="text-foreground">
              <span className="font-semibold text-forest-green">회원 주문</span>
              {" · "}
              {profile?.name}님으로 주문합니다. 주문 내역은{" "}
              <Link href="/mypage" className="underline">
                마이페이지
              </Link>
              에서 확인할 수 있습니다.
            </p>
          ) : (
            <p className="text-foreground">
              <span className="font-semibold text-deep-red">비회원 주문</span>
              {" · "}로그인 없이 바로 구매 가능합니다. 주문 조회가 필요하면{" "}
              <Link href="/login?redirect=/checkout" className="underline">
                로그인
              </Link>
              {" / "}
              <Link href="/signup" className="underline">
                회원가입
              </Link>
              을 이용해 주세요.
            </p>
          )}
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-forest-green/30 bg-white px-4 py-3">
          <input
            type="checkbox"
            checked={giftMode}
            onChange={(e) => {
              const on = e.target.checked;
              setGiftMode(on);
              if (on) {
                setSameAsOrderer(false);
                setForm((prev) => ({
                  ...prev,
                  recipientName: "",
                  recipientPhone: "",
                }));
              }
              setGiftMessageError("");
            }}
            className="mt-1 accent-forest-green"
          />
          <span className="text-sm leading-relaxed text-foreground">
            <span className="inline-flex items-center gap-1.5 font-semibold text-forest-green">
              <Gift className="h-4 w-4" />
              선물 주문
            </span>
            <span className="mt-1 block text-muted">
              받는 분을 따로 지정하고, 메시지 카드를 동봉합니다. 가격표·영수증은
              넣지 않습니다.
            </span>
          </span>
        </label>

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[1.4fr_0.9fr]"
          noValidate
        >
          <div className="space-y-6">
            {/* 주문자 */}
            <section className="border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">주문자 정보</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  fieldKey="ordererName"
                  label="이름"
                  value={form.ordererName}
                  error={touched.ordererName ? errors.ordererName : undefined}
                  onChange={(v) => updateField("ordererName", v)}
                  onBlur={() => markTouched("ordererName")}
                  placeholder="홍길동"
                  autoComplete="name"
                />
                <Field
                  fieldKey="ordererPhone"
                  label="연락처"
                  value={form.ordererPhone}
                  error={touched.ordererPhone ? errors.ordererPhone : undefined}
                  onChange={(v) => updateField("ordererPhone", formatPhoneInput(v))}
                  onBlur={() => markTouched("ordererPhone")}
                  placeholder="010-1234-5678"
                  inputMode="numeric"
                  autoComplete="tel"
                  hint="숫자만 입력하면 자동으로 하이픈이 들어갑니다"
                />
              </div>
            </section>

            {/* 배송지 */}
            <section className="border border-border bg-white p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  {giftMode ? "선물 받는 분" : "배송지 정보"}
                </h2>
                {!giftMode && (
                  <label className="inline-flex items-center gap-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={sameAsOrderer}
                      onChange={(e) => setSameAsOrderer(e.target.checked)}
                      className="accent-forest-green"
                    />
                    주문자 정보와 동일
                  </label>
                )}
              </div>
              {giftMode && (
                <p className="mt-2 text-xs text-muted">
                  선물 받는 분의 주소·연락처를 정확히 입력해 주세요. 주문자와
                  다른 주소로 배송됩니다.
                </p>
              )}

              {recentAddresses.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold tracking-wide text-muted">
                    최근 배송지
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {recentAddresses.map((addr) => (
                      <span
                        key={addr.key}
                        className="inline-flex max-w-full items-center gap-1 rounded-full border border-border bg-cream pl-3 pr-1 py-1 text-left text-xs text-foreground"
                      >
                        <button
                          type="button"
                          onClick={() => applyRecentAddress(addr)}
                          className="min-w-0 truncate text-left transition-colors hover:text-forest-green"
                        >
                          <span className="font-semibold">{addr.recipientName}</span>
                          <span className="text-muted">
                            {" · "}
                            {addr.address}
                            {addr.addressDetail ? ` ${addr.addressDetail}` : ""}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label="최근 배송지에서 제거"
                          onClick={() =>
                            setRecentAddresses((prev) =>
                              prev.filter((a) => a.key !== addr.key),
                            )
                          }
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted hover:bg-white hover:text-deep-red"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  fieldKey="recipientName"
                  label="받는 분"
                  value={form.recipientName}
                  error={touched.recipientName ? errors.recipientName : undefined}
                  onChange={(v) => {
                    setSameAsOrderer(false);
                    updateField("recipientName", v);
                  }}
                  onBlur={() => markTouched("recipientName")}
                  placeholder="홍길동"
                  autoComplete="shipping name"
                />
                <Field
                  fieldKey="recipientPhone"
                  label="연락처"
                  value={form.recipientPhone}
                  error={
                    touched.recipientPhone ? errors.recipientPhone : undefined
                  }
                  onChange={(v) => {
                    setSameAsOrderer(false);
                    updateField("recipientPhone", formatPhoneInput(v));
                  }}
                  onBlur={() => markTouched("recipientPhone")}
                  placeholder="010-1234-5678"
                  inputMode="numeric"
                  autoComplete="shipping tel"
                />

                <div className="sm:col-span-2" data-field="zipCode">
                  <p className="text-sm font-medium text-foreground">
                    주소 <span className="text-deep-red">*</span>
                  </p>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={form.zipCode}
                      readOnly
                      placeholder="우편번호"
                      className={`w-28 rounded-lg border bg-cream px-3 py-2.5 text-sm outline-none ${
                        touched.zipCode && errors.zipCode
                          ? "border-deep-red"
                          : "border-border"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleSearchAddress}
                      className="inline-flex h-[42px] items-center gap-1.5 rounded-lg bg-forest-green px-4 text-sm font-semibold text-white transition-colors hover:bg-forest-green-light"
                    >
                      <Search className="h-4 w-4" />
                      주소 검색
                    </button>
                  </div>
                  {(touched.zipCode || touched.address) &&
                    (errors.zipCode || errors.address) && (
                      <p className="mt-1.5 text-xs text-deep-red">
                        {errors.zipCode || errors.address}
                      </p>
                    )}
                </div>

                <div className="sm:col-span-2" data-field="address">
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      value={form.address}
                      readOnly
                      placeholder="주소 검색을 눌러 도로명 주소를 선택하세요"
                      onClick={handleSearchAddress}
                      className={`w-full cursor-pointer rounded-lg border bg-cream py-2.5 pl-9 pr-3 text-sm outline-none ${
                        touched.address && errors.address
                          ? "border-deep-red"
                          : "border-border"
                      }`}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <Field
                    fieldKey="addressDetail"
                    label="상세 주소"
                    value={form.addressDetail}
                    error={
                      touched.addressDetail ? errors.addressDetail : undefined
                    }
                    onChange={(v) => updateField("addressDetail", v)}
                    onBlur={() => markTouched("addressDetail")}
                    placeholder="동/호수, 건물명 등"
                    inputRef={detailRef}
                    hint="예: 101동 1203호"
                    autoComplete="address-line2"
                  />
                </div>

                <div className="sm:col-span-2" data-field="customRequest">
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
                    <>
                      <textarea
                        value={customRequest}
                        onChange={(e) => {
                          setCustomRequest(e.target.value.slice(0, 100));
                          setErrors((prev) => ({
                            ...prev,
                            customRequest: undefined,
                          }));
                        }}
                        onBlur={() => markTouched("customRequest")}
                        rows={3}
                        placeholder="요청사항을 입력해 주세요 (최대 100자)"
                        className={`mt-2 w-full resize-none rounded-lg border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green ${
                          touched.customRequest && errors.customRequest
                            ? "border-deep-red"
                            : "border-border"
                        }`}
                      />
                      <p className="mt-1 text-right text-xs text-muted">
                        {customRequest.length}/100
                      </p>
                    </>
                  )}
                  {touched.customRequest && errors.customRequest && (
                    <p className="mt-1.5 text-xs text-deep-red">
                      {errors.customRequest}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {giftMode && (
              <section className="border border-forest-green/40 bg-white p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <Gift className="h-5 w-5 text-forest-green" />
                  메시지 카드
                </h2>
                <p className="mt-2 text-xs text-muted">
                  박스에 동봉할 짧은 인사말을 남겨 주세요. (최대 80자)
                </p>
                <textarea
                  value={giftMessage}
                  onChange={(e) => {
                    setGiftMessage(e.target.value.slice(0, 80));
                    setGiftMessageError("");
                  }}
                  rows={3}
                  placeholder="예: 늘 건강하세요. 청송에서 정성껏 보냅니다."
                  className={`mt-3 w-full resize-none rounded-lg border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green ${
                    giftMessageError ? "border-deep-red" : "border-border"
                  }`}
                />
                <div className="mt-1 flex items-center justify-between gap-3">
                  {giftMessageError ? (
                    <p className="text-xs text-deep-red">{giftMessageError}</p>
                  ) : (
                    <span />
                  )}
                  <p className="text-xs text-muted">{giftMessage.length}/80</p>
                </div>
                <div className="mt-4 rounded-xl border border-dashed border-forest-green/50 bg-cream/80 p-4">
                  <p className="text-[11px] font-semibold tracking-wide text-forest-green">
                    카드 미리보기
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground">
                    {giftMessage.trim()
                      ? `“${giftMessage.trim()}”`
                      : "메시지를 입력하면 여기에 미리 보입니다."}
                  </p>
                  <p className="mt-2 text-[11px] text-muted">
                    가격표·영수증은 동봉하지 않습니다.
                  </p>
                </div>
              </section>
            )}

            {/* 결제 수단 — 네이버쇼핑 Npay 주문서 구성 */}
            <section
              className="border border-border bg-white p-5 sm:p-6"
              data-field="paymentMethod"
            >
              <h2 className="text-lg font-bold text-foreground">결제 수단</h2>
              <p className="mt-1 text-xs text-muted">
                네이버쇼핑 Npay 주문서와 동일: 간편결제 · 일반결제. 카카오페이·토스페이는
                미연동입니다.
              </p>

              {/* Npay 포인트 (결제수단이 아닌 금액 차감) */}
              <div className="mt-5 rounded-xl border border-border bg-warm-beige/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">Npay 포인트</p>
                  <p className="text-xs text-muted">
                    보유{" "}
                    <span className="font-semibold text-foreground">
                      {DEMO_NPAY_POINTS.toLocaleString("ko-KR")}P
                    </span>
                    <span className="text-muted"> (데모)</span>
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={npayPointsInput}
                    onChange={(e) => {
                      setNpayPointsInput(e.target.value.replace(/[^\d]/g, ""));
                      setNpayPointsMessage("");
                    }}
                    placeholder="사용할 포인트"
                    className="h-10 min-w-[8rem] flex-1 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-forest-green"
                  />
                  <button
                    type="button"
                    onClick={() => applyNpayPoints()}
                    className="h-10 shrink-0 rounded-lg border border-forest-green px-3 text-sm font-semibold text-forest-green hover:bg-forest-green/5"
                  >
                    사용
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const payable = Math.max(
                        0,
                        subtotal - couponDiscount + shippingFee,
                      );
                      const all = Math.min(DEMO_NPAY_POINTS, payable);
                      applyNpayPoints(String(all));
                    }}
                    className="h-10 shrink-0 rounded-lg bg-forest-green px-3 text-sm font-semibold text-white hover:bg-forest-green/90"
                  >
                    전액사용
                  </button>
                  {pointsDiscount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setNpayPointsUsed(0);
                        setNpayPointsInput("");
                        setNpayPointsMessage("포인트 사용이 해제되었습니다.");
                      }}
                      className="h-10 shrink-0 px-2 text-xs font-semibold text-muted underline"
                    >
                      해제
                    </button>
                  )}
                </div>
                {npayPointsMessage && (
                  <p
                    className={`mt-2 text-xs ${
                      pointsDiscount > 0 ? "text-forest-green" : "text-deep-red"
                    }`}
                  >
                    {npayPointsMessage}
                  </p>
                )}
              </div>

              {touched.paymentMethod && errors.paymentMethod && (
                <p className="mt-2 text-xs text-deep-red">{errors.paymentMethod}</p>
              )}

              <p className="mt-6 text-xs font-semibold tracking-wide text-muted">
                간편결제
              </p>
              <div
                className="mt-2 grid gap-2 sm:grid-cols-3"
                role="radiogroup"
                aria-label="간편결제"
                onKeyDown={(e) => {
                  const all = [...simplePay, ...normalPay];
                  const idx = all.findIndex((o) => o.id === form.paymentMethod);
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    const next = all[(idx + 1 + all.length) % all.length];
                    if (next) updateField("paymentMethod", next.id);
                  }
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const next = all[(idx - 1 + all.length) % all.length];
                    if (next) updateField("paymentMethod", next.id);
                  }
                }}
              >
                {simplePay.map((option) => {
                  const selected = form.paymentMethod === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => updateField("paymentMethod", option.id)}
                      className={`relative rounded-xl border px-4 py-3 text-left transition-colors ${
                        selected
                          ? "border-deep-red bg-deep-red/5"
                          : "border-border hover:border-muted"
                      }`}
                    >
                      {option.badge && (
                        <span
                          className={`absolute right-3 top-3 rounded px-1.5 py-0.5 text-[10px] font-bold ${badgeClass(option.mode)}`}
                        >
                          {option.badge}
                        </span>
                      )}
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-deep-red bg-deep-red text-white"
                              : "border-border"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                        <span className="text-sm font-semibold text-foreground">
                          {option.label}
                        </span>
                      </span>
                      <span className="mt-1.5 block pr-12 pl-7 text-xs text-muted">
                        {option.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-6 text-xs font-semibold tracking-wide text-muted">
                일반결제
              </p>
              <div
                className="mt-2 grid gap-2 sm:grid-cols-2"
                role="radiogroup"
                aria-label="일반결제"
                onKeyDown={(e) => {
                  const all = [...simplePay, ...normalPay];
                  const idx = all.findIndex((o) => o.id === form.paymentMethod);
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    const next = all[(idx + 1 + all.length) % all.length];
                    if (next) updateField("paymentMethod", next.id);
                  }
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const next = all[(idx - 1 + all.length) % all.length];
                    if (next) updateField("paymentMethod", next.id);
                  }
                }}
              >
                {normalPay.map((option) => {
                  const selected = form.paymentMethod === option.id;
                  const Icon = paymentIcon(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => updateField("paymentMethod", option.id)}
                      className={`relative rounded-xl border px-4 py-3 text-left transition-colors ${
                        selected
                          ? "border-deep-red bg-deep-red/5"
                          : "border-border hover:border-muted"
                      }`}
                    >
                      {option.badge && (
                        <span
                          className={`absolute right-3 top-3 rounded px-1.5 py-0.5 text-[10px] font-bold ${badgeClass(option.mode)}`}
                        >
                          {option.badge}
                        </span>
                      )}
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-deep-red bg-deep-red text-white"
                              : "border-border"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                        <Icon className="h-4 w-4 shrink-0 text-foreground" />
                        <span className="text-sm font-semibold text-foreground">
                          {option.label}
                        </span>
                      </span>
                      <span className="mt-1.5 block pr-12 pl-7 text-xs text-muted">
                        {option.desc}
                      </span>
                    </button>
                  );
                })}
              </div>

              {form.paymentMethod === "bank" && (
                <div
                  className="mt-4 rounded-xl border border-deep-red/20 bg-deep-red/5 p-4"
                  data-field="depositorName"
                >
                  <p className="text-sm font-semibold text-deep-red">
                    나중에 결제 · 무통장입금
                  </p>
                  <p className="mt-2 text-sm text-foreground">
                    {BANK_ACCOUNT.bank} {BANK_ACCOUNT.account}
                    <br />
                    예금주: {BANK_ACCOUNT.holder}
                  </p>
                  <label className="mt-4 block text-sm font-medium text-foreground">
                    입금자명 <span className="text-deep-red">*</span>
                    <input
                      type="text"
                      value={depositorName}
                      onChange={(e) => {
                        setDepositorName(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          depositorName: undefined,
                        }));
                      }}
                      onBlur={() => markTouched("depositorName")}
                      placeholder="주문자와 동일하게 입력 권장"
                      className={`mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:border-forest-green ${
                        touched.depositorName && errors.depositorName
                          ? "border-deep-red"
                          : "border-border"
                      }`}
                    />
                  </label>
                  {touched.depositorName && errors.depositorName && (
                    <p className="mt-1.5 text-xs text-deep-red">
                      {errors.depositorName}
                    </p>
                  )}
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    네이버쇼핑과 같이 주문 후 영업일 2일 내 미입금 시 주문이 취소될 수
                    있습니다. {CASH_RECEIPT_HINT}
                  </p>
                </div>
              )}

              {form.paymentMethod === "card" && (
                <div
                  className="mt-4 rounded-xl border border-border bg-warm-beige/50 p-4"
                  data-field="cardInstallment"
                >
                  <label className="block text-sm font-medium text-foreground">
                    할부 선택 <span className="text-deep-red">*</span>
                    <select
                      value={cardInstallment}
                      onChange={(e) => {
                        setCardInstallment(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          cardInstallment: undefined,
                        }));
                      }}
                      onBlur={() => markTouched("cardInstallment")}
                      className={`mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:border-forest-green ${
                        touched.cardInstallment && errors.cardInstallment
                          ? "border-deep-red"
                          : "border-border"
                      }`}
                    >
                      {CARD_INSTALLMENTS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                          {opt.value !== "0" && total < 50000
                            ? " (5만원 이상 가능)"
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  {total < 50000 && cardInstallment !== "0" && (
                    <p className="mt-2 text-xs text-deep-red">
                      5만원 미만은 일시불만 가능합니다. 일시불로 변경해 주세요.
                    </p>
                  )}
                  {touched.cardInstallment && errors.cardInstallment && (
                    <p className="mt-1.5 text-xs text-deep-red">
                      {errors.cardInstallment}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-muted">
                    {selectedPayMode === "real"
                      ? "일반결제 신용/체크카드 창이 열립니다. 카드 정보는 PG 창에서 입력됩니다."
                      : "토스 키 미설정 상태라 카드 결제창 없이 테스트 주문으로 완료됩니다."}
                  </p>
                </div>
              )}

              {form.paymentMethod === "naverpay" && (
                <p
                  className={`mt-4 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    selectedPayMode === "real"
                      ? "bg-forest-green/10 text-foreground"
                      : "bg-amber-50 text-amber-900"
                  }`}
                >
                  {selectedPayMode === "real"
                    ? `등록 카드로 Npay 비밀번호 결제합니다. 등록 가능 카드사: ${NPAY_CARD_COMPANIES}.`
                    : "카드 간편결제는 토스 키 설정 후 실결제창이 열립니다. 지금은 시뮬레이션으로 주문이 완료됩니다."}
                </p>
              )}
              {form.paymentMethod === "account" && (
                <p
                  className={`mt-4 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    selectedPayMode === "real"
                      ? "bg-forest-green/10 text-foreground"
                      : "bg-amber-50 text-amber-900"
                  }`}
                >
                  {selectedPayMode === "real"
                    ? `등록 계좌에서 바로 출금됩니다. ${CASH_RECEIPT_HINT}`
                    : `계좌 간편결제는 토스 키 설정 후 실결제됩니다. 지금은 시뮬레이션입니다. ${CASH_RECEIPT_HINT}`}
                </p>
              )}
              {form.paymentMethod === "samsungpay" && (
                <p
                  className={`mt-4 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    selectedPayMode === "real"
                      ? "bg-forest-green/10 text-foreground"
                      : "bg-amber-50 text-amber-900"
                  }`}
                >
                  {selectedPayMode === "real"
                    ? "일반결제 삼성페이 자체창으로 이동합니다. 갤럭시·삼성페이 앱 환경에서 이용하세요."
                    : "삼성페이는 토스 키 설정 후 실결제창이 열립니다. 지금은 시뮬레이션으로 완료됩니다."}
                </p>
              )}
              {form.paymentMethod === "applepay" && (
                <p
                  className={`mt-4 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    selectedPayMode === "real"
                      ? "bg-forest-green/10 text-foreground"
                      : "bg-amber-50 text-amber-900"
                  }`}
                >
                  {selectedPayMode === "real"
                    ? "일반결제 애플페이입니다. Safari·iOS·Apple 기기에 등록된 국내 카드로 결제할 수 있습니다."
                    : "애플페이는 토스 키 설정 후 Safari/iOS에서 실결제됩니다. 지금은 시뮬레이션입니다."}
                </p>
              )}
              {form.paymentMethod === "phone" && (
                <p
                  className={`mt-4 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    selectedPayMode === "real"
                      ? "bg-forest-green/10 text-foreground"
                      : "bg-amber-50 text-amber-900"
                  }`}
                >
                  {selectedPayMode === "real"
                    ? "휴대폰 소액결제 창으로 이동합니다. 통신사·요금제에 따라 한도가 다를 수 있습니다."
                    : "휴대폰 결제는 토스 키 설정 후 실결제됩니다. 지금은 시뮬레이션으로 완료됩니다."}
                </p>
              )}
              {form.paymentMethod === "npay_money" && (
                <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                  Npay 머니 충전결제는 Npay 가맹 전용이라 시뮬레이션으로 주문이
                  완료됩니다. {CASH_RECEIPT_HINT}
                </p>
              )}
            </section>

            {/* 약관 */}
            <section className="border border-border bg-white p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">약관 동의</h2>
              <label className="mt-4 flex items-start gap-2 border-b border-border pb-3 text-sm font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={agreeAll}
                  onChange={(e) => handleAgreeAll(e.target.checked)}
                  className="mt-0.5 accent-forest-green"
                />
                전체 동의
              </label>

              <div
                className="mt-3 flex items-start justify-between gap-2 text-sm text-foreground"
                data-field="agreePrivacy"
              >
                <label className="flex min-w-0 flex-1 items-start gap-2">
                  <input
                    type="checkbox"
                    checked={agreePrivacy}
                    onChange={(e) => {
                      setAgreePrivacy(e.target.checked);
                      setAgreeAll(e.target.checked && agreePurchase);
                      setErrors((prev) => ({
                        ...prev,
                        agreePrivacy: undefined,
                      }));
                    }}
                    className="mt-0.5 accent-forest-green"
                  />
                  <span>
                    <span className="text-deep-red">[필수]</span> 개인정보 수집
                    및 이용 동의
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => setLegalOpen("checkout-privacy")}
                  className="shrink-0 text-xs font-semibold text-deep-red underline underline-offset-2"
                >
                  내용 보기
                </button>
              </div>
              {touched.agreePrivacy && errors.agreePrivacy && (
                <p className="mt-1 pl-6 text-xs text-deep-red">
                  {errors.agreePrivacy}
                </p>
              )}

              <div
                className="mt-3 flex items-start justify-between gap-2 text-sm text-foreground"
                data-field="agreePurchase"
              >
                <label className="flex min-w-0 flex-1 items-start gap-2">
                  <input
                    type="checkbox"
                    checked={agreePurchase}
                    onChange={(e) => {
                      setAgreePurchase(e.target.checked);
                      setAgreeAll(e.target.checked && agreePrivacy);
                      setErrors((prev) => ({
                        ...prev,
                        agreePurchase: undefined,
                      }));
                    }}
                    className="mt-0.5 accent-forest-green"
                  />
                  <span>
                    <span className="text-deep-red">[필수]</span> 주문 상품,
                    가격, 배송 정보 확인 및 결제 진행 동의
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => setLegalOpen("checkout-purchase")}
                  className="shrink-0 text-xs font-semibold text-deep-red underline underline-offset-2"
                >
                  내용 보기
                </button>
              </div>
              {touched.agreePurchase && errors.agreePurchase && (
                <p className="mt-1 pl-6 text-xs text-deep-red">
                  {errors.agreePurchase}
                </p>
              )}
            </section>
          </div>

          <aside className="h-fit border border-border bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-foreground">주문 요약</h2>
              <span className="text-xs text-muted">
                상품 {items.length}종 · {itemCountLabel}개
              </span>
            </div>
            <ul className="mt-4 max-h-52 space-y-3 overflow-y-auto">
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
                    <p className="mt-0.5 text-xs font-semibold text-foreground">
                      {formatPrice(item.product.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-lg border border-border bg-cream/70 px-3 py-3">
              <div className="flex items-start gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-forest-green" />
                <div className="min-w-0 text-xs leading-relaxed text-foreground">
                  <p className="font-semibold">예상 도착 {arrivalLabel}</p>
                  <p className="mt-0.5 text-muted">
                    평일 기준 영업일 2~3일 · 신선 과일 당일 수확 후 발송
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">무료배송</span>
                  <span className="font-semibold text-foreground">
                    {freeShipRemaining === 0
                      ? "적용됨"
                      : `${formatPrice(freeShipRemaining)} 남음`}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-forest-green transition-all"
                    style={{ width: `${freeShipProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-sm font-semibold text-foreground">쿠폰 코드</p>
              <div className="mt-2 flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setCouponInput(next);
                    if (appliedCoupon && next !== appliedCoupon.code) {
                      setAppliedCoupon(null);
                      setCouponMessage("");
                    }
                  }}
                  list="coupon-suggestions"
                  placeholder="예: WELCOME3000"
                  className="h-10 flex-1 rounded-lg border border-border bg-cream px-3 text-sm outline-none focus:border-forest-green"
                  aria-describedby="coupon-live-hint"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="h-10 shrink-0 rounded-lg border border-forest-green px-3 text-sm font-semibold text-forest-green hover:bg-forest-green/5"
                >
                  적용
                </button>
              </div>
              {(() => {
                const typed = findCoupon(couponInput);
                if (!couponInput.trim() || appliedCoupon) return null;
                if (!typed) {
                  return (
                    <p
                      id="coupon-live-hint"
                      className="mt-2 text-xs text-muted"
                      aria-live="polite"
                    >
                      코드를 확인한 뒤 「적용」을 눌러 주세요.
                    </p>
                  );
                }
                const preview = calcCouponDiscount(
                  typed,
                  subtotal,
                  SHIPPING_FEE,
                );
                return (
                  <p
                    id="coupon-live-hint"
                    className={`mt-2 text-xs ${
                      preview.message ? "text-amber-800" : "text-forest-green"
                    }`}
                    aria-live="polite"
                  >
                    {typed.label}
                    {preview.message
                      ? ` · ${preview.message}`
                      : preview.discount > 0
                        ? ` · 약 ${formatPrice(preview.discount)} 할인 예상`
                        : typed.freeShipping
                          ? " · 무료배송 적용 가능"
                          : ""}
                  </p>
                );
              })()}
              {appliedCoupon && (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponMessage("쿠폰 적용이 해제되었습니다.");
                  }}
                  className="mt-2 text-xs font-semibold text-muted underline"
                >
                  쿠폰 해제
                </button>
              )}
              {couponMessage && (
                <p
                  className={`mt-2 text-xs ${
                    appliedCoupon ? "text-forest-green" : "text-deep-red"
                  }`}
                >
                  {couponMessage}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(["WELCOME3000", "APPLE10", "FREESHIP"] as const).map(
                  (code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setCouponInput(code);
                        setCouponMessage("");
                      }}
                      className="rounded-full border border-border bg-cream px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-forest-green hover:text-forest-green"
                    >
                      {code}
                    </button>
                  ),
                )}
              </div>
              <datalist id="coupon-suggestions">
                <option value="WELCOME3000" />
                <option value="APPLE10" />
                <option value="FREESHIP" />
              </datalist>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">상품 금액</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-forest-green">
                  <dt>쿠폰 할인</dt>
                  <dd>-{formatPrice(couponDiscount)}</dd>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between text-forest-green">
                  <dt>Npay 포인트</dt>
                  <dd>-{formatPrice(pointsDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">배송비</dt>
                <dd>{shippingFee === 0 ? "무료" : formatPrice(shippingFee)}</dd>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <dt>결제 수단</dt>
                <dd>
                  {
                    visiblePayments.find((p) => p.id === form.paymentMethod)
                      ?.label
                  }
                </dd>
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
              className="mt-6 hidden h-12 w-full items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark disabled:cursor-not-allowed disabled:opacity-60 lg:flex"
            >
              {submitting
                ? selectedPayMode === "real"
                  ? "결제 창 연결 중..."
                  : "주문 처리 중..."
                : paymentSubmitLabel(form.paymentMethod, {
                    gift: giftMode,
                    totalLabel: formatPrice(total),
                    mode: selectedPayMode,
                  })}
            </button>
            <p className="mt-3 hidden text-center text-xs text-muted lg:block">
              {selectedPayMode === "deposit"
                ? "입금 확인 후 발송됩니다. (영업일 2일 내)"
                : selectedPayMode === "sim"
                  ? "선택한 수단은 현재 시뮬레이션으로 주문이 완료됩니다."
                  : "선택하신 수단으로 결제창이 열립니다."}
            </p>
          </aside>

          {/* 모바일 하단 고정 결제 바 */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-4 pt-3 backdrop-blur-md lg:hidden safe-pb">
            <div className="mx-auto flex max-w-6xl items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">
                  최종 · 예상 도착 {arrivalLabel}
                </p>
                <p className="truncate text-lg font-bold text-deep-red">
                  {formatPrice(total)}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 min-w-[9.5rem] items-center justify-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {submitting
                  ? selectedPayMode === "real"
                    ? "연결 중..."
                    : "처리 중..."
                  : paymentSubmitLabel(form.paymentMethod, {
                      gift: giftMode,
                      mode: selectedPayMode,
                    })}
              </button>
            </div>
            {submitError && (
              <p className="mx-auto mt-2 max-w-6xl text-xs text-deep-red">
                {submitError}
              </p>
            )}
          </div>
        </form>
      </div>

      <DaumPostcodeModal
        open={addressModalOpen}
        onClose={handleCloseAddressModal}
        onComplete={handleAddressComplete}
      />

      <AgreementModal
        open={Boolean(legalOpen)}
        doc={legalOpen ? getLegalDoc(legalOpen) : null}
        onClose={() => setLegalOpen(null)}
        onAgree={
          legalOpen === "checkout-privacy"
            ? () => {
                setAgreePrivacy(true);
                setAgreeAll(agreePurchase);
                setErrors((prev) => ({ ...prev, agreePrivacy: undefined }));
              }
            : legalOpen === "checkout-purchase"
              ? () => {
                  setAgreePurchase(true);
                  setAgreeAll(agreePrivacy);
                  setErrors((prev) => ({
                    ...prev,
                    agreePurchase: undefined,
                  }));
                }
              : undefined
        }
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 text-center text-muted sm:px-6">
          주문 정보를 불러오는 중...
        </div>
      }
    >
      <CheckoutPageInner />
    </Suspense>
  );
}

function Field({
  fieldKey,
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  required = true,
  hint,
  inputMode,
  autoComplete,
  inputRef,
}: {
  fieldKey: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  return (
    <label className="block text-sm font-medium text-foreground" data-field={fieldKey}>
      {label}
      {required && <span className="ml-0.5 text-deep-red">*</span>}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className={`mt-2 w-full rounded-lg border bg-cream px-3 py-2.5 text-sm outline-none focus:border-forest-green ${
          error ? "border-deep-red" : "border-border"
        }`}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-deep-red">{error}</p>}
    </label>
  );
}
