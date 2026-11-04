import type { ReactNode } from 'react';
import { getViewer } from '@/lib/viewer';
import NavLinks from '../_components/NavLinks';
import Marquee from '../_components/Marquee';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const { sb, user, profile, setupNeeded } = await getViewer();
  const { data: cart } = user ? await sb.from('cart_items').select('qty') : { data: [] };
  const cartCount = (cart ?? []).reduce((s, c) => s + c.qty, 0);
  const first = profile?.full_name?.split(' ')[0];

  return (
    <>
      <Marquee />
      <header className="signboard-wrap">
        <div className="signboard" aria-label="Kaapi Kadai, established 1983, Mylapore, Madras">
          <span className="bulbs" aria-hidden="true" />
          <div className="sign-inner">
            <span className="sign-est">Estd. 1983</span>
            <span className="sign-title">
              <span className="sign-en" data-text="KAAPI KADAI">KAAPI KADAI</span>
              <span className="sign-ta">காப்பி கடை</span>
            </span>
            <span className="sign-addr">No. 4, North Mada St · Mylapore · Madras-4</span>
          </div>
        </div>
        <NavLinks isAdmin={profile?.role === 'admin'} cartCount={cartCount} name={first ?? null} />
      </header>

      {setupNeeded && (
        <div className="wrap">
          <p className="notice">
            <b>One more step for the owner:</b> run <code>supabase/expand.sql</code> in the Supabase SQL Editor to switch on
            categories, stock, reviews, favourites, coupons and order tracking.
          </p>
        </div>
      )}

      <main className="wrap">{children}</main>

      <footer className="footer">
        <div className="madras-check" aria-hidden="true" />
        <div className="wrap footer-inner">
          <div>
            <div className="footer-brand">Kaapi Kadai</div>
            <div className="footer-ta">காப்பி கடை · சுடச்சுட டிகிரி காபி</div>
          </div>
          <p className="footer-script">Filter coffee forever…</p>
          <p className="muted small">Made with fresh decoction in Madras · 1983 – {new Date().getFullYear()}</p>
        </div>
      </footer>
    </>
  );
}
