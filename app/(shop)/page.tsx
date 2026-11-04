import Link from 'next/link';
import { getViewer } from '@/lib/viewer';
import type { Category, Coupon, Product, Rating, Review } from '@/lib/types';
import Hero3D from '../_components/Hero3D';
import Ambassador from '../_components/Ambassador';
import Menu from '../_components/Menu';
import OffersBoard from '../_components/OffersBoard';
import { Cup } from '../_components/Icons';

// Before supabase/expand.sql has run, products only have the original columns.
const normalise = (p: Partial<Product> & { id: string; name: string; unit: string; price_inr: number }): Product => ({
  category: null, tamil_name: null, description: null, stock: 100, is_active: true, art: 'tumbler', tag: null, ...p,
});

export default async function Home() {
  const { sb, user, profile } = await getViewer();
  const isAdmin = profile?.role === 'admin';
  const uid = user?.id ?? '';

  const [cats, prods, ratings, reviews, wish, cart, coupons, bought] = await Promise.all([
    sb.from('categories').select('*').order('sort'),
    sb.from('products').select('*').order('created_at'),
    sb.from('product_ratings').select('*'),
    sb.from('reviews').select('id,product_id,user_id,author_name,rating,comment,created_at').order('created_at', { ascending: false }).limit(300),
    sb.from('wishlist').select('product_id').eq('user_id', uid),
    sb.from('cart_items').select('product_id,qty').eq('user_id', uid),
    sb.from('coupons').select('*').eq('active', true),
    sb.from('order_items').select('product_id, orders!inner(user_id,status)').eq('orders.user_id', uid).neq('orders.status', 'cancelled'),
  ]);

  const products = (prods.data ?? []).map(normalise).filter((p) => isAdmin || p.is_active);
  const name = profile?.full_name?.split(' ')[0];

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-sky" aria-hidden="true">
          <span className="sunburst" />
        </div>
        <div className="hero-skyline" aria-hidden="true" />
        <div className="hero-road" aria-hidden="true">
          <Ambassador className="amb" />
        </div>

        <div className="hero-copy">
          <p className="hero-kicker">{name ? `வணக்கம், ${name}!` : 'வணக்கம்!'} · Mylapore since 1983</p>
          <h1 id="hero-title" className="hero-title">
            <span className="extrude" data-text="Degree">Degree</span>
            <span className="extrude" data-text="Kaapi,">Kaapi,</span>
            <span className="hero-title-sub">delivered piping hot.</span>
          </h1>
          <p className="hero-script">Strong. Frothy. Madras.</p>
          <div className="row">
            <a href="#menu" className="btn btn-red btn-lg">See the menu</a>
            <Link href="/orders" className="btn btn-cream btn-lg">Track my order</Link>
          </div>
          {profile && (
            <p className="points-chip">
              <Cup /> {profile.kaapi_points} Kaapi Points
            </p>
          )}
        </div>

        <div className="hero-3d">
          <div className="hero-badge" aria-hidden="true">
            <span>100% Pure</span><b>Filter Coffee</b><span>Est. 1983</span>
          </div>
          <Hero3D />
          <p className="hint">Drag to turn the tumbler</p>
        </div>
      </section>

      <section className="strip">
        <OffersBoard coupons={(coupons.data ?? []) as Coupon[]} />
        <div className="poster poster-teal" aria-hidden="true">
          <span className="poster-top">Hot · Fresh · Daily</span>
          <b className="poster-big">Decoction<br />on the hour</b>
          <span className="poster-ta">ஒவ்வொரு மணிக்கும் புதிய டிகாக்ஷன்</span>
        </div>
        <div className="poster poster-red" aria-hidden="true">
          <span className="poster-top">Kaapi Club</span>
          <b className="poster-big">₹10 = 1 point</b>
          <span className="poster-ta">Collect stamps on your Kaapi card</span>
        </div>
      </section>

      <Menu
        categories={(cats.data ?? []) as Category[]}
        products={products}
        ratings={(ratings.data ?? []) as Rating[]}
        reviews={(reviews.data ?? []) as Review[]}
        wishlist={(wish.data ?? []).map((w) => w.product_id)}
        cart={cart.data ?? []}
        bought={[...new Set((bought.data ?? []).map((b) => b.product_id as string))]}
        userId={uid}
        isAdmin={isAdmin}
      />
    </>
  );
}
