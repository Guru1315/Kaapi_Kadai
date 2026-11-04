# supabase

Two files, run in order in the Supabase dashboard (SQL Editor > New query > paste > Run):

1. **`schema.sql`**: the original tables, security rules and four sample products. Run it **once**. Running it twice fails with `relation "profiles" already exists`.
2. **`expand.sql`**: the "Madras 1983" upgrade. Run it after `schema.sql`. It only adds things and keeps existing data, and running it again is safe.

Already have a live shop? Only run `expand.sql`.

## Tables

| Table | Holds | Notable rules |
|---|---|---|
| `profiles` | One row per user: `role`, name, phone, address, pincode, `kaapi_points` | Users can update only name, phone, address and pincode (column grants), never role or points |
| `categories` | Menu sections: Kaapi Podi, Pathiram, Tiffin Box, Inippu | Readable by everyone logged in |
| `products` | What the shop sells, plus Tamil name, description, category, `stock`, `is_active`, `art`, `tag` | Owner-only writes |
| `cart_items` | A user's cart lines | One row per user and product; `qty` 1-20 |
| `orders` | A placed order: `status`, subtotal, discount, delivery, coupon, note, address snapshot, points | Created only by `place_order()` |
| `order_items` | The lines of an order, with `product_id` | Stores name and price at the time of purchase |
| `order_events` | Status history that drives the tracker | Written only by the functions |
| `reviews` | 1-5 stars and a comment, one per user and product | You can only review what you have bought; the author name is filled in by a trigger |
| `wishlist` | Favourites | Each user sees only their own |
| `coupons` | Discount codes for the chalkboard | Customers see only live ones; owner manages all |

There is also a view, `product_ratings`, with the average and count of reviews per product.

## Functions

| Name | What it does |
|---|---|
| `handle_new_user()` | Creates a `customer` profile for every sign-up, with the Google name if there is one |
| `is_admin()` | True when the current user's role is `admin` |
| `place_order(p_coupon, p_note)` | Checkout. Checks address and stock (with row locks), applies the coupon, adds delivery, records the order, lowers stock, adds points, empties the cart |
| `cancel_order(p_order)` | Customer cancels while the order is still `placed`. Stock and points go back |
| `set_order_status(p_order, p_status)` | Owner only. `placed → brewing → out_for_delivery → delivered`, or `cancelled` |
| `admin_stats()` | Owner only. Revenue, today's sales, waiting orders, customers, low stock, the last 7 days, best sellers, recent reviews |
| `has_bought(p_product)` | Used by the review policy |

## Sample data

`schema.sql` adds four products. `expand.sql` fills in their new details and adds eight more (Kumbakonam Degree Blend, Plantation A, Brass Kaapi Kettle, Kai Murukku, Ribbon Pakoda, Thattai, Mysore Pak, Kaapi Gift Box) plus two coupons: `MADRAS83` (15% off above ₹300, up to ₹150) and `DEGREE10` (10% off, up to ₹100).

## Making someone the owner

Sign up first, then run the `update public.profiles set role = 'admin' ...` query from the main [README](../README.md#-make-someone-the-owner).
