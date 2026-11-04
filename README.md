<a href="https://kaapi-kadai-sail22.vercel.app">
  <img src="docs/banner.svg" alt="Kaapi Kadai: a 1983 Madras coffee shop, online. A spinning brass tumbler over a Madras skyline." width="100%">
</a>

<img src="docs/ticker.svg" alt="Fresh decoction every 30 minutes · Free delivery above ₹499 · Use MADRAS83 for 15% off" width="100%">

<p align="center">
  <a href="https://kaapi-kadai-sail22.vercel.app"><img src="docs/btn-demo.svg" alt="Live demo" width="270"></a>
  &nbsp;
  <a href="https://github.com/Guru1315/Kaapi_Kadai"><img src="docs/btn-code.svg" alt="Source code" width="270"></a>
  &nbsp;
  <a href="#-run-it-on-your-computer"><img src="docs/btn-setup.svg" alt="Run it locally" width="270"></a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black">
  <img alt="three.js" src="https://img.shields.io/badge/three.js-3D-000000?style=for-the-badge&logo=threedotjs&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white">
  <img alt="Zod" src="https://img.shields.io/badge/Zod-validated-3068B7?style=for-the-badge&logo=zod&logoColor=white">
</p>

<h1 align="center">☕ Kaapi Kadai · காப்பி கடை</h1>

<p align="center"><b>A filter-coffee shop from 1983 Madras, rebuilt for the web.</b><br>
Browse the menu, keep favourites, apply a coupon, order, and watch the delivery cycle ride to your door.<br>
The owner runs the whole kadai from a dashboard.</p>

<img src="docs/divider.svg" alt="" width="100%" height="18">

## 🎞️ Take a walk through the kadai

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/screens/hero.jpg" alt="Home: hand-painted signboard, sunset poster hero with a 3D brass tumbler, Madras skyline and a taxi"><br><sub><b>The hero.</b> A hand-painted signboard with chasing bulbs, a sunset poster with a rotating sunburst, the Madras skyline, a black-and-yellow Ambassador taxi, and a real-time <b>3D brass tumbler and davara</b> you can drag to spin.</sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screens/menu.jpg" alt="Menu: chalkboard offers, posters, category tickets and 3D menu cards"><br><sub><b>The menu.</b> Chalkboard offers, film posters, cinema-ticket category tabs, and cards that <b>tilt in 3D</b> and <b>flip over</b> for reviews.</sub></td>
    <td width="50%" valign="top"><img src="docs/screens/bill.jpg" alt="Cart: a typewritten cash bill with coupon, airmail address card and place-order button"><br><sub><b>The cart.</b> A typewritten cash-bill book with live coupon maths, an airmail address card, and an <b>ORDER PLACED</b> rubber stamp.</sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screens/orders.jpg" alt="Orders: cinema ticket stubs with a delivery tracker and status stamps"><br><sub><b>Your orders.</b> Ticket stubs with a status stamp and a delivery cycle riding the tracker.</sub></td>
    <td width="50%" valign="top"><img src="docs/screens/profile.jpg" alt="Profile: Inland Letter Card address form and Kaapi Club punch card"><br><sub><b>Your details.</b> An Inland Letter Card form and a <b>Kaapi Club</b> punch card that stamps itself.</sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screens/owner.jpg" alt="Owner dashboard: stats tiles, 7-day chart, best sellers, orders queue and menu ledger"><br><sub><b>The owner&rsquo;s ledger.</b> Revenue tiles, a 7-day chart, best sellers, reviews, the orders queue, stock and coupons.</sub></td>
    <td width="50%" valign="top"><img src="docs/screens/login.jpg" alt="Login: cinema poster with a rolling shop shutter"><br><sub><b>The door.</b> A cinema-poster login; the shop shutter rolls up as the page opens.</sub><br><br>
      <p align="center"><img src="docs/screens/mobile.jpg" alt="The home page on a phone" width="230"><br><sub>…and it fits in your pocket.</sub></p></td>
  </tr>
</table>

<sub>Screenshots use sample data. The live demo needs an account: sign up with any email, or use Google.</sub>

## ✨ What it does

| | Feature | Who | How |
|---|---|---|---|
| 🔑 | Sign up and log in | Everyone | Email and password, or Google |
| 🛍️ | Browse the menu by category, search, sort | Logged-in users | Products, categories and ratings load from the database |
| ♥ | Favourites | Logged-in users | Saved per user in `wishlist` |
| 🧺 | Cart: add, change quantity, remove | Logged-in users | Each user sees only their own cart |
| 🏷️ | Coupons | Logged-in users | Live codes on the chalkboard; discount worked out in the database |
| 📦 | Place an order | Logged-in users | Checks address and stock, adds ₹40 delivery below ₹499, all inside `place_order()` |
| 🚲 | Track and cancel orders | Logged-in users | Placed → Brewing → On the cycle → Delivered; cancel while still placed |
| ⭐ | Reviews | Customers who bought the item | One review per product, enforced by the database |
| ☕ | Kaapi Points | Logged-in users | 1 point per ₹10, shown on the Kaapi Club card |
| 📊 | Dashboard: revenue, 7-day chart, best sellers, reviews | Owner only | One `admin_stats()` call |
| 👑 | Manage orders, menu, stock, coupons | Owner only | Enforced by database rules, not only by the page |

