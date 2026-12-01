import type { PaymentMethod } from "@/types";

export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  desc: string;
  badge?: string;
  group: "간편결제" | "일반결제";
  mode: "real" | "sim" | "deposit";
}

export const paymentOptions: PaymentOption[] = [
  {
    id: "kakaopay",
    label: "카카오페이",
    desc: "카카오페이 공식 API 실결제 (ready → 승인)",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "naverpay",
    label: "네이버페이",
    desc: "토스페이먼츠 경유 네이버페이 실결제",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "tosspay",
    label: "토스페이",
    desc: "토스페이먼츠 토스페이 실결제",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "samsungpay",
    label: "삼성페이",
    desc: "데모용 시뮬레이션 주문 (실 PG 미연동)",
    badge: "시뮬레이션",
    group: "간편결제",
    mode: "sim",
  },
  {
    id: "card",
    label: "신용/체크카드",
    desc: "토스페이먼츠 카드 결제창 · 할부 가능",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
  },
  {
    id: "bank",
    label: "무통장입금",
    desc: "입금 확인 후 발송 (농협 123-4567-8910-12)",
    badge: "입금대기",
    group: "일반결제",
    mode: "deposit",
  },
  {
    id: "phone",
    label: "휴대폰 결제",
    desc: "토스페이먼츠 휴대폰 결제창",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
  },
];

export const paymentLabels: Record<PaymentMethod, string> = {
  bank: "무통장입금",
  card: "신용/체크카드",
  kakaopay: "카카오페이",
  naverpay: "네이버페이",
  tosspay: "토스페이",
  samsungpay: "삼성페이",
  phone: "휴대폰 결제",
};

export const CARD_INSTALLMENTS = [
  { value: "0", label: "일시불" },
  { value: "2", label: "2개월" },
  { value: "3", label: "3개월" },
  { value: "4", label: "4개월" },
  { value: "5", label: "5개월" },
  { value: "6", label: "6개월" },
  { value: "10", label: "10개월" },
  { value: "12", label: "12개월" },
];

export const BANK_ACCOUNT = {
  bank: "농협",
  account: "123-4567-8910-12",
  holder: "부부워커사과(김동현)",
};

export function paymentSubmitLabel(
  method: PaymentMethod,
  opts?: { gift?: boolean; totalLabel?: string },
): string {
  const gift = opts?.gift;
  const amount = opts?.totalLabel;
  if (method === "kakaopay") {
    return gift ? "카카오페이로 선물 결제" : "카카오페이로 결제";
  }
  if (method === "tosspay") {
    return gift ? "토스페이로 선물 결제" : "토스페이로 결제";
  }
  if (method === "naverpay") {
    return gift ? "네이버페이로 선물 결제" : "네이버페이로 결제";
  }
  if (method === "card") {
    return gift
      ? amount
        ? `카드로 선물 결제 · ${amount}`
        : "카드로 선물 결제"
      : amount
        ? `${amount} 카드 결제`
        : "카드 결제하기";
  }
  if (method === "phone") {
    return gift ? "휴대폰으로 선물 결제" : "휴대폰으로 결제";
  }
  if (method === "bank") {
    return gift ? "선물 주문 접수 (입금대기)" : "주문 접수 (입금대기)";
  }
  if (method === "samsungpay") {
    return gift ? "삼성페이 시뮬레이션 주문" : "삼성페이 시뮬레이션 결제";
  }
  return gift ? "선물 결제하기" : amount ? `${amount} 결제하기` : "결제하기";
}
