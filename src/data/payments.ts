import type { PaymentMethod } from "@/types";

/**
 * 네이버쇼핑(Npay) 주문서와 동일한 결제수단 구성
 * 참고: help.pay.naver.com — 카드 간편결제, 계좌 간편결제, Npay 머니,
 * 신용/체크카드, 휴대폰 결제, 무통장입금 (+ 포인트는 금액 차감 UI)
 */
export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  desc: string;
  badge?: string;
  group: "간편결제" | "일반결제";
  mode: "real" | "sim" | "deposit";
}

/** 주문서에 노출하는 결제수단 (네이버쇼핑 정렬) */
export const paymentOptions: PaymentOption[] = [
  {
    id: "naverpay",
    label: "네이버페이 카드",
    desc: "등록 카드로 간편결제 (네이버페이)",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "account",
    label: "계좌 간편결제",
    desc: "연결 계좌에서 바로 출금 (퀵계좌이체)",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "npay_money",
    label: "네이버페이 머니",
    desc: "머니 충전결제 시뮬레이션 (Npay 가맹 전용 수단)",
    badge: "시뮬레이션",
    group: "간편결제",
    mode: "sim",
  },
  {
    id: "card",
    label: "신용/체크카드",
    desc: "일반 카드 결제 · 할부 가능",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
  },
  {
    id: "phone",
    label: "휴대폰 결제",
    desc: "통신사 소액결제",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
  },
  {
    id: "bank",
    label: "무통장입금",
    desc: "전용(안내) 계좌 입금 후 발송 · 영업일 2일 내 입금",
    badge: "입금대기",
    group: "일반결제",
    mode: "deposit",
  },
];

/** 과거 주문·DB 호환용 라벨 (선택지에서 제외된 수단 포함) */
export const paymentLabels: Record<PaymentMethod, string> = {
  naverpay: "네이버페이 카드",
  account: "계좌 간편결제",
  npay_money: "네이버페이 머니",
  card: "신용/체크카드",
  phone: "휴대폰 결제",
  bank: "무통장입금",
  kakaopay: "카카오페이",
  tosspay: "토스페이",
  samsungpay: "삼성페이",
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

/** 네이버쇼핑처럼 현금성 결제 시 안내 */
export const CASH_RECEIPT_HINT =
  "계좌 간편결제·무통장입금·네이버페이 머니 이용 시 현금영수증을 신청할 수 있습니다. (실운영 PG 연동 후 주문서에서 발급)";

export function isSelectablePaymentMethod(method: string): boolean {
  return paymentOptions.some((o) => o.id === method);
}

export function paymentSubmitLabel(
  method: PaymentMethod,
  opts?: { gift?: boolean; totalLabel?: string },
): string {
  const gift = opts?.gift;
  const amount = opts?.totalLabel;
  if (method === "naverpay") {
    return gift ? "네이버페이로 선물 결제" : "네이버페이로 결제";
  }
  if (method === "account") {
    return gift ? "계좌로 선물 결제" : "계좌 간편결제";
  }
  if (method === "npay_money") {
    return gift ? "머니로 선물 주문(시뮬레이션)" : "머니 결제(시뮬레이션)";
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
  if (method === "kakaopay") {
    return gift ? "카카오페이로 선물 결제" : "카카오페이로 결제";
  }
  return gift ? "선물 결제하기" : amount ? `${amount} 결제하기` : "결제하기";
}
