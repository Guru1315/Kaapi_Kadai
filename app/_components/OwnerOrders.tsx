'use client';
import { Fragment, useState } from 'react';
import type { Order, OrderStatus } from '@/lib/types';
import { STATUS_LABEL, dateIN, rs, shortId, timeIN } from '@/lib/format';
import { useCall } from './useCall';

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { placed: 'brewing', brewing: 'out_for_delivery', out_for_delivery: 'delivered' };
const FILTERS = ['active', 'all', 'delivered', 'cancelled'] as const;

export default function OwnerOrders({ orders }: { orders: Order[] }) {
  const { call, busy } = useCall();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('active');
  const [open, setOpen] = useState<string | null>(null);

  const shown = orders.filter((o) =>
    filter === 'all' ? true : filter === 'active' ? !['delivered', 'cancelled'].includes(o.status) : o.status === filter,
  );

  return (
    <section className="panel panel-wide">
      <div className="panel-head">
        <h2 className="panel-title">Orders <small>ஆர்டர்கள்</small></h2>
        <div className="seg" role="group" aria-label="Filter orders">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>
      {shown.length === 0 && <p className="muted">Nothing here. Time for a kaapi break.</p>}
      <div className="table-scroll">
        <table className="ledger">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Items</th><th className="num">Amount</th><th>Status</th><th>Move to</th></tr>
          </thead>
          <tbody>
            {shown.map((o) => {
              const next = NEXT[o.status];
              return (
                <Fragment key={o.id}>
                  <tr>
                    <td>
                      <button type="button" className="link mono" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)}>{shortId(o.id)}</button>
                      <small className="muted block">{dateIN(o.created_at)} · {timeIN(o.created_at)}</small>
                    </td>
                    <td>{o.ship_name ?? '—'}<small className="muted block">{o.ship_phone}</small></td>
                    <td>{o.order_items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="num">{rs(o.total_inr)}</td>
                    <td><span className={`badge badge-${o.status}`}>{STATUS_LABEL[o.status].en}</span></td>
                    <td className="row nowrap">
                      {next && (
                        <button type="button" className="btn btn-green btn-sm" disabled={busy !== null}
                          onClick={() => call(`/api/orders/${o.id}`, 'PATCH', { status: next }, { ok: `${shortId(o.id)} → ${STATUS_LABEL[next].en}`, key: o.id })}>
                          {STATUS_LABEL[next].en}
                        </button>
                      )}
                      {!['delivered', 'cancelled'].includes(o.status) && (
                        <button type="button" className="btn btn-ghost btn-sm danger" disabled={busy !== null}
                          onClick={() => call(`/api/orders/${o.id}`, 'PATCH', { status: 'cancelled' }, { ok: `${shortId(o.id)} cancelled`, key: o.id })}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                  {open === o.id && (
                    <tr className="ledger-detail">
                      <td colSpan={6}>
                        {o.order_items.map((i) => `${i.name} × ${i.qty}`).join(' · ')}
                        {o.ship_address && <><br /><b>Deliver to:</b> {o.ship_address}</>}
                        {o.note && <><br /><b>Note:</b> {o.note}</>}
                        {o.coupon_code && <><br /><b>Coupon:</b> {o.coupon_code} (− {rs(o.discount_inr)})</>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
