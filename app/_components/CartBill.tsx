'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type { Coupon, Product, Profile } from '@/lib/types';
import { DELIVERY_FEE, FREE_DELIVERY_FROM, rs } from '@/lib/format';
import Art from './Art';
import { useCall } from './useCall';
import { Cup } from './Icons';

type Item = { qty: number; product: Product };

// The cart, typed up as an old cash-bill-book page. The numbers here are a preview;
// the database works out the real bill in place_order().
export default function CartBill({ items, coupons, profile }: { items: Item[]; coupons: Coupon[]; profile: Profile | null }) {
  const router = useRouter();
  const { call, busy } = useCall();
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const [stamped, setStamped] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.qty * i.product.price_inr, 0);
  const coupon = useMemo(() => coupons.find((c) => c.code === code.trim().toUpperCase()) ?? null, [coupons, code]);
  const couponProblem = code.trim() && !coupon ? 'Not a valid code' : coupon && subtotal < coupon.min_order_inr ? `Needs a ${rs(coupon.min_order_inr)} bill` : '';
  const discount = coupon && !couponProblem ? Math.min(Math.floor((subtotal * coupon.percent_off) / 100), coupon.max_discount_inr) : 0;
  const delivery = subtotal - discount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  const hasAddress = !!(profile?.address && profile?.phone);
  const billNo = useMemo(() => String(1000 + (subtotal % 9000)).padStart(4, '0'), [subtotal]);

  if (items.length === 0 && !stamped) {
    return (
      <div className="bill bill-empty">
        <Art kind="tumbler" className="empty-art" />
        <p>Your bill is empty. The decoction is waiting.</p>
        <Link href="/#menu" className="btn btn-red">Go to the menu</Link>
      </div>
    );
  }

  async function placeOrder() {
    const res = await call<{ orderId: string }>('/api/checkout', 'POST', { coupon: coupon && !couponProblem ? coupon.code : undefined, note: note.trim() || undefined }, { refresh: false });
    if (!res) return;
    setStamped(true);
    setTimeout(() => router.push(`/orders?new=${res.orderId}`), 1700);
  }

  return (
    <div className="bill-layout">
      <div className={`bill ${stamped ? 'is-stamped' : ''}`}>
        <div className="bill-head">
          <b>KAAPI KADAI</b>
          <span>காப்பி கடை · Mylapore, Madras-4 · Ph: 7 1983</span>
          <div className="bill-meta"><span>CASH BILL</span><span>No. {billNo}</span><span>{new Date().toLocaleDateString('en-IN')}</span></div>
        </div>

        <table className="bill-table">
          <thead>
            <tr><th>Item</th><th>Qty</th><th className="num">Amount</th></tr>
          </thead>
          <tbody>
            {items.map(({ product: p, qty }) => (
              <tr key={p.id}>
                <td>
                  {p.name}
                  <small> · {p.unit} @ {rs(p.price_inr)}</small>
                  {p.stock < qty && <small className="warn"> · only {p.stock} left</small>}
                </td>
                <td>
                  <span className="qty">
                    <button type="button" aria-label={`One less ${p.name}`} disabled={qty <= 1 || busy !== null} onClick={() => call(`/api/cart/${p.id}`, 'PATCH', { qty: qty - 1 })}>−</button>
                    <b>{qty}</b>
                    <button type="button" aria-label={`One more ${p.name}`} disabled={qty >= 20 || busy !== null} onClick={() => call(`/api/cart/${p.id}`, 'PATCH', { qty: qty + 1 })}>+</button>
                    <button type="button" className="x" aria-label={`Remove ${p.name}`} disabled={busy !== null} onClick={() => call(`/api/cart/${p.id}`, 'DELETE', undefined, { ok: `${p.name} removed` })}>✕</button>
                  </span>
                </td>
                <td className="num">{rs(p.price_inr * qty)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={2}>Sub total</td><td className="num">{rs(subtotal)}</td></tr>
            {discount > 0 && <tr className="green"><td colSpan={2}>Coupon {coupon?.code}</td><td className="num">− {rs(discount)}</td></tr>}
            <tr>
              <td colSpan={2}>Delivery {delivery === 0 ? <small>(free above {rs(FREE_DELIVERY_FROM)})</small> : <small>(add {rs(FREE_DELIVERY_FROM - (subtotal - discount))} more for free)</small>}</td>
              <td className="num">{delivery ? rs(delivery) : 'FREE'}</td>
            </tr>
            <tr className="grand"><td colSpan={2}>TOTAL</td><td className="num">{rs(total)}</td></tr>
          </tfoot>
        </table>
        <p className="bill-points">You will earn <b>{Math.floor(total / 10)}</b> Kaapi Points <Cup /></p>
        <p className="bill-thanks">Nandri! Visit again.</p>
        <div className="rubber-stamp" aria-hidden={!stamped}>
          <span>ORDER PLACED</span>
          <small>ஆர்டர் ஆனது ✓</small>
        </div>
      </div>

      <aside className="bill-side">
        <div className="side-card">
          <label className="field">
            <span>Coupon code</span>
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="MADRAS83" maxLength={16} />
          </label>
          {couponProblem ? <p className="err small">{couponProblem}</p> : coupon ? <p className="ok small">✓ {coupon.description ?? `${coupon.percent_off}% off`}</p> : null}
          {coupons.length > 0 && (
            <div className="coupon-pills">
              {coupons.map((c) => (
                <button type="button" key={c.code} className="pill" onClick={() => setCode(c.code)}>{c.code}</button>
              ))}
            </div>
          )}
        </div>

        <div className="postcard">
          <div className="postcard-stamp" aria-hidden="true">₹1</div>
          <b className="small-caps">Deliver to</b>
          {hasAddress ? (
            <address>
              {profile?.full_name && <b>{profile.full_name}<br /></b>}
              {profile?.address}{profile?.pincode && <> – {profile.pincode}</>}<br />
              ☎ {profile?.phone}
            </address>
          ) : (
            <p className="err small">Add your phone and address before ordering.</p>
          )}
          <Link href="/profile" className="link">{hasAddress ? 'Change address' : 'Add address →'}</Link>
        </div>

        <div className="side-card">
          <label className="field">
            <span>Note for the kitchen</span>
            <textarea rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Less sugar, extra strong…" />
          </label>
        </div>

        <button type="button" className="btn btn-red btn-lg btn-block" disabled={!hasAddress || busy !== null || stamped || items.length === 0} onClick={placeOrder}>
          {busy === '/api/checkout' ? 'Brewing your order…' : `Place order · ${rs(total)}`}
        </button>
        <p className="muted small center">Cash on delivery. Online payment coming soon.</p>
      </aside>
    </div>
  );
}
