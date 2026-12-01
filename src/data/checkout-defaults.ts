import type { CheckoutFormData } from "@/types";

/**
 * 결제 테스트용 주문서 기본값.
 * 필수 입력·약관·주소검색 여부를 미리 채워 결제창 연동만 바로 확인할 수 있게 합니다.
 */
export const CHECKOUT_TEST_DEFAULTS: {
  ordererName: string;
  ordererPhone: string;
  recipientName: string;
  recipientPhone: string;
  zipCode: string;
  address: string;
  addressDetail: string;
  deliveryRequest: string;
  paymentMethod: CheckoutFormData["paymentMethod"];
  depositorName: string;
  cardInstallment: string;
  giftMessage: string;
  agreePrivacy: boolean;
  agreePurchase: boolean;
  agreeAll: boolean;
  sameAsOrderer: boolean;
  addressFromSearch: boolean;
} = {
  ordererName: "김테스트",
  ordererPhone: "010-1234-5678",
  recipientName: "김테스트",
  recipientPhone: "010-1234-5678",
  zipCode: "03920",
  address: "서울특별시 마포구 월드컵북로 396",
  addressDetail: "101동 1001호",
  deliveryRequest: "문 앞에 놓아주세요",
  paymentMethod: "card",
  depositorName: "김테스트",
  cardInstallment: "0",
  giftMessage: "테스트 선물 메시지입니다. 맛있게 드세요.",
  agreePrivacy: true,
  agreePurchase: true,
  agreeAll: true,
  sameAsOrderer: true,
  addressFromSearch: true,
};

export const checkoutDefaultForm: CheckoutFormData = {
  ordererName: CHECKOUT_TEST_DEFAULTS.ordererName,
  ordererPhone: CHECKOUT_TEST_DEFAULTS.ordererPhone,
  recipientName: CHECKOUT_TEST_DEFAULTS.recipientName,
  recipientPhone: CHECKOUT_TEST_DEFAULTS.recipientPhone,
  zipCode: CHECKOUT_TEST_DEFAULTS.zipCode,
  address: CHECKOUT_TEST_DEFAULTS.address,
  addressDetail: CHECKOUT_TEST_DEFAULTS.addressDetail,
  deliveryRequest: CHECKOUT_TEST_DEFAULTS.deliveryRequest,
  paymentMethod: CHECKOUT_TEST_DEFAULTS.paymentMethod,
};
