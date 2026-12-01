export type ProductBadge = "BEST" | "추천" | null;

export type ProductAvailability = "in_stock" | "low" | "seasonal";

export interface Product {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  price: number;
  weight: string;
  image: string;
  badge: ProductBadge;
  /** 재고·시즌 안내 (UI 배지·담기 가능 여부) */
  availability?: ProductAvailability;
  brix: string;
  size: string;
  storage: string;
  shipping: string;
  detailDescription: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  content: string;
  date: string;
  productName: string;
}

export type FaqCategory =
  | "shipping"
  | "order"
  | "return"
  | "storage"
  | "product"
  | "gift"
  | "member";

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  sortOrder: number;
  published: boolean;
}

export type PaymentMethod =
  | "naverpay"
  | "account"
  | "npay_money"
  | "samsungpay"
  | "card"
  | "applepay"
  | "phone"
  | "bank"
  /** @deprecated 과거 주문 호환 */
  | "kakaopay"
  | "tosspay";

export type {
  OrderStatus,
  OrderItemJson,
  OrderRow,
  ReviewRow,
  ProfileRow,
  FaqRow,
} from "./database";

export interface CheckoutFormData {
  ordererName: string;
  ordererPhone: string;
  recipientName: string;
  recipientPhone: string;
  zipCode: string;
  address: string;
  addressDetail: string;
  deliveryRequest: string;
  paymentMethod: PaymentMethod;
}

export interface OrderCompleteInfo {
  orderNumber: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  itemCount: number;
  depositorName?: string;
  cardInstallment?: string;
  couponCode?: string;
  discountAmount?: number;
  isGift?: boolean;
  giftMessage?: string;
  recipientName?: string;
}
