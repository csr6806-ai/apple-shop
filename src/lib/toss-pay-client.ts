import type { PaymentMethod } from "@/types";

/** 토스페이먼츠 실결제 수단 (네이버쇼핑 대응) */
export const TOSS_METHODS = [
  "naverpay",
  "account",
  "samsungpay",
  "card",
  "applepay",
  "phone",
] as const;
export type TossCheckoutMethod = (typeof TOSS_METHODS)[number];

export function isTossPaymentMethod(
  method: PaymentMethod,
): method is TossCheckoutMethod {
  return (TOSS_METHODS as readonly string[]).includes(method);
}

/** 브라우저에서 토스 클라이언트 키 존재 여부 (시크릿은 서버만 확인) */
export function isTossClientConfigured(): boolean {
  return Boolean((process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "").trim());
}

/** 키가 있을 때만 토스 결제창으로 진행 */
export function shouldUseTossCheckout(method: PaymentMethod): boolean {
  return isTossPaymentMethod(method) && isTossClientConfigured();
}

/** Toss legacy payment-window request payload (redirect) */
export function buildTossRequestPaymentOptions(input: {
  method: TossCheckoutMethod;
  amount: number;
  orderId: string;
  orderName: string;
  customerName?: string;
  customerEmail?: string;
  customerMobilePhone?: string;
  cardInstallment?: string;
  successUrl: string;
  failUrl: string;
}) {
  const phone = input.customerMobilePhone?.replace(/\D/g, "") || undefined;
  const base = {
    amount: { currency: "KRW" as const, value: input.amount },
    orderId: input.orderId,
    orderName: input.orderName.slice(0, 100),
    successUrl: input.successUrl,
    failUrl: input.failUrl,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerMobilePhone:
      phone && phone.length >= 8 && phone.length <= 15 ? phone : undefined,
  };

  if (input.method === "phone") {
    return {
      ...base,
      method: "MOBILE_PHONE" as const,
    };
  }

  if (input.method === "account") {
    return {
      ...base,
      method: "TRANSFER" as const,
    };
  }

  // 네이버쇼핑 간편결제 · 일반결제 간편수단 → CARD + DIRECT easyPay
  if (input.method === "naverpay") {
    return {
      ...base,
      method: "CARD" as const,
      card: {
        flowMode: "DIRECT" as const,
        easyPay: "네이버페이",
      },
    };
  }

  if (input.method === "samsungpay") {
    return {
      ...base,
      method: "CARD" as const,
      card: {
        flowMode: "DIRECT" as const,
        easyPay: "삼성페이",
      },
    };
  }

  if (input.method === "applepay") {
    return {
      ...base,
      method: "CARD" as const,
      card: {
        flowMode: "DIRECT" as const,
        easyPay: "애플페이",
      },
    };
  }

  const months = Number(input.cardInstallment || "0");
  const plan = Number.isFinite(months) ? months : 0;
  return {
    ...base,
    method: "CARD" as const,
    card: {
      flowMode: "DEFAULT" as const,
      cardInstallmentPlan: plan > 0 ? plan : 0,
    },
  };
}
