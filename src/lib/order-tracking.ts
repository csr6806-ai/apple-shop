import type { OrderStatus } from "@/types";

export interface TrackingStep {
  key: OrderStatus;
  label: string;
  description: string;
}

export const TRACKING_STEPS: TrackingStep[] = [
  {
    key: "입금대기",
    label: "주문 접수",
    description: "주문이 접수되었습니다. 입금·결제 확인을 진행합니다.",
  },
  {
    key: "결제완료",
    label: "결제 확인",
    description: "결제가 확인되어 수확·포장을 준비합니다.",
  },
  {
    key: "배송중",
    label: "배송 중",
    description: "택배사로 인계되어 배송이 시작되었습니다.",
  },
  {
    key: "배송완료",
    label: "배송 완료",
    description: "고객님께 전달이 완료되었습니다.",
  },
];

export function getTrackingStepIndex(status: OrderStatus): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.key === status);
  if (idx >= 0) return idx;
  if (status === "결제완료") return 1;
  return 0;
}

export function getCarrierTrackingUrl(trackingNumber: string): string {
  const q = encodeURIComponent(trackingNumber.trim());
  // 일반 조회 포털 (운송장만으로 확인)
  return `https://www.cjlogistics.com/ko/tool/parcel/tracking?gnbInvcNo=${q}`;
}
