import { cookies } from "next/headers";

export const KAKAO_PAY_COOKIE = "apple-shop-kakao-pay";
export const KAKAO_PAY_READY_URL =
  "https://open-api.kakaopay.com/online/v1/payment/ready";
export const KAKAO_PAY_APPROVE_URL =
  "https://open-api.kakaopay.com/online/v1/payment/approve";

/** 테스트 단건 결제 가맹점 코드. 운영 시 KAKAO_PAY_CID 로 교체 */
export const KAKAO_PAY_TEST_CID = "TC0ONETIME";

export interface KakaoPaySession {
  tid: string;
  orderNumber: string;
  partnerUserId: string;
  totalAmount: number;
  itemName: string;
  itemCount: number;
  isGift?: boolean;
  giftMessage?: string;
  recipientName?: string;
  couponCode?: string;
  discountAmount?: number;
}

export function getKakaoPaySecretKey(): string {
  return (
    process.env.KAKAO_PAY_SECRET_KEY ||
    process.env.KAKAO_PAY_SECRET_KEY_DEV ||
    ""
  ).trim();
}

export function getKakaoPayCid(): string {
  return (process.env.KAKAO_PAY_CID || KAKAO_PAY_TEST_CID).trim();
}

export function isKakaoPayConfigured(): boolean {
  return Boolean(getKakaoPaySecretKey());
}

export function getPublicSiteUrl(requestUrl?: string): string {
  const fromEnv = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      /* ignore */
    }
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  return "http://localhost:3000";
}

export async function readKakaoPaySession(): Promise<KakaoPaySession | null> {
  const jar = await cookies();
  const raw = jar.get(KAKAO_PAY_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw)) as KakaoPaySession;
  } catch {
    return null;
  }
}

export function encodeKakaoPaySession(session: KakaoPaySession): string {
  return encodeURIComponent(JSON.stringify(session));
}

export async function kakaoPayRequest<T>(
  url: string,
  body: Record<string, unknown>,
): Promise<{ ok: true; data: T } | { ok: false; message: string; status: number }> {
  const secret = getKakaoPaySecretKey();
  if (!secret) {
    return {
      ok: false,
      status: 503,
      message:
        "카카오페이 Secret Key가 없습니다. .env.local에 KAKAO_PAY_SECRET_KEY를 설정해 주세요.",
    };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `SECRET_KEY ${secret}`,
      "Content-Type": "application/json;charset=UTF-8",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    msg?: string;
    error_message?: string;
    extras?: { method_result_message?: string };
  };

  if (!res.ok) {
    const message =
      data.error_message ||
      data.msg ||
      data.extras?.method_result_message ||
      `카카오페이 API 오류 (${res.status})`;
    return { ok: false, status: res.status, message };
  }

  return { ok: true, data };
}

export interface KakaoReadyResponse {
  tid: string;
  next_redirect_pc_url: string;
  next_redirect_mobile_url: string;
  next_redirect_app_url?: string;
  created_at?: string;
}

export interface KakaoApproveResponse {
  aid: string;
  tid: string;
  cid: string;
  partner_order_id: string;
  partner_user_id: string;
  payment_method_type?: string;
  item_name?: string;
  quantity?: number;
  amount?: { total: number; tax_free?: number; vat?: number };
  created_at?: string;
  approved_at?: string;
}
