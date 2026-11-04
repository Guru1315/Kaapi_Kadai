'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', en: 'Menu', ta: 'மெனு' },
  { href: '/orders', en: 'Orders', ta: 'ஆர்டர்' },
  { href: '/profile', en: 'Profile', ta: 'நான்' },
];

// The tin plates hanging under the signboard.
export default function NavLinks({ isAdmin, cartCount, name }: { isAdmin: boolean; cartCount: number; name: string | null }) {
  const path = usePathname();
  const links = isAdmin ? [...LINKS, { href: '/owner', en: 'Owner', ta: 'முதலாளி' }] : LINKS;
  return (
    <nav className="tin-nav" aria-label="Main">
      {links.map((l, i) => (
        <Link key={l.href} href={l.href} className={`tin ${path === l.href ? 'active' : ''}`} style={{ ['--i' as string]: i }}>
          <span>{l.en}</span>
          <small>{l.ta}</small>
        </Link>
      ))}
      <Link href="/cart" className={`tin tin-cart ${path === '/cart' ? 'active' : ''}`} data-cart-target style={{ ['--i' as string]: links.length }}>
        <span>Cart</span>
        <small>பை</small>
        {cartCount > 0 && <b className="cart-badge" aria-label={`${cartCount} in cart`}>{cartCount}</b>}
      </Link>
      <form action="/auth/signout" method="post" className="tin-out">
        {name && <span className="hello">Vanakkam, {name}!</span>}
        <button className="btn btn-ghost btn-sm">Log out</button>
      </form>
    </nav>
  );
}
