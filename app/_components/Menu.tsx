'use client';
import { useMemo, useState } from 'react';
import type { CartLine, Category, Product, Rating, Review } from '@/lib/types';
import ProductCard from './ProductCard';

type Sort = 'popular' | 'low' | 'high';

export default function Menu(props: {
  categories: Category[];
  products: Product[];
  ratings: Rating[];
  reviews: Review[];
  wishlist: string[];
  cart: CartLine[];
  bought: string[];
  userId: string;
  isAdmin: boolean;
}) {
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('popular');

  const ratingBy = useMemo(() => new Map(props.ratings.map((r) => [r.product_id, r])), [props.ratings]);
  const fav = useMemo(() => new Set(props.wishlist), [props.wishlist]);
  const inCart = useMemo(() => new Map(props.cart.map((c) => [c.product_id, c.qty])), [props.cart]);
  const bought = useMemo(() => new Set(props.bought), [props.bought]);
  const catBy = useMemo(() => new Map(props.categories.map((c) => [c.slug, c])), [props.categories]);
  const reviewsBy = useMemo(() => {
    const m = new Map<string, Review[]>();
    props.reviews.forEach((r) => m.set(r.product_id, [...(m.get(r.product_id) ?? []), r]));
    return m;
  }, [props.reviews]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = props.products.filter((p) =>
      (cat === 'all' || p.category === cat) &&
      (!favOnly || fav.has(p.id)) &&
      (!needle || [p.name, p.tamil_name, p.description, p.unit].some((s) => s?.toLowerCase().includes(needle))),
    );
    const pop = (p: Product) => (ratingBy.get(p.id)?.review_count ?? 0) * 10 + Number(ratingBy.get(p.id)?.avg_rating ?? 0);
    return [...list].sort((a, b) =>
      sort === 'low' ? a.price_inr - b.price_inr : sort === 'high' ? b.price_inr - a.price_inr : pop(b) - pop(a),
    );
  }, [props.products, cat, q, favOnly, fav, sort, ratingBy]);

  return (
    <section id="menu" className="menu" aria-labelledby="menu-title">
      <div className="section-head">
        <h2 id="menu-title" className="section-title">
          The Menu <span className="section-ta">விலைப் பட்டியல்</span>
        </h2>
        <div className="menu-tools">
          <label className="search">
            <span className="sr-only">Search the menu</span>
            <input type="search" placeholder="Search kaapi, murukku, tumbler…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="popular">Most loved</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
          <button type="button" className={`btn btn-sm ${favOnly ? 'btn-red' : 'btn-ghost'}`} aria-pressed={favOnly} onClick={() => setFavOnly(!favOnly)}>
            ♥ Favourites
          </button>
        </div>
      </div>

      {props.categories.length > 0 && (
        <div className="tickets" role="tablist" aria-label="Categories">
          {[{ slug: 'all', name: 'Everything', tamil_name: 'எல்லாம்', blurb: 'The full kadai' } as Category, ...props.categories].map((c) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={cat === c.slug}
              className={`ticket ${cat === c.slug ? 'active' : ''}`}
              onClick={() => setCat(c.slug)}
            >
              <b>{c.name}</b>
              <small>{c.tamil_name}</small>
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="empty">
          {favOnly ? 'No favourites yet. Tap the ♥ on anything you love.' : 'Nothing matches that. Try “filter” or “murukku”.'}
        </p>
      ) : (
        <div className="pgrid">
          {shown.map((p, i) => (
            <ProductCard
              key={p.id}
              index={i}
              product={p}
              category={p.category ? catBy.get(p.category) ?? null : null}
              rating={ratingBy.get(p.id) ?? null}
              reviews={reviewsBy.get(p.id) ?? []}
              saved={fav.has(p.id)}
              inCart={inCart.get(p.id) ?? 0}
              canReview={bought.has(p.id)}
              myReview={(reviewsBy.get(p.id) ?? []).find((r) => r.user_id === props.userId) ?? null}
              isAdmin={props.isAdmin}
            />
          ))}
        </div>
      )}
    </section>
  );
}
