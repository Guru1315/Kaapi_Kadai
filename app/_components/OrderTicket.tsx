'use client';
import { useState, type CSSProperties } from 'react';
import type { Order } from '@/lib/types';
import { STATUS_LABEL, STATUS_STEPS, dateIN, rs, shortId, timeIN } from '@/lib/format';
import { useCall } from './useCall';
import { Cup, Cycle } from './Icons';

// An order as a cinema-ticket stub: tracker on top, bill underneath, status stamped on the side.
export default function OrderTicket({ order: o, fresh, index }: { order: Order; fresh: boolean; index: number }) {
  const { call, busy } = useCall();
  const [open, setOpen] = useState(fresh || index === 0);
  const [armed, setArmed] = useState(false);
  const cancelled = o.status === 'cancelled';
  const step = Math.max(0, STATUS_STEPS.indexOf(o.status));
  const when = (s: string) => o.order_events?.find((e) => e.status === s)?.created_at;

  return (
    <article className={`oticket ${fresh ? 'fresh' : ''} ${cancelled ? 'is-cancelled' : ''}`} style={{ '--d': index } as CSSProperties}>
      <div className="oticket-main">
        <header className="oticket-head">
          <div>
            <span className="small-caps">Order</span>
            <b className="mono">{shortId(o.id)}</b>
          </div>
          <div>
            <span className="small-caps">Date</span>
            <b>{dateIN(o.created_at)}</b>
          </div>
          <div>
            <span className="small-caps">Total</span>
            <b>{rs(o.total_inr)}</b>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide bill' : 'Show bill'}
          </button>
        </header>

        {!cancelled ? (
          <ol className="tracker" style={{ '--step': step } as CSSProperties} aria-label={`Status: ${STATUS_LABEL[o.status].en}`}>
            <span className="tracker-rail" aria-hidden="true"><span /></span>
            <span className="tracker-cycle" aria-hidden="true"><Cycle /></span>
            {STATUS_STEPS.map((s, i) => (
              <li key={s} className={i <= step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
                <span className="dot" />
                <b>{STATUS_LABEL[s].en}</b>
                <small>{STATUS_LABEL[s].ta}</small>
                {when(s) && <small className="mono">{timeIN(when(s)!)}</small>}
              </li>
            ))}
          </ol>
        ) : (
          <p className="err">This order was cancelled. Any stock and points were returned.</p>
        )}

        {open && (
          <div className="oticket-bill">
            <table className="bill-table compact">
              <tbody>
                {o.order_items.map((it, i) => (
                  <tr key={i}><td>{it.name} × {it.qty}</td><td className="num">{rs(it.price_inr * it.qty)}</td></tr>
                ))}
              </tbody>
              <tfoot>
                {o.subtotal_inr != null && <tr><td>Sub total</td><td className="num">{rs(o.subtotal_inr)}</td></tr>}
                {o.discount_inr > 0 && <tr className="green"><td>Coupon {o.coupon_code}</td><td className="num">− {rs(o.discount_inr)}</td></tr>}
                <tr><td>Delivery</td><td className="num">{o.delivery_inr ? rs(o.delivery_inr) : 'FREE'}</td></tr>
                <tr className="grand"><td>TOTAL</td><td className="num">{rs(o.total_inr)}</td></tr>
              </tfoot>
            </table>
            {o.ship_address && <p className="small"><b>To:</b> {o.ship_name} · {o.ship_address} · {o.ship_phone}</p>}
            {o.note && <p className="small"><b>Note:</b> {o.note}</p>}
            {o.points_earned > 0 && !cancelled && <p className="small"><Cup /> Earned {o.points_earned} Kaapi Points</p>}
            {o.status === 'delivered' && <p className="small muted">Enjoyed it? Flip the item&rsquo;s card on the menu to leave a review.</p>}
            {o.status === 'placed' && (
              <button
                type="button"
                className="btn btn-ghost btn-sm danger"
                disabled={busy !== null}
                onClick={async () => {
                  if (!armed) return setArmed(true);
                  setArmed(false);
                  await call(`/api/orders/${o.id}/cancel`, 'POST', undefined, { ok: 'Order cancelled' });
                }}
              >
                {armed ? 'Tap again to cancel' : 'Cancel order'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="oticket-stub" aria-hidden="true">
        <span className={`stamp stamp-${o.status}`}>{STATUS_LABEL[o.status].en}</span>
        <span className="stub-no mono">{shortId(o.id)}</span>
        <span className="stub-admit">ADMIT ONE KAAPI</span>
      </div>
    </article>
  );
}
