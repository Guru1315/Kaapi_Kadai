import { NextResponse } from 'next/server';
import { guard, dbFail } from '@/lib/guard';
import { checkoutInput } from '@/lib/validators';

// Prices, stock, coupon discount and delivery are all worked out inside place_order();
// the browser only names a coupon to try and an optional note for the kitchen.
// This records the order only. Add a payment gateway (Razorpay, Stripe) before charging real money.
export async function POST(req: Request) {
  const g = await guard(req, checkoutInput);
  if (g.res) return g.res;
  const { data, error } = await g.supabase.rpc('place_order', {
    p_coupon: g.body.coupon || null,
    p_note: g.body.note || null,
  });
  if (error) return dbFail(error, 'Cart is empty or order failed.');
  return NextResponse.json({ orderId: data }, { status: 201 });
}
