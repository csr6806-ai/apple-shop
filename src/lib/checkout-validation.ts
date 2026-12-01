import type { CheckoutFormData, PaymentMethod } from "@/types";

export type CheckoutField =
  | keyof CheckoutFormData
  | "customRequest"
  | "depositorName"
  | "cardInstallment"
  | "agreePrivacy"
  | "agreePurchase";

export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

const NAME_REGEX = /^[가-힣a-zA-Z\s]{2,20}$/;
const PHONE_REGEX = /^010-\d{4}-\d{4}$/;
const ZIP_REGEX = /^\d{5}$/;

export function formatPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export function validateName(value: string, label: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label}을(를) 입력해 주세요.`;
  if (!NAME_REGEX.test(trimmed)) {
    return `${label}은(는) 한글/영문 2~20자로 입력해 주세요.`;
  }
  return undefined;
}

export function validatePhone(value: string, label: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label}를 입력해 주세요.`;
  if (!PHONE_REGEX.test(trimmed)) {
    return `${label}는 010-0000-0000 형식으로 입력해 주세요.`;
  }
  return undefined;
}

export function validateZipCode(value: string): string | undefined {
  if (!value.trim()) return "주소 검색으로 우편번호를 선택해 주세요.";
  if (!ZIP_REGEX.test(value.trim())) {
    return "올바른 우편번호(5자리)가 아닙니다. 주소 검색을 이용해 주세요.";
  }
  return undefined;
}

export function validateAddress(value: string): string | undefined {
  if (!value.trim()) return "주소 검색으로 주소를 선택해 주세요.";
  if (value.trim().length < 5) return "주소가 너무 짧습니다. 다시 검색해 주세요.";
  return undefined;
}

export function validateAddressDetail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "상세 주소(동/호수 등)를 입력해 주세요.";
  if (trimmed.length < 2) return "상세 주소를 2자 이상 입력해 주세요.";
  return undefined;
}

interface ValidateCheckoutParams {
  form: CheckoutFormData;
  customRequest: string;
  depositorName: string;
  cardInstallment: string;
  agreePrivacy: boolean;
  agreePurchase: boolean;
  addressFromSearch: boolean;
  totalAmount: number;
}

export function validateCheckout({
  form,
  customRequest,
  depositorName,
  cardInstallment,
  agreePrivacy,
  agreePurchase,
  addressFromSearch,
  totalAmount,
}: ValidateCheckoutParams): CheckoutErrors {
  const next: CheckoutErrors = {};

  const ordererNameError = validateName(form.ordererName, "주문자 이름");
  if (ordererNameError) next.ordererName = ordererNameError;

  const ordererPhoneError = validatePhone(form.ordererPhone, "주문자 연락처");
  if (ordererPhoneError) next.ordererPhone = ordererPhoneError;

  const recipientNameError = validateName(form.recipientName, "받는 분 이름");
  if (recipientNameError) next.recipientName = recipientNameError;

  const recipientPhoneError = validatePhone(form.recipientPhone, "받는 분 연락처");
  if (recipientPhoneError) next.recipientPhone = recipientPhoneError;

  const zipError = validateZipCode(form.zipCode);
  if (zipError) next.zipCode = zipError;

  const addressError = validateAddress(form.address);
  if (addressError) next.address = addressError;
  else if (!addressFromSearch) {
    next.address = "주소 검색 버튼으로 주소를 선택해 주세요.";
  }

  const detailError = validateAddressDetail(form.addressDetail);
  if (detailError) next.addressDetail = detailError;

  if (form.deliveryRequest === "직접 입력" && !customRequest.trim()) {
    next.customRequest = "배송 요청사항을 입력해 주세요.";
  } else if (
    form.deliveryRequest === "직접 입력" &&
    customRequest.trim().length > 100
  ) {
    next.customRequest = "배송 요청사항은 100자 이내로 입력해 주세요.";
  }

  if (!form.paymentMethod) {
    next.paymentMethod = "결제 수단을 선택해 주세요.";
  }

  if (form.paymentMethod === "bank") {
    const name = depositorName.trim();
    if (!name) next.depositorName = "입금자명을 입력해 주세요.";
    else if (!NAME_REGEX.test(name)) {
      next.depositorName = "입금자명은 한글/영문 2~20자로 입력해 주세요.";
    }
  }

  if (form.paymentMethod === "card") {
    if (!cardInstallment) {
      next.cardInstallment = "할부 개월을 선택해 주세요.";
    } else if (cardInstallment !== "0" && totalAmount < 50000) {
      next.cardInstallment = "5만원 미만 주문은 일시불만 가능합니다.";
    }
  }

  if (!agreePrivacy) {
    next.agreePrivacy = "개인정보 수집·이용에 동의해 주세요.";
  }
  if (!agreePurchase) {
    next.agreePurchase = "구매 조건 확인 및 결제 진행에 동의해 주세요.";
  }

  return next;
}

export function scrollToFirstError(errors: CheckoutErrors) {
  const order: CheckoutField[] = [
    "ordererName",
    "ordererPhone",
    "recipientName",
    "recipientPhone",
    "zipCode",
    "address",
    "addressDetail",
    "customRequest",
    "paymentMethod",
    "depositorName",
    "cardInstallment",
    "agreePrivacy",
    "agreePurchase",
  ];

  for (const key of order) {
    if (!errors[key]) continue;
    const el = document.querySelector(`[data-field="${key}"]`);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = el.querySelector("input, select, textarea, button");
      if (input instanceof HTMLElement) input.focus();
      break;
    }
  }
}

export function paymentNeedsDeposit(method: PaymentMethod) {
  return method === "bank";
}
