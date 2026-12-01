import type { PaymentMethod } from "@/types";

export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  desc: string;
  badge?: string;
  group: "간편결제" | "일반결제";
}

export const paymentOptions: PaymentOption[] = [
  {
    id: "kakaopay",
    label: "카카오페이",
    desc: "카카오페이 공식 API로 실결제 (ready → 승인)",
    badge: "실결제",
    group: "간편결제",
  },
  {
    id: "naverpay",
    label: "네이버페이",
    desc: "네이버페이 포인트/머니로 간편 결제",
    group: "간편결제",
  },
  {
    id: "tosspay",
    label: "토스페이",
    desc: "토스 앱으로 빠르고 안전하게 결제",
    badge: "추천",
    group: "간편결제",
  },
  {
    id: "samsungpay",
    label: "삼성페이",
    desc: "갤럭시 기기에서 지문/PIN으로 결제",
    group: "간편결제",
  },
  {
    id: "card",
    label: "신용/체크카드",
    desc: "국내 모든 카드사 · 할부 가능",
    group: "일반결제",
  },
  {
    id: "bank",
    label: "무통장입금",
    desc: "입금 확인 후 발송 (농협 123-4567-8910-12)",
    group: "일반결제",
  },
  {
    id: "phone",
    label: "휴대폰 결제",
    desc: "통신사 청구서에 합산 결제",
    group: "일반결제",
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
