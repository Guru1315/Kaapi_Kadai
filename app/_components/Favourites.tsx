'use client';
import type { Product } from '@/lib/types';
import { rs } from '@/lib/format';
import Art from './Art';
import { flyToCart, useCall } from './useCall';

export default function Favourites({ products }: { products: Product[] }) {
  const { call, busy } = useCall();
  return (
    <section className="favs">
      <h2 className="section-title">Favourites <span className="section-ta">பிடித்தவை</span></h2>
      {products.length === 0 && <p className="muted">Tap the ♥ on a menu card to keep it here.</p>}
      <div className="fav-row">
        {products.map((p) => (
          <div key={p.id} className="fav">
            <Art kind={p.art ?? 'tumbler'} className="fav-art" />
            <div>
              <b>{p.name}</b>
              <span className="muted small">{p.unit} · {rs(p.price_inr)}</span>
            </div>
            <div className="row">
              <button className="btn btn-green btn-sm" disabled={busy !== null || p.stock <= 0} onClick={async (e) => {
                const btn = e.currentTarget;
                if (await call('/api/cart', 'POST', { product_id: p.id }, { ok: `${p.name} added` })) flyToCart(btn);
              }}>Add</button>
              <button className="btn btn-ghost btn-sm" aria-label={`Remove ${p.name} from favourites`} disabled={busy !== null}
                onClick={() => call('/api/wishlist', 'POST', { product_id: p.id }, { ok: 'Removed' })}>♥</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
