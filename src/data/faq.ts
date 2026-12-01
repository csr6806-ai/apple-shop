import type { FaqCategory, FaqItem } from "@/types";

export const FAQ_CATEGORIES: { id: FaqCategory | "all"; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "shipping", label: "배송" },
  { id: "order", label: "결제·주문" },
  { id: "return", label: "교환·환불" },
  { id: "storage", label: "보관·섭취" },
  { id: "product", label: "상품·당도" },
  { id: "gift", label: "선물" },
  { id: "member", label: "회원·혜택" },
];

/** 정적 시드 — DB에 FAQ가 없거나 연결 전에도 노출 */
export const faqItems: FaqItem[] = [
  {
    id: "shipping-time",
    category: "shipping",
    question: "배송은 얼마나 걸리나요?",
    answer:
      "평일 오후 2시 이전 결제·입금 확인 건은 당일 수확 후 당일 발송을 원칙으로 합니다. 보통 주문 후 2~3일(최장 영업일 기준 7일 이내)에 받아보실 수 있으며, 주말·공휴일 전날은 익영업일 발송될 수 있습니다.",
    sortOrder: 10,
    published: true,
  },
  {
    id: "shipping-fee",
    category: "shipping",
    question: "배송비는 얼마인가요? 무료배송 기준이 있나요?",
    answer:
      "기본 배송비는 3,500원입니다. 상품 금액 합계 50,000원 이상이면 무료배송이 적용됩니다. 장바구니에서 무료배송까지 남은 금액을 바로 확인할 수 있습니다.",
    sortOrder: 20,
    published: true,
  },
  {
    id: "shipping-island",
    category: "shipping",
    question: "제주·도서산간도 배송되나요?",
    answer:
      "전국 배송이 가능합니다. 다만 제주·도서산간은 택배사 사정에 따라 1~2일 추가되거나 추가 운임이 발생할 수 있습니다. 주문 전 고객센터(1588-0000)로 주소지를 알려 주시면 안내해 드립니다.",
    sortOrder: 30,
    published: true,
  },
  {
    id: "shipping-track",
    category: "shipping",
    question: "배송 조회는 어디서 하나요?",
    answer:
      "회원은 마이페이지에서 주문 상태·송장번호를 확인할 수 있습니다. 비회원은 주문조회 메뉴에서 주문번호와 주문자 연락처로 조회하세요. 송장이 등록되면 택배사 추적이 가능합니다.",
    sortOrder: 40,
    published: true,
  },
  {
    id: "shipping-hope-date",
    category: "shipping",
    question: "희망 배송일을 지정할 수 있나요?",
    answer:
      "신선 농산물 특성상 정확한 지정일 배송은 어렵습니다. 배송 요청사항에 희망일을 남겨 주시면 가능한 범위에서 맞춰 드리며, 명절·성수기에는 여유 있게(3일 이상) 잡아 주시는 것을 권장합니다.",
    sortOrder: 50,
    published: true,
  },
  {
    id: "order-guest",
    category: "order",
    question: "비회원도 주문할 수 있나요?",
    answer:
      "네. 로그인 없이 바로 구매할 수 있습니다. 비회원은 주문 완료 화면의 주문번호와 연락처를 꼭 메모해 두시고, 주문조회에서 배송 상태를 확인하세요. 카카오·네이버로 간편 가입하면 마이페이지에서 더 편리합니다.",
    sortOrder: 60,
    published: true,
  },
  {
    id: "order-payment",
    category: "order",
    question: "어떤 결제 수단을 사용할 수 있나요?",
    answer:
      "카카오페이·네이버페이·토스페이·삼성페이 등 간편결제와 신용/체크카드, 휴대폰 결제, 무통장입금을 지원합니다. 무통장입금은 입금자명을 주문자 성함과 동일하게 해 주시면 빠른 확인이 가능합니다.",
    sortOrder: 70,
    published: true,
  },
  {
    id: "order-bank",
    category: "order",
    question: "무통장입금 후 입금 확인은 얼마나 걸리나요?",
    answer:
      "평일 영업시간 내 입금하시면 보통 1시간 이내 확인합니다. 주말·공휴일 입금 건은 익영업일에 순차 확인됩니다. 입금 후 장시간 상태가 ‘입금대기’이면 입금자명·금액과 함께 고객센터로 문의해 주세요.",
    sortOrder: 80,
    published: true,
  },
  {
    id: "order-cancel",
    category: "order",
    question: "주문 취소·변경은 언제까지 가능한가요?",
    answer:
      "발송 준비 전(보통 당일 오후 발송 마감 전)에는 고객센터로 연락 주시면 취소·배송지 변경이 가능합니다. 이미 출고된 뒤에는 수령 후 파손·하자 기준으로만 교환·환불이 진행됩니다.",
    sortOrder: 90,
    published: true,
  },
  {
    id: "order-coupon",
    category: "order",
    question: "쿠폰은 어떻게 사용하나요?",
    answer:
      "주문서 작성 화면에서 쿠폰 코드를 입력·적용하면 됩니다. 상품 금액·배송비 할인 조건은 쿠폰마다 다르며, 최소 주문금액·중복 사용 제한이 있을 수 있습니다. 적용 실패 메시지가 뜨면 조건을 확인해 주세요.",
    sortOrder: 100,
    published: true,
  },
  {
    id: "return-damage",
    category: "return",
    question: "파손되었을 때 교환·환불은 어떻게 되나요?",
    answer:
      "100% 파손 보상제를 운영합니다. 수령 후 24시간 이내에 파손된 사과 사진과 주문번호를 고객센터(1588-0000) 또는 카카오톡 채널(부부워커사과)로 보내주세요. 확인 후 동일 상품 재발송 또는 부분 환불로 처리합니다.",
    sortOrder: 110,
    published: true,
  },
  {
    id: "return-fresh",
    category: "return",
    question: "단순 변심으로도 반품이 되나요?",
    answer:
      "신선식품·농산물은 상품 가치 하락으로 재판매가 어려워, 단순 변심·주문 착오·수취인 연락 부재에 의한 교환·반품은 어렵습니다. 품질·오배송·파손 문제는 수령 후 빠르게 사진과 함께 문의해 주시면 책임지고 처리합니다.",
    sortOrder: 120,
    published: true,
  },
  {
    id: "return-wrong",
    category: "return",
    question: "주문과 다른 상품이 왔어요.",
    answer:
      "오배송이 확인되면 판매자 부담으로 재배송 또는 환불해 드립니다. 수령 후 1~2일 이내 상품 전체가 보이도록 사진을 찍어 주문번호와 함께 카카오톡 채널로 보내 주세요. 임의로 반송하시기 전에 상담을 먼저 부탁드립니다.",
    sortOrder: 130,
    published: true,
  },
  {
    id: "storage-how",
    category: "storage",
    question: "사과는 어떻게 보관해야 하나요?",
    answer:
      "직사광선을 피하고 서늘한 곳 또는 냉장고 4℃ 내외에서 보관하면 맛과 향이 오래 유지됩니다. 냉장 시 약 2~3주, 서늘한 실온에서는 1~2주 정도 신선하게 드실 수 있습니다. 다른 과일과 함께 두면 숙성이 빨라질 수 있으니 따로 보관하세요.",
    sortOrder: 140,
    published: true,
  },
  {
    id: "storage-wash",
    category: "storage",
    question: "사과 세척은 어떻게 하면 되나요?",
    answer:
      "흐르는 물에 부드럽게 문질러 씻어 주세요. 껍질째 드실 때는 베이킹소다를 살짝 푼 물에 1~2분 담근 뒤 헹구시면 더 안심입니다. 식초나 강한 세제는 필요하지 않습니다. 씻은 사과는 물기를 닦아 바로 드시거나 냉장 보관하세요.",
    sortOrder: 150,
    published: true,
  },
  {
    id: "storage-eat",
    category: "storage",
    question: "수령 후 얼마나 빨리 먹어야 하나요?",
    answer:
      "신선식품이므로 가급적 빠르게 드시는 것을 권장합니다. 바로 드시지 않을 분은 냉장 보관하시고, 무르거나 상처가 난 과실은 먼저 섭취해 주세요. 소비기한은 별도 표기하지 않으며 보관 상태에 따라 달라집니다.",
    sortOrder: 160,
    published: true,
  },
  {
    id: "product-brix",
    category: "product",
    question: "당도는 어떻게 보장하나요?",
    answer:
      "출고 전 비파괴 당도 선별기를 통과한 사과만 보냅니다. 정품·선물세트는 품종별 기준(부사 15Brix 이상 등)을 적용하며, 기준 미달은 가정용·가공용으로 분류합니다. 청송 고랭지 재배로 육질이 단단하고 당도가 높은 편입니다.",
    sortOrder: 170,
    published: true,
  },
  {
    id: "product-grade",
    category: "product",
    question: "정품·가정용·선물세트 차이는 무엇인가요?",
    answer:
      "정품은 색택·크기·당도 기준을 충족한 상품, 가정용은 맛은 좋지만 외관·크기 편차가 있는 실속형, 선물세트는 엄선 대과에 고급 포장(황금보자기·리본 등)을 더한 구성입니다. 용도에 맞게 골라 주세요.",
    sortOrder: 180,
    published: true,
  },
  {
    id: "product-origin",
    category: "product",
    question: "원산지와 품종은 어떻게 되나요?",
    answer:
      "원산지는 경북 청송이며, 부부워커 과수원(해발 약 400m)에서 수확합니다. 대표 품종은 부사(후지) 계열이며, 시즌·구성에 따라 상세 페이지에 표기된 품종·중량을 확인해 주세요.",
    sortOrder: 190,
    published: true,
  },
  {
    id: "product-weight",
    category: "product",
    question: "박스 중량·과수에 오차가 있을 수 있나요?",
    answer:
      "농산물 특성상 과실 크기·수분에 따라 표기 중량 대비 소폭 오차가 있을 수 있습니다. 과수(개수)는 크기 등급에 따라 달라질 수 있으며, 상품명에 안내된 구성(예: 5kg, 12과 내외)을 기준으로 담습니다.",
    sortOrder: 200,
    published: true,
  },
  {
    id: "gift-card",
    category: "gift",
    question: "선물 메시지 카드를 넣을 수 있나요?",
    answer:
      "네. 체크아웃에서 ‘선물 주문’을 켜거나 선물추천 페이지의 ‘선물로 주문’으로 들어오시면 메시지 카드 문구를 작성할 수 있습니다. 카드는 최대 80자 내외로 동봉되며, 가격표·영수증은 넣지 않습니다.",
    sortOrder: 210,
    published: true,
  },
  {
    id: "gift-receipt",
    category: "gift",
    question: "선물 받는 분에게 가격이 보이나요?",
    answer:
      "선물 주문으로 접수된 건은 가격표·영수증을 동봉하지 않고 선물 박스로 포장합니다. 결제 내역은 주문자에게만 안내됩니다.",
    sortOrder: 220,
    published: true,
  },
  {
    id: "member-benefit",
    category: "member",
    question: "회원 가입하면 어떤 점이 좋나요?",
    answer:
      "마이페이지에서 주문·배송 조회, 배송지·연락처 수정, 비밀번호 변경이 가능합니다. 카카오·네이버 로그인으로 간편 가입할 수 있고, 찜·쿠폰·재주문도 더 편리하게 이용할 수 있습니다.",
    sortOrder: 230,
    published: true,
  },
  {
    id: "member-wishlist",
    category: "member",
    question: "찜한 상품은 어디에 저장되나요?",
    answer:
      "하트(찜) 한 상품은 찜 목록 메뉴에서 확인할 수 있습니다. 브라우저에 저장되므로 같은 기기에서 이어 보실 수 있으며, 장바구니와 별도로 관리됩니다.",
    sortOrder: 240,
    published: true,
  },
  {
    id: "member-hours",
    category: "member",
    question: "고객센터 운영 시간은 어떻게 되나요?",
    answer:
      "전화 1588-0000, 평일 09:00~18:00(점심 12:00~13:00)입니다. 주말·공휴일은 휴무이며, 카카오톡 채널 ‘부부워커사과’로도 문의하실 수 있습니다. 파손·교환 문의는 사진과 주문번호를 함께 보내 주세요.",
    sortOrder: 250,
    published: true,
  },
];

export function getFaqCategoryLabel(category: FaqCategory): string {
  return FAQ_CATEGORIES.find((c) => c.id === category)?.label ?? category;
}
