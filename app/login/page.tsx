'use client';
import { useMemo, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Hero3D from '../_components/Hero3D';
import Ambassador from '../_components/Ambassador';

// Login with email + password or Google. Supabase hashes passwords; the app never sees them stored.
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const sb = useMemo(() => createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  ), []);
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? '';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (password.length < 8) return setMsg({ text: 'Use a password of at least 8 characters.' });
    setBusy(true);
    const { error } = mode === 'in'
      ? await sb.auth.signInWithPassword({ email, password })
      : await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth/callback` } });
    setBusy(false);
    if (error) return setMsg({ text: error.message });
    if (mode === 'up') return setMsg({ text: 'Check your email to confirm your account, then log in.', ok: true });
    window.location.href = '/';
  }

  return (
    <main className="login">
      <div className="shutter" aria-hidden="true"><span>காப்பி கடை · OPEN</span></div>

      <div className="login-sky" aria-hidden="true"><span className="sunburst" /></div>
      <div className="hero-skyline" aria-hidden="true" />
      <div className="hero-road" aria-hidden="true"><Ambassador className="amb" /></div>

      <section className="login-poster">
        <p className="poster-top">Mylapore Talkies presents</p>
        <h1 className="login-title">
          <span className="extrude" data-text="KAAPI">KAAPI</span>
          <span className="extrude" data-text="KADAI">KADAI</span>
        </h1>
        <p className="login-ta">காப்பி கடை</p>
        <p className="hero-script">A strong story since 1983</p>
        <Hero3D className="login-3d" />
      </section>

      <section className="login-card" aria-labelledby="login-h">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'on' : ''} onClick={() => setMode('in')}>Log in</button>
          <button role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'on' : ''} onClick={() => setMode('up')}>New here?</button>
        </div>
        <h2 id="login-h" className="login-h">{mode === 'in' ? 'Vanakkam! Welcome back.' : 'Join the Kaapi Club'}</h2>
        <form onSubmit={submit} className="stack">
          <label className="field">
            <span>Email</span>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>Password <small>(8+ characters)</small></span>
            <input id="password" type="password" required minLength={8} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button className="btn btn-red btn-lg btn-block" disabled={busy}>
            {busy ? 'One moment…' : mode === 'in' ? 'Log in' : 'Create account'}
          </button>
        </form>
        <div className="or"><span>or</span></div>
        <button
          type="button"
          className="btn btn-cream btn-block"
          onClick={() => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${origin}/auth/callback` } })}
        >
          Continue with Google
        </button>
        <p className={msg?.ok ? 'ok small' : 'err small'} role="status">{msg?.text}</p>
      </section>
    </main>
  );
}
