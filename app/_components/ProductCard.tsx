'use client';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { Category, Product, Rating, Review } from '@/lib/types';
import { dateIN, rs } from '@/lib/format';
import Art from './Art';
import Stars from './Stars';
import { flyToCart, useCall } from './useCall';

// A menu card that tilts towards the pointer and flips over in 3D to show the
// description and reviews. The art and price stamp sit on raised layers so the
// card has real depth when it tilts.
export default function ProductCard(props: {
  index: number;
  product: Product;
  category: Category | null;
  rating: Rating | null;
  reviews: Review[];
  saved: boolean;
  inCart: number;
  canReview: boolean;
  myReview: Review | null;
  isAdmin: boolean;
}) {
  const { product: p } = props;
  const { call, busy } = useCall();
  const card = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [stars, setStars] = useState(props.myReview?.rating ?? 0);
  const [comment, setComment] = useState(props.myReview?.comment ?? '');

  const out = p.stock <= 0;
  const low = !out && p.stock < 10;

  function tilt(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    const el = card.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${x * 16}deg`);
    el.style.setProperty('--rx', `${-y * 12}deg`);
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  }
  function untilt() {
    card.current?.style.setProperty('--ry', '0deg');
    card.current?.style.setProperty('--rx', '0deg');
  }

  return (
    <article
      ref={card}
      className={`pcard ${flipped ? 'flipped' : ''} ${p.is_active ? '' : 'hidden-item'}`}
      style={{ '--d': props.index } as CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={untilt}
    >
      <div className="pcard-inner">
        {/* ── front ── */}
        <div className="pcard-face pcard-front" aria-hidden={flipped}>
          <div className="pcard-top">
            <span className="pcard-cat">{props.category?.name ?? 'Kaapi Kadai'}</span>
            {p.tag && <span className="pcard-tag">{p.tag}</span>}
            <button
              type="button"
              className={`heart ${props.saved ? 'on' : ''}`}
              aria-pressed={props.saved}
              aria-label={props.saved ? 'Remove from favourites' : 'Add to favourites'}
              onClick={() => call('/api/wishlist', 'POST', { product_id: p.id }, { ok: props.saved ? 'Removed from favourites' : 'Saved to favourites ♥' })}
            >♥</button>
          </div>

          <div className="pcard-art">
            <span className="mini-burst" aria-hidden="true" />
            <Art kind={p.art} className="pcard-svg" />
          </div>

          <div className="pcard-body">
            {p.tamil_name && <span className="pcard-ta">{p.tamil_name}</span>}
            <h3>{p.name}</h3>
            <span className="muted">{p.unit}</span>
            <div className="pcard-rating">
              <Stars value={Number(props.rating?.avg_rating ?? 0)} size={14} />
              <small>{props.rating ? `${props.rating.avg_rating} · ${props.rating.review_count}` : 'New'}</small>
            </div>
          </div>

          <div className="price-stamp" aria-label={`Price ${rs(p.price_inr)}`}>
            <small>only</small>{rs(p.price_inr)}
          </div>

          {(out || low || !p.is_active) && (
            <span className={`stock-flag ${out ? 'out' : ''}`}>
              {!p.is_active ? 'Hidden from menu' : out ? 'Sold out' : `Only ${p.stock} left`}
            </span>
          )}

          <div className="pcard-actions">
            <button
              type="button"
              className="btn btn-green"
              disabled={out || busy !== null || props.inCart >= 20}
              onClick={async (e) => {
                const btn = e.currentTarget;
                const res = await call('/api/cart', 'POST', { product_id: p.id }, { ok: `${p.name} added to your cart` });
                if (res) flyToCart(btn);
              }}
            >
              {out ? 'Sold out' : props.inCart ? `Add one more (${props.inCart})` : 'Add to cart'}
            </button>
            <button type="button" className="btn btn-ghost btn-icon" aria-label={`Details and reviews for ${p.name}`} onClick={() => setFlipped(true)}>
              ↻
            </button>
          </div>
        </div>

        {/* ── back ── */}
        <div className="pcard-face pcard-back" aria-hidden={!flipped}>
          <div className="pcard-back-head">
            <h3>{p.name}</h3>
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Flip back" onClick={() => setFlipped(false)}>✕</button>
          </div>
          <p className="pcard-desc">{p.description ?? 'Straight from our Mylapore kitchen.'}</p>

          <div className="pcard-reviews">
            <b className="small-caps">What regulars say</b>
            {props.reviews.length === 0 && <p className="muted small">No reviews yet.</p>}
            {props.reviews.slice(0, 3).map((r) => (
              <div key={r.id} className="mini-review">
                <Stars value={r.rating} size={12} /> <b>{r.author_name ?? 'Kaapi lover'}</b>
                <small className="muted"> · {dateIN(r.created_at)}</small>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))}
          </div>

          {props.canReview ? (
            <form
              className="review-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!stars) return;
                await call('/api/reviews', 'POST', { product_id: p.id, rating: stars, comment: comment.trim() || undefined }, { ok: 'Nandri! Review saved.' });
              }}
            >
              <span className="small-caps">{props.myReview ? 'Your review' : 'Rate it'}</span>
              <Stars value={stars} onPick={setStars} size={20} />
              <textarea rows={2} maxLength={300} placeholder="How was it?" value={comment} onChange={(e) => setComment(e.target.value)} />
              <button className="btn btn-red btn-sm" disabled={!stars || busy !== null}>Save review</button>
            </form>
          ) : (
            <p className="muted small">Order it once to leave a review.</p>
          )}
        </div>
      </div>
    </article>
  );
}
