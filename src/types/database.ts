export type OrderStatus = "입금대기" | "결제완료" | "배송중" | "배송완료";

export type PaymentMethodDb =
  | "naverpay"
  | "account"
  | "npay_money"
  | "samsungpay"
  | "card"
  | "applepay"
  | "phone"
  | "bank"
  | "kakaopay"
  | "tosspay";

export interface OrderItemJson {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  orderer_name: string;
  orderer_phone: string;
  recipient_name: string;
  recipient_phone: string;
  zip_code: string;
  address: string;
  address_detail: string | null;
  delivery_memo: string | null;
  items: OrderItemJson[];
  total_amount: number;
  payment_method: PaymentMethodDb;
  status: OrderStatus;
  tracking_number: string | null;
  created_at: string;
}

export interface ReviewRow {
  id: string;
  author_name: string;
  rating: number;
  content: string;
  product_name: string;
  created_at: string;
}

export type FaqCategoryDb =
  | "shipping"
  | "order"
  | "return"
  | "storage"
  | "product"
  | "gift"
  | "member";

export interface FaqRow {
  id: string;
  category: FaqCategoryDb;
  question: string;
  answer: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileRow {
  id: string;
  email: string | null;
  login_id: string | null;
  name: string | null;
  phone: string | null;
  provider: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Database {
  public: {
    Tables: {
      orders: {
        Row: OrderRow;
        Insert: Omit<OrderRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
          tracking_number?: string | null;
          address_detail?: string | null;
          delivery_memo?: string | null;
          status?: OrderStatus;
        };
        Update: Partial<OrderRow>;
      };
      reviews: {
        Row: ReviewRow;
        Insert: Omit<ReviewRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<ReviewRow>;
      };
      faqs: {
        Row: FaqRow;
        Insert: Omit<FaqRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          published?: boolean;
          sort_order?: number;
        };
        Update: Partial<FaqRow>;
      };
    };
  };
}
