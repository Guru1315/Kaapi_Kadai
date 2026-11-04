'use client';
import { useState } from 'react';
import type { Coupon } from '@/lib/types';
import { rs } from '@/lib/format';
import { useCall } from './useCall';

const EMPTY = { code: '', description: '', percent_off: '10', min_order_inr: '0', max_discount_inr: '100' };

export default function OwnerCoupons({ coupons }: { coupons: Coupon[] }) {
  const { call, busy } = useCall();
  const [f, setF] = useState(EMPTY);
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <section className="panel panel-wide">
      <h2 className="panel-title">Offers &amp; coupons <small>சலுகைகள்</small></h2>
      <form
        className="ledger-form coupon-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await call('/api/coupons', 'POST', {
            code: f.code, description: f.description, percent_off: Number(f.percent_off),
            min_order_inr: Number(f.min_order_inr), max_discount_inr: Number(f.max_discount_inr),
          }, { ok: `Coupon ${f.code.toUpperCase()} is live` });
          if (ok) setF(EMPTY);
        }}
      >
        <label className="field"><span>Code</span><input required pattern="[A-Za-z0-9]{3,16}" maxLength={16} value={f.code} onChange={set('code')} placeholder="PONGAL20" /></label>
        <label className="field"><span>% off</span><input required type="number" min={1} max={90} value={f.percent_off} onChange={set('percent_off')} /></label>
        <label className="field"><span>Min bill ₹</span><input required type="number" min={0} value={f.min_order_inr} onChange={set('min_order_inr')} /></label>
        <label className="field"><span>Max off ₹</span><input required type="number" min={1} value={f.max_discount_inr} onChange={set('max_discount_inr')} /></label>
        <label className="field field-wide"><span>Shown on the chalkboard</span><input maxLength={80} value={f.description} onChange={set('description')} placeholder="20% off for Pongal" /></label>
        <div className="field-wide"><button className="btn btn-red" disabled={busy !== null}>Add coupon</button></div>
      </form>
      <div className="coupon-grid">
        {coupons.map((c) => (
          <div key={c.code} className={`coupon ${c.active ? '' : 'off'}`}>
            <b className="mono">{c.code}</b>
            <span>{c.percent_off}% off · min {rs(c.min_order_inr)} · up to {rs(c.max_discount_inr)}</span>
            {c.description && <small className="muted">{c.description}</small>}
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy !== null}
              onClick={() => call(`/api/coupons/${c.code}`, 'PATCH', { active: !c.active }, { ok: c.active ? `${c.code} switched off` : `${c.code} is live` })}>
              {c.active ? 'Switch off' : 'Switch on'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
