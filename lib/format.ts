import type { OrderStatus } from './types';

export const rs = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export const STATUS_STEPS: OrderStatus[] = ['placed', 'brewing', 'out_for_delivery', 'delivered'];

export const STATUS_LABEL: Record<OrderStatus, { en: string; ta: string }> = {
  placed:           { en: 'Order placed',      ta: 'ஆர்டர் ஆனது' },
  brewing:          { en: 'Brewing',           ta: 'தயாராகிறது' },
  out_for_delivery: { en: 'On the cycle',      ta: 'வழியில்' },
  delivered:        { en: 'Delivered',         ta: 'வந்தாச்சு' },
  cancelled:        { en: 'Cancelled',         ta: 'ரத்து' },
};

export const shortId = (id: string) => '#' + id.slice(0, 6).toUpperCase();

export const dateIN = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export const timeIN = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

/** Free delivery threshold, kept in step with place_order() in supabase/expand.sql. */
export const FREE_DELIVERY_FROM = 499;
export const DELIVERY_FEE = 40;
