import { z } from 'zod';

// Every API route parses its input with one of these. Unknown fields are rejected.
import { ART_KINDS } from './types';
export { ART_KINDS };
export const ORDER_STATUSES = ['placed', 'brewing', 'out_for_delivery', 'delivered', 'cancelled'] as const;

const optText = (max: number) =>
  z.string().trim().max(max).transform((s) => (s.length ? s : null)).nullable().optional();

export const productInput = z.object({
  name: z.string().trim().min(1).max(60),
  unit: z.string().trim().min(1).max(30),
  price_inr: z.number().int().min(1).max(100000),
  category: z.string().regex(/^[a-z-]{2,30}$/).nullable().optional(),
  tamil_name: optText(60),
  description: optText(400),
  stock: z.number().int().min(0).max(100000).optional(),
  art: z.enum(ART_KINDS).optional(),
  tag: optText(20),
  is_active: z.boolean().optional(),
}).strict();

export const productPatch = productInput.partial().strict();

export const cartAdd = z.object({
  product_id: z.string().uuid(),
}).strict();

export const cartQty = z.object({
  qty: z.number().int().min(1).max(20),
}).strict();

export const checkoutInput = z.object({
  coupon: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{0,16}$/).optional(),
  note: z.string().trim().max(200).optional(),
}).strict();

export const profileInput = z.object({
  full_name: z.string().trim().min(1).max(80),
  phone: z.string().trim().regex(/^[0-9+ -]{7,16}$/, 'Phone looks wrong'),
  address: z.string().trim().min(5).max(300),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, 'Pincode is 6 digits'),
}).strict();

export const reviewInput = z.object({
  product_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(300).optional(),
}).strict();

export const orderStatusInput = z.object({
  status: z.enum(ORDER_STATUSES),
}).strict();

export const couponInput = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,16}$/),
  description: optText(80),
  percent_off: z.number().int().min(1).max(90),
  min_order_inr: z.number().int().min(0).max(100000),
  max_discount_inr: z.number().int().min(1).max(100000),
}).strict();

export const couponPatch = z.object({ active: z.boolean() }).strict();

export const idParam = z.string().uuid();
export const codeParam = z.string().regex(/^[A-Z0-9]{3,16}$/);
