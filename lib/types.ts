export const ART_KINDS = ['tumbler', 'filter', 'powder', 'davara', 'murukku', 'sweet', 'kettle', 'gift'] as const;
export type Art = (typeof ART_KINDS)[number];
export type OrderStatus = 'placed' | 'brewing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export type Category = { slug: string; name: string; tamil_name: string | null; blurb: string | null; sort: number };

export type Product = {
  id: string;
  name: string;
  unit: string;
  price_inr: number;
  category: string | null;
  tamil_name: string | null;
  description: string | null;
  stock: number;
  is_active: boolean;
  art: Art;
  tag: string | null;
};

export type Rating = { product_id: string; avg_rating: number; review_count: number };
export type Review = { id: string; product_id: string; author_name: string | null; rating: number; comment: string | null; created_at: string; user_id: string };
export type CartLine = { product_id: string; qty: number };

export type OrderItem = { name: string; price_inr: number; qty: number; product_id: string | null };
export type OrderEvent = { status: OrderStatus; created_at: string };
export type Order = {
  id: string;
  user_id?: string;
  total_inr: number;
  subtotal_inr: number | null;
  discount_inr: number;
  delivery_inr: number;
  coupon_code: string | null;
  note: string | null;
  status: OrderStatus;
  ship_name: string | null;
  ship_phone: string | null;
  ship_address: string | null;
  points_earned: number;
  created_at: string;
  order_items: OrderItem[];
  order_events?: OrderEvent[];
};

export type Coupon = {
  code: string;
  description: string | null;
  percent_off: number;
  min_order_inr: number;
  max_discount_inr: number;
  active: boolean;
  expires_at: string | null;
};

export type Profile = {
  id: string;
  role: 'customer' | 'admin';
  full_name: string | null;
  phone: string | null;
  address: string | null;
  pincode: string | null;
  kaapi_points: number;
};

export type AdminStats = {
  revenue_total: number;
  revenue_today: number;
  orders_today: number;
  orders_pending: number;
  customers: number;
  low_stock: number;
  avg_rating: number | null;
  last7: { day: string; total: number }[];
  best_sellers: { name: string; qty: number; revenue: number }[];
  recent_reviews: { author_name: string | null; rating: number; comment: string | null; created_at: string; product: string }[];
};