💳 Orders are recorded as cash on delivery. There is no online payment step yet.

### 🪄 Motion and 3D

| | Where | How it is made |
|---|---|---|
| 🏺 | Spinning brass tumbler and davara, steam, orbiting beans | three.js `LatheGeometry`, a studio environment map, canvas textures; loads after the page, pauses off-screen |
| 🎟️ | Menu cards that tilt and flip | CSS `perspective`, `preserve-3d` and layered `translateZ` depth |
| 🪧 | Chasing signboard bulbs, swaying tin plates, rolling shutter, rubber stamps | CSS keyframes |
| 🚕 | The Madras taxi, the sunburst, the flying tumbler into your cart | CSS and the Web Animations API |
| ♿ | All of it | Switches off with the system "reduce motion" setting; the 3D falls back to a drawing without WebGL |

## 🔄 How a request flows

<img src="docs/architecture.svg" alt="A request goes from the browser through the four checks in the Next.js API to Supabase, where Row Level Security blocks anything that is not yours" width="100%">

🧱 The database is the last line of defence. Even if the app code had a bug, Row Level Security would still block one user from touching another user's data.

## 🧰 Built with

- ⚛️ Next.js 15 and React 19 (frontend and API routes)
- 🗄️ Supabase (Postgres database, login, Row Level Security)
- 🛡️ Zod (input validation)
- 🧊 three.js (the 3D tumbler), plain CSS for everything else
- ▲ Vercel (hosting)

<img src="docs/divider.svg" alt="" width="100%" height="18">

## 💻 Run it on your computer

1. 🆕 Create a free project at supabase.com.
2. 🗄️ In the Supabase SQL Editor, open a new query, paste all of `supabase/schema.sql` and click Run. Run it once only. Then do the same with `supabase/expand.sql` (safe to run again). **Upgrading the live shop?** Run only `expand.sql`; your products, users and orders are kept.
3. 📝 Copy `.env.example` to `.env.local` and fill in the values from Supabase > Project Settings > API:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

4. 🚀 Run `npm install`, then `npm run dev`, then open http://localhost:3000.

> 💡 If the live site asks you to log in to Vercel, turn off Vercel Authentication: Vercel project > Settings > Deployment Protection.

## 👑 Make someone the owner

Sign up first, then run this in a new Supabase SQL query with the sign-up email:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

⚠️ "Success. No rows returned" appears even when nothing changed. To check, run `select * from public.profiles;`. The person must appear with the role `admin`. If the table is empty, the account was created before `schema.sql` ran; insert the profile by hand:

```sql
insert into public.profiles (id, role)
select id, 'admin' from auth.users where email = 'you@example.com'
on conflict (id) do update set role = 'admin';
```

<details>
<summary><b>🔵 Set up Google login</b></summary>

1. In Google Cloud Console, go to APIs & Services > Credentials > Create credentials > OAuth client ID > Web application.
2. Authorized JavaScript origins: your site address (for example `https://kaapi-kadai-sail22.vercel.app`) and `https://YOUR-PROJECT.supabase.co`.
3. Authorized redirect URI: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
4. Copy the client ID and secret into Supabase > Authentication > Sign In / Providers > Google, turn it on and save.
5. In Supabase > Authentication > URL Configuration, set the Site URL to your site address and add `YOUR-SITE/auth/callback` to the redirect URLs.

</details>

<details>
<summary><b>🔐 Security</b></summary>

| # | | Item | Where it lives |
|---|---|---|---|
| 1 | 🔑 | Login required | `app/login/page.tsx`, `middleware.ts` |
| 2 | 🚧 | Users touch only their own data | Row Level Security on every table in `supabase/schema.sql` and `supabase/expand.sql` |
| 3 | 🔒 | Password safety | Supabase Auth hashes passwords |
| 4 | ✅ | Input validation | Zod schemas in `lib/validators.ts`, run by `lib/guard.ts`; CHECK constraints in the database |
| 5 | 💉 | SQL injection | Only the Supabase client and SQL functions are used; no string-built SQL |
| 6 | 🕸️ | XSS | React escapes text; Content-Security-Policy in `next.config.js` |
| 7 | 🌐 | HTTPS | Served over HTTPS by Vercel; HSTS header in `next.config.js` |
| 8 | 🗝️ | Secrets | Kept in environment variables; `.env*` files are git-ignored |
| 9 | 🚦 | Rate limiting | `lib/guard.ts` (30 requests a minute per IP and route) |
| 10 | 🛂 | CSRF / CORS | Same-origin check in `lib/guard.ts`; no CORS headers are sent |
| 11 | 💾 | Backups | Supabase dashboard > Database > Backups (see limits below) |
| 12 | 📦 | Package updates | Run `npm audit` and `npm update` regularly |

