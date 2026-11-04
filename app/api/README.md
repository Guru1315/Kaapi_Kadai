# api

The server routes the pages call. All of them are protected the same way.

## What every route does first

Each route starts with `guard()` from [`lib/guard.ts`](../../lib/README.md), which checks these in order and stops at the first failure:

| Check | Fails with |
|---|---|
| Rate limit: 30 requests a minute per IP and route | `429` Too many requests |
| Same-origin check on anything that is not `GET` | `403` Request blocked: wrong origin |
| User must be logged in | `401` Please log in |
| Body must match the route's Zod schema (when it has one) | `400` Invalid input |

Only after that does the route touch the database, and it does so as the signed-in user, so Row Level Security still applies. Messages raised on purpose inside SQL functions (like "only 3 left of Mysore Pak") are passed to the page. Other database errors stay generic.

## Routes

| Route | Method | Body | What it does |
|---|---|---|---|
| `/api/products` | `POST` | `productInput` | Owner adds a product |
| `/api/products/{id}` | `PATCH` | any part of `productInput` | Owner edits price, stock, picture, hides it… |
| `/api/products/{id}` | `DELETE` | none | Owner deletes a product |
| `/api/cart` | `POST` | `{ product_id }` | Add one to the cart (max 20) |
| `/api/cart/{product_id}` | `PATCH` | `{ qty }` | Change quantity |
| `/api/cart/{product_id}` | `DELETE` | none | Remove from cart |
| [`/api/checkout`](checkout/) | `POST` | `{ coupon?, note? }` | Turn the cart into an order |
| `/api/orders/{id}` | `PATCH` | `{ status }` | Owner moves an order along the tracker, or cancels it |
| `/api/orders/{id}/cancel` | `POST` | none | Customer cancels their own order while it is still `placed` |
| `/api/wishlist` | `POST` | `{ product_id }` | Toggle a favourite |
| `/api/reviews` | `POST` | `{ product_id, rating, comment? }` | Add or update your review. Only for things you have bought |
| `/api/profile` | `PATCH` | `{ full_name, phone, address, pincode }` | Save delivery details |
| `/api/coupons` | `POST` | `couponInput` | Owner adds a coupon |
| `/api/coupons/{code}` | `PATCH` | `{ active }` | Owner switches a coupon on or off |

The schemas are in [`lib/validators.ts`](../../lib/validators.ts). Owner-only routes are enforced by the database (RLS policies or `is_admin()` inside functions), not only by this code.
