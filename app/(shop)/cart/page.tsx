import { getViewer } from '@/lib/viewer';
import type { Coupon, Product } from '@/lib/types';
import CartBill from '../../_components/CartBill';

export default async function CartPage() {
  const { sb, user, profile } = await getViewer();
  const [lines, coupons] = await Promise.all([
    sb.from('cart_items').select('product_id, qty, products(*)').eq('user_id', user?.id ?? ''),
    sb.from('coupons').select('*').eq('active', true),
  ]);

  const items = (lines.data ?? [])
    .filter((l) => l.products)
    .map((l) => ({ qty: l.qty, product: l.products as unknown as Product }));

  return (
    <>
      <h1 className="page-title">Your Bill <span className="section-ta">உங்கள் பில்</span></h1>
      <CartBill items={items} coupons={(coupons.data ?? []) as Coupon[]} profile={profile} />
    </>
  );
}