</details>

<details>
<summary><b>📁 Project structure</b></summary>

```
app/
  (shop)/         Menu (home), cart, orders, profile and owner pages + the signboard layout
  _components/    3D tumbler, menu cards, bill, tickets, owner panels, SVG art
  api/            Products, cart, checkout, orders, reviews, wishlist, profile, coupons
  auth/           Google and email callback, sign out
  login/          Cinema-poster login and sign-up page
  globals.css     The whole Madras 1983 look and all animations
lib/
  guard.ts        Rate limit, origin check, login check, validation
  supabase.ts     Server-side Supabase client
  viewer.ts       Signed-in user + profile, once per request
  validators.ts   Zod schemas
  types.ts, format.ts   Shared types, ₹ formatting, order-status labels
middleware.ts     Keeps the session fresh, redirects logged-out visitors
public/retro/     Skyline and kolam background art (made by scripts/gen-retro-art.mjs)
supabase/schema.sql   Original tables, security rules, sample products
supabase/expand.sql   Categories, stock, reviews, wishlist, coupons, order tracking, dashboard
docs/             Animated README art (made by scripts/gen-readme-art.mjs) and screenshots
```

</details>

<details>
<summary><b>🚀 Deployment process</b></summary>

This is how the live site was set up.

1. 🗄️ **Database.** A Supabase project named `kaapi-kadai` was created (Mumbai region) and `supabase/schema.sql` was applied.
2. ▲ **Hosting project.** A Vercel project named `kaapi-kadai` was created with the Next.js framework.
3. 🔧 **Environment variables.** Three variables were added in Vercel for production, preview and development:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL`, set to `https://kaapi-kadai-sail22.vercel.app`
4. 🏗️ **Deploy.** The project files were deployed to production. The first builds failed on a TypeScript error in the cookie handlers of `lib/supabase.ts` and `middleware.ts`. Typing the `setAll` parameter fixed it.
5. 🔵 **Login settings.** Google was enabled in Supabase and the redirect URLs were set (see "Set up Google login").

**Deploy your own copy or redeploy**

1. Push this folder to a GitHub repository.
2. In Vercel, click Add New > Project, import the repository and keep the Next.js settings.
3. Add the three environment variables above.
4. Set `NEXT_PUBLIC_SITE_URL` to the exact address Vercel gives you, with no trailing slash.
5. Click Deploy. After that, every push to `main` deploys automatically.

📍 Use the address in `NEXT_PUBLIC_SITE_URL` when you open the site. The app blocks changes made from any other address, such as `kaapi-kadai.vercel.app`, with "Request blocked: wrong origin".

</details>

<details>
<summary><b>⚠️ Known limits</b></summary>

- 💳 **No payments.** Add Razorpay or Stripe before charging real money.
- 🚦 **Rate limiting resets** when the server restarts or when Vercel runs a second instance. For strict limits, switch `lib/guard.ts` to Upstash Redis (`@upstash/ratelimit`).
- 💾 **Backups.** The free Supabase plan has no daily backups. Use the Pro plan or schedule `pg_dump`.
- 📧 **Email sending.** Supabase's built-in email sender is rate limited. Set up your own SMTP for production.
- 🧪 **Testing.** The database rules and functions in `expand.sql` were tested against Postgres (checkout maths, stock, coupons, cancellations, reviews, owner-only access). The pages were checked with sample data. A full sign-up-to-delivery run against a real Supabase project has not been done yet.

</details>

<details>
<summary><b>🧯 Troubleshooting</b></summary>

| Message | Cause and fix |
|---|---|
| `Unsupported provider: provider is not enabled` | Google is off in Supabase > Authentication > Providers. Turn it on. |
| `redirect_uri_mismatch` | The redirect URI in Google differs from `https://YOUR-PROJECT.supabase.co/auth/v1/callback`. Paste it exactly. |
| `relation "profiles" already exists` | `schema.sql` was already run. Do not run it again. |
| `Request blocked: wrong origin` | You opened the site from an address other than `NEXT_PUBLIC_SITE_URL`. |
| Site asks for a Vercel login | Turn off Vercel Authentication in Deployment Protection. |
| No "Owner" plate in the nav after logging in | Your account is not an owner. See "Make someone the owner". |
| Yellow notice "run supabase/expand.sql" | The upgrade has not been applied yet. Run `expand.sql` in the SQL Editor. |
| "Add your phone and delivery address first" | Fill in the Profile page before placing an order. |

</details>

<details>
<summary><b>🎨 Changing the README art</b></summary>

Everything in `docs/*.svg` is drawn from code, so it stays tiny and animates on GitHub without any JavaScript. Edit `scripts/gen-readme-art.mjs` and run:

```bash
node scripts/gen-readme-art.mjs
```

</details>

<br>
<p align="center"><sub>Made with fresh decoction in Madras · 1983 – today · <a href="https://kaapi-kadai-sail22.vercel.app">kaapi-kadai-sail22.vercel.app</a></sub></p>
