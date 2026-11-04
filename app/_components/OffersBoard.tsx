'use client';
import { useState } from 'react';
import type { Coupon } from '@/lib/types';
import { rs } from '@/lib/format';

// A chalkboard in a wooden frame listing the live coupons. Tap a code to copy it.
export default function OffersBoard({ coupons }: { coupons: Coupon[] }) {
  const [copied, setCopied] = useState('');
  return (
    <div className="chalkboard">
      <h2 className="chalk-title">Today&rsquo;s Offers <small>இன்றைய சலுகை</small></h2>
      {coupons.length === 0 && <p className="chalk-line">No offers today. Kaapi is still ₹ worth it!</p>}
      <ul>
        {coupons.map((c) => (
          <li key={c.code} className="chalk-line">
            <button
              type="button"
              className="chalk-code"
              onClick={() => {
                navigator.clipboard?.writeText(c.code).catch(() => {});
                setCopied(c.code);
                setTimeout(() => setCopied(''), 1500);
              }}
            >
              {copied === c.code ? 'Copied!' : c.code}
            </button>
            <span>
              {c.description ?? `${c.percent_off}% off`}
              {c.min_order_inr > 0 && <em> · min {rs(c.min_order_inr)}</em>}
            </span>
          </li>
        ))}
      </ul>
      <p className="chalk-foot">Free delivery above ₹499 ✿</p>
    </div>
  );
}
