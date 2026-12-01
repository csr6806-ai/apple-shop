import type { PaymentMethod } from "@/types";

/**
 * 네이버쇼핑 Npay 주문서 결제수단 (실서비스 기준)
 *
 * 간편결제: 카드 간편결제 · 계좌 간편결제 · Npay 머니
 * 일반결제: 삼성페이 · 신용/체크카드 · 휴대폰 · 무통장입금
 * (Npay 포인트는 결제수단이 아니라 금액 차감)
 *
 * 참고:
 * - help.pay.naver.com (카드/계좌 간편결제, 머니, 무통장)
 * - 삼성전자 뉴스룸: 일반결제에 삼성페이 별도 노출
 * - 전자신문: 일반결제에 애플페이 추가 (기기 환경 제한)
 * - 카카오페이·토스페이는 네이버쇼핑에 미연동
 */
export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  desc: string;
  badge?: string;
  group: "간편결제" | "일반결제";
  mode: "real" | "sim" | "deposit";
}

/** 주문서 노출 순서 = 네이버쇼핑 Npay 주문서 */
export const paymentOptions: PaymentOption[] = [
  {
    id: "naverpay",
    label: "카드 간편결제",
    desc: "등록한 카드로 Npay 비밀번호 결제",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "account",
    label: "계좌 간편결제",
    desc: "등록 계좌에서 바로 출금",
    badge: "실결제",
    group: "간편결제",
    mode: "real",
  },
  {
    id: "npay_money",
    label: "Npay 머니",
    desc: "머니 충전결제 (Npay 전용 · 현재 시뮬레이션)",
    badge: "시뮬레이션",
    group: "간편결제",
    mode: "sim",
  },
  {
    id: "samsungpay",
    label: "삼성페이",
    desc: "일반결제 · 갤럭시에서 간편 결제",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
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
    id: "applepay",
    label: "애플페이",
    desc: "일반결제 · Safari/Apple 기기 (미지원 환경은 안내)",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
  },
  {
    id: "phone",
    label: "휴대폰",
    desc: "통신사 소액결제",
    badge: "실결제",
    group: "일반결제",
    mode: "real",
  },
  {
    id: "bank",
    label: "무통장입금",
    desc: "나중에 결제 · 가상/안내 계좌 · 영업일 2일 내 입금",
    badge: "입금대기",
    group: "일반결제",
    mode: "deposit",
  },
];

export const paymentLabels: Record<PaymentMethod, string> = {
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

/** Npay 카드 간편결제 등록 가능 카드사 (안내용) */
export const NPAY_CARD_COMPANIES =
  "신한 · 삼성 · 현대 · BC · 국민 · 롯데 · 씨티 · 하나 · 농협 · 카카오뱅크 · 우리";

export const CASH_RECEIPT_HINT =
  "계좌 간편결제 · Npay 머니 · 무통장입금 이용 시 현금영수증을 신청할 수 있습니다.";

export function isSelectablePaymentMethod(method: string): boolean {
  return paymentOptions.some((o) => o.id === method);
}

/**
 * 토스 키 유무에 따라 실제 동작 모드를 결정합니다.
 * - deposit: 무통장 (항상 입금대기)
 * - sim: PG 키 없거나 Npay 머니 등 전용 수단
 * - real: 토스 키가 있을 때만 PG 결제창
 */
export function resolvePaymentMode(
  method: PaymentMethod,
  tossConfigured: boolean,
): "real" | "sim" | "deposit" {
  const base = paymentOptions.find((o) => o.id === method)?.mode;
  if (base === "deposit") return "deposit";
  if (base === "sim") return "sim";
  if (base === "real") return tossConfigured ? "real" : "sim";
  return "sim";
}

export function withEffectivePaymentModes(
  tossConfigured: boolean,
): PaymentOption[] {
  return paymentOptions.map((option) => {
    const mode = resolvePaymentMode(option.id, tossConfigured);
    if (mode === option.mode) return option;
    if (mode === "sim") {
      return {
        ...option,
        mode,
        badge: "시뮬레이션",
        desc: `${option.desc.replace(/\(.*?\)/g, "").trim()} · 토스 키 미설정 시 테스트 주문`,
      };
    }
    return { ...option, mode };
  });
}

export function paymentOrderStatus(
  method: PaymentMethod,
  mode: "real" | "sim" | "deposit",
): "입금대기" | "결제완료" {
  if (mode === "deposit" || method === "bank") return "입금대기";
  return "결제완료";
}

export function paymentSubmitLabel(
  method: PaymentMethod,
  opts?: {
    gift?: boolean;
    totalLabel?: string;
    mode?: "real" | "sim" | "deposit";
  },
): string {
  const gift = opts?.gift;
  const amount = opts?.totalLabel;
  const mode = opts?.mode;
  if (mode === "sim") {
    return gift ? "선물 테스트 주문 완료" : "테스트 주문 완료하기";
  }
  if (mode === "deposit" || method === "bank") {
    return gift ? "선물 주문 접수 (입금대기)" : "주문 접수 (입금대기)";
  }
  switch (method) {
    case "naverpay":
      return gift ? "카드 간편결제로 선물 결제" : "카드 간편결제";
    case "account":
      return gift ? "계좌 간편결제로 선물 결제" : "계좌 간편결제";
    case "npay_money":
      return gift ? "Npay 머니로 선물 주문" : "Npay 머니로 결제";
    case "samsungpay":
      return gift ? "삼성페이로 선물 결제" : "삼성페이로 결제";
    case "applepay":
      return gift ? "애플페이로 선물 결제" : "애플페이로 결제";
    case "card":
      return gift
        ? amount
          ? `카드로 선물 결제 · ${amount}`
          : "카드로 선물 결제"
        : amount
          ? `${amount} 카드 결제`
          : "카드 결제하기";
    case "phone":
      return gift ? "휴대폰으로 선물 결제" : "휴대폰으로 결제";
    default:
      return gift ? "선물 결제하기" : amount ? `${amount} 결제하기` : "결제하기";
  }
}
