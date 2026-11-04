# api/checkout

Turns the signed-in user's cart into an order.

## `POST /api/checkout`

**Body:** `{ "coupon"?: "MADRAS83", "note"?: "less sugar" }`. Both are optional. The browser sends no prices or totals, so there is nothing to tamper with.

**What it does**

It calls the database function `place_order(p_coupon, p_note)` (see [`supabase/expand.sql`](../../../supabase/README.md)), which:

1. Refuses if the user has no phone or delivery address yet.
2. Locks the products in the cart and refuses if any is hidden or does not have enough stock.
3. Works out the subtotal from the real prices, applies the coupon (percent off, minimum bill, maximum discount) and adds ₹40 delivery below ₹499.
4. Creates the order with a copy of the address, the note and the bill breakdown.
5. Copies the cart into `order_items`, lowers stock, starts the tracker timeline and adds Kaapi Points (1 per ₹10).
6. Empties the cart.

**Responses**

| Status | Body | When |
|---|---|---|
| `201` | `{ "orderId": "uuid" }` | Order recorded |
| `400` | `{ "error": "Only 3 left of Mysore Pak." }` and similar | A rule in `place_order()` stopped the order |
| `401` / `403` / `429` | see [`../README.md`](../README.md) | `guard()` failed |

## Limits

- **No payment.** The order is recorded as cash on delivery. Add Razorpay or Stripe before charging real money.
