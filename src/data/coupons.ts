export interface Coupon {
  code: string;
  label: string;
  /** 정액 할인(원) */
  amountOff?: number;
  /** 정률 할인(0~1) */
  percentOff?: number;
  minOrder: number;
  freeShipping?: boolean;
  description: string;
}

export const COUPONS: Coupon[] = [
  {
    code: "WELCOME3000",
    label: "첫 구매 3,000원 할인",
    amountOff: 3000,
    minOrder: 30000,
    description: "3만원 이상 주문 시 3,000원 할인",
  },
  {
    code: "APPLE10",
    label: "10% 할인",
    percentOff: 0.1,
    minOrder: 50000,
    description: "5만원 이상 주문 시 상품 금액 10% 할인",
  },
  {
    code: "FREESHIP",
    label: "무료배송",
    minOrder: 20000,
    freeShipping: true,
    description: "2만원 이상 주문 시 배송비 무료",
  },
];

export function findCoupon(code: string): Coupon | undefined {
  const normalized = code.trim().toUpperCase();
  return COUPONS.find((c) => c.code === normalized);
}

export function calcCouponDiscount(
  coupon: Coupon,
  subtotal: number,
  shippingFee: number,
): { discount: number; shippingAfter: number; message?: string } {
  if (subtotal < coupon.minOrder) {
    return {
      discount: 0,
      shippingAfter: shippingFee,
      message: `${coupon.minOrder.toLocaleString("ko-KR")}원 이상 주문 시 사용 가능합니다.`,
    };
  }

  let discount = 0;
  if (coupon.amountOff) {
    discount = Math.min(coupon.amountOff, subtotal);
  } else if (coupon.percentOff) {
    discount = Math.floor(subtotal * coupon.percentOff);
  }

  const shippingAfter = coupon.freeShipping ? 0 : shippingFee;
  return { discount, shippingAfter };
}
