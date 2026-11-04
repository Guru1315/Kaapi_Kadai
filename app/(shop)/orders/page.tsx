import Link from 'next/link';
import { getViewer } from '@/lib/viewer';
import type { Order } from '@/lib/types';
import OrderTicket from '../../_components/OrderTicket';

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { sb, user, setupNeeded } = await getViewer();
  const { new: fresh } = await searchParams;
  const cols = setupNeeded
    ? 'id,total_inr,created_at,order_items(name,price_inr,qty)'
    : '*, order_items(name,price_inr,qty,product_id), order_events(status,created_at)';
  const { data } = await sb.from('orders').select(cols).eq('user_id', user?.id ?? '').order('created_at', { ascending: false }).limit(30);

  // Orders from before expand.sql have no status or bill breakdown yet.
  const orders: Order[] = ((data ?? []) as unknown as Partial<Order>[]).map((o) => ({
    ...(o as Order),
    status: o.status ?? 'placed',
    discount_inr: o.discount_inr ?? 0,
    delivery_inr: o.delivery_inr ?? 0,
    points_earned: o.points_earned ?? 0,
    order_items: o.order_items ?? [],
    order_events: [...(o.order_events ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at)),
  }));

  return (
    <>
      <h1 className="page-title">Your Orders <span className="section-ta">உங்கள் ஆர்டர்கள்</span></h1>
      {orders.length === 0 ? (
        <div className="empty">
          <p>No orders yet. Your first degree kaapi is one tap away.</p>
          <Link href="/#menu" className="btn btn-red">Open the menu</Link>
        </div>
      ) : (
        <div className="tickets-list">
          {orders.map((o, i) => (
            <OrderTicket key={o.id} order={o} fresh={o.id === fresh} index={i} />
          ))}
        </div>
      )}
    </>
  );
}
