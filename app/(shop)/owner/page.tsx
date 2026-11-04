import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/viewer';
import type { AdminStats, Category, Coupon, Order, Product } from '@/lib/types';
import { dateIN, rs } from '@/lib/format';
import Stars from '../../_components/Stars';
import RevenueChart from '../../_components/RevenueChart';
import OwnerOrders from '../../_components/OwnerOrders';
import OwnerProducts from '../../_components/OwnerProducts';
import OwnerCoupons from '../../_components/OwnerCoupons';

export default async function OwnerPage() {
  const { sb, profile, setupNeeded } = await getViewer();
  if (profile?.role !== 'admin') redirect('/');
  if (setupNeeded) {
    return <p className="notice">Run <code>supabase/expand.sql</code> to open the owner&rsquo;s dashboard.</p>;
  }

  const [stats, orders, prods, cats, coupons] = await Promise.all([
    sb.rpc('admin_stats'),
    sb.from('orders').select('*, order_items(name,price_inr,qty,product_id)').order('created_at', { ascending: false }).limit(40),
    sb.from('products').select('*').order('created_at'),
    sb.from('categories').select('*').order('sort'),
    sb.from('coupons').select('*').order('created_at', { ascending: false }),
  ]);
  const s = stats.data as AdminStats | null;

  const tiles = s ? [
    { label: 'Total revenue', ta: 'மொத்த வருமானம்', value: rs(s.revenue_total), icon: '₹' },
    { label: "Today's sales", ta: 'இன்றைய விற்பனை', value: rs(s.revenue_today), icon: '◔' },
    { label: 'Orders today', ta: 'இன்றைய ஆர்டர்', value: String(s.orders_today), icon: '№' },
    { label: 'Waiting', ta: 'நிலுவையில்', value: String(s.orders_pending), icon: '…', hot: s.orders_pending > 0 },
    { label: 'Customers', ta: 'வாடிக்கையாளர்', value: String(s.customers), icon: '☺' },
    { label: 'Low stock', ta: 'குறைந்த இருப்பு', value: String(s.low_stock), icon: '!', hot: s.low_stock > 0 },
  ] : [];

  return (
    <>
      <div className="owner-hero">
        <div>
          <p className="hero-kicker">Owner&rsquo;s ledger · முதலாளி கணக்கு</p>
          <h1 className="page-title">Welcome back{profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}!</h1>
          <p className="muted">Here is what&rsquo;s brewing at the kadai today.</p>
        </div>
        {s?.avg_rating != null && (
          <div className="owner-rating"><Stars value={Number(s.avg_rating)} size={20} /><b>{s.avg_rating}</b><small>average rating</small></div>
        )}
      </div>

      {!s && <p className="notice">Could not load the numbers. Is <code>admin_stats()</code> installed from expand.sql?</p>}

      <div className="tiles">
        {tiles.map((t, i) => (
          <div key={t.label} className={`tile ${t.hot ? 'hot' : ''}`} style={{ ['--d' as string]: i }}>
            <span className="tile-icon" aria-hidden="true">{t.icon}</span>
            <span className="tile-label">{t.label}<small>{t.ta}</small></span>
            <b className="tile-value">{t.value}</b>
          </div>
        ))}
      </div>

      {s && (
        <div className="owner-grid">
          <section className="panel">
            <h2 className="panel-title">Last 7 days</h2>
            <RevenueChart data={s.last7 ?? []} />
          </section>
          <section className="panel">
            <h2 className="panel-title">Best sellers</h2>
            {s.best_sellers.length === 0 && <p className="muted">No sales yet.</p>}
            <ol className="best">
              {s.best_sellers.map((b) => (
                <li key={b.name}><b>{b.name}</b><span>{b.qty} sold</span><span>{rs(b.revenue)}</span></li>
              ))}
            </ol>
          </section>
          <section className="panel">
            <h2 className="panel-title">Recent reviews</h2>
            {s.recent_reviews.length === 0 && <p className="muted">No reviews yet.</p>}
            {s.recent_reviews.map((r, i) => (
              <div key={i} className="mini-review">
                <Stars value={r.rating} size={12} /> <b>{r.author_name ?? 'Kaapi lover'}</b> on {r.product}
                <small className="muted"> · {dateIN(r.created_at)}</small>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))}
          </section>
        </div>
      )}

      <OwnerOrders orders={(orders.data ?? []) as Order[]} />
      <OwnerProducts products={(prods.data ?? []) as Product[]} categories={(cats.data ?? []) as Category[]} />
      <OwnerCoupons coupons={(coupons.data ?? []) as Coupon[]} />
    </>
  );
}
