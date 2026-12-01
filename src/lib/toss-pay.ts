export {
  TOSS_METHODS,
  isTossPaymentMethod,
  buildTossRequestPaymentOptions,
  type TossCheckoutMethod,
} from "@/lib/toss-pay-client";

export const TOSS_CONFIRM_URL = "https://api.tosspayments.com/v1/payments/confirm";

export function getTossClientKey(): string {
  return (process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "").trim();
}

export function getTossSecretKey(): string {
  return (process.env.TOSS_SECRET_KEY || "").trim();
}

export function isTossConfigured(): boolean {
  return Boolean(getTossClientKey() && getTossSecretKey());
}

function tossAuthHeader(secretKey: string): string {
  return `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
}

export async function confirmTossPayment(input: {
  paymentKey: string;
  orderId: string;
  amount: number;
}) {
  const secret = getTossSecretKey();
  if (!secret) {
    return {
      ok: false as const,
      status: 503,
      message: "TOSS_SECRET_KEY가 설정되지 않았습니다.",
    };
  }

  const res = await fetch(TOSS_CONFIRM_URL, {
    method: "POST",
    headers: {
      Authorization: tossAuthHeader(secret),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      paymentKey: input.paymentKey,
      orderId: input.orderId,
      amount: input.amount,
    }),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    code?: string;
    paymentKey?: string;
    orderId?: string;
    totalAmount?: number;
    method?: string;
    approvedAt?: string;
  };

  if (!res.ok) {
    return {
      ok: false as const,
      status: res.status,
      message: data.message || `토스 결제 승인 실패 (${res.status})`,
      code: data.code,
    };
  }

  return { ok: true as const, data };
}
