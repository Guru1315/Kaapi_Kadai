# lib

Shared server code used by the API routes and pages.

| File | Purpose |
|---|---|
| `guard.ts` | Checks every API request: rate limit, same-origin, login, input validation |
| `supabase.ts` | Creates the server-side Supabase client |
| `validators.ts` | Zod schemas for request input |
| `viewer.ts` | `getViewer()`: the signed-in user and profile, fetched once per request (falls back gracefully before `expand.sql`) |
| `types.ts` | Shared TypeScript types for products, orders, coupons, stats |
| `format.ts` | `rs()` rupee formatting, order-status labels in English and Tamil, delivery constants |

## guard.ts

`guard(req, schema?)` returns either `{ res }` (a ready-made error response to return straight away) or `{ supabase, user, body }` when everything passed. With a schema, TypeScript knows `body` is the parsed type.

`dbFail(error, fallback)` turns a database error into a response: messages raised on purpose in SQL (`P0001`) are shown to the customer, anything else becomes the generic `fallback`.

Typical use in a route:

```ts
const g = await guard(req, productInput);
if (g.res) return g.res;
// g.supabase, g.user and g.body are now safe to use
```

| Check | Detail |
|---|---|
| Rate limit | 30 requests per minute for each IP and path, kept in memory |
| Same origin | On non-`GET` requests the `Origin` header must equal the origin of `NEXT_PUBLIC_SITE_URL` (defaults to `http://localhost:3000`) |
| Login | Uses `supabase.auth.getUser()`; no user means `401` |
| Validation | Parses the JSON body with the given Zod schema; failure means `400` |

The rate limiter lives in one server instance's memory, so it resets on restart and is not shared when Vercel runs more than one instance. For strict limits, switch to Upstash Redis (`@upstash/ratelimit`), as the comment in the file suggests.

## supabase.ts

`serverClient()` builds a Supabase client from the request cookies. It acts as the signed-in user, so Row Level Security applies to every query. Setting cookies can fail in some server contexts, so that step is wrapped in a `try/catch`.

## validators.ts

| Schema | Used for |
|---|---|
| `productInput`, `productPatch` | Adding and editing products (name, Tamil name, pack, price, stock, category, picture, tag, description, on/off) |
| `cartAdd`, `cartQty` | Adding to cart, changing quantity (1-20); `cartAdd` also toggles favourites |
| `checkoutInput` | Optional coupon code and kitchen note |
| `profileInput` | Name, phone, address, 6-digit pincode |
| `reviewInput` | 1-5 stars and an optional comment up to 300 chars |
| `orderStatusInput` | Owner's status change |
| `couponInput`, `couponPatch` | Owner's coupons |
| `idParam`, `codeParam` | Ids and coupon codes in URLs |

The object schemas are `.strict()`, so extra fields are rejected. The database has matching CHECK constraints, so bad data is stopped twice.
