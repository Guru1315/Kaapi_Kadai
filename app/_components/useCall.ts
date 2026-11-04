'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from './Toast';

// Calls one of our API routes, shows the outcome as a chit, then refreshes server data.
export function useCall() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function call<T = Record<string, unknown>>(
    url: string,
    method: string,
    body?: unknown,
    opts: { ok?: string; key?: string; refresh?: boolean } = {},
  ): Promise<(T & { ok: true }) | null> {
    setBusy(opts.key ?? url);
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(data.error ?? 'Something went wrong.', 'err');
        return null;
      }
      if (opts.ok) toast(opts.ok);
      if (opts.refresh !== false) router.refresh();
      return { ...data, ok: true };
    } catch {
      toast('No connection. Check your internet.', 'err');
      return null;
    } finally {
      setBusy(null);
    }
  }

  return { call, busy };
}

/** Sends a little brass tumbler flying from `from` to the cart link in the signboard. */
export function flyToCart(from: Element) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = document.querySelector('[data-cart-target]');
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const dot = document.createElement('div');
  dot.className = 'fly-tumbler';
  dot.style.left = `${a.left + a.width / 2 - 14}px`;
  dot.style.top = `${a.top + a.height / 2 - 18}px`;
  document.body.appendChild(dot);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  dot.animate(
    [
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(1.25) rotate(200deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.35) rotate(360deg)`, opacity: 0.3 },
    ],
    { duration: 750, easing: 'cubic-bezier(.45,.05,.4,1)' },
  ).onfinish = () => {
    dot.remove();
    target.classList.remove('bump');
    void (target as HTMLElement).offsetWidth;
    target.classList.add('bump');
  };
}
