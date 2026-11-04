'use client';
import { useState } from 'react';
import type { Profile } from '@/lib/types';
import { useCall } from './useCall';

// Styled after the pale-blue Inland Letter Card every Madras household kept in a drawer.
export default function ProfileForm({ profile, email }: { profile: Profile | null; email: string }) {
  const { call, busy } = useCall();
  const [f, setF] = useState({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    address: profile?.address ?? '',
    pincode: profile?.pincode ?? '',
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  return (
    <form
      className="inland"
      onSubmit={(e) => {
        e.preventDefault();
        call('/api/profile', 'PATCH', f, { ok: 'Address saved. The cycle knows where to go!' });
      }}
    >
      <div className="inland-head">
        <span>INLAND LETTER CARD</span>
        <span className="inland-ta">உள்நாட்டுக் கடிதம்</span>
        <span className="inland-stamp" aria-hidden="true">₹0.35</span>
      </div>
      <p className="muted small">Signed in as {email}{profile?.role === 'admin' && ' · Owner'}</p>
      <label className="field">
        <span>Full name</span>
        <input required maxLength={80} autoComplete="name" value={f.full_name} onChange={set('full_name')} />
      </label>
      <label className="field">
        <span>Phone</span>
        <input required inputMode="tel" autoComplete="tel" pattern="[0-9+ \-]{7,16}" value={f.phone} onChange={set('phone')} placeholder="98400 12345" />
      </label>
      <label className="field">
        <span>Door no., street, area</span>
        <textarea required minLength={5} maxLength={300} rows={3} autoComplete="street-address" value={f.address} onChange={set('address')} placeholder="12, Luz Church Road, Mylapore" />
      </label>
      <label className="field field-pin">
        <span>Pincode</span>
        <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="postal-code" value={f.pincode} onChange={set('pincode')} placeholder="600004" />
      </label>
      <button className="btn btn-red" disabled={busy !== null}>{busy ? 'Posting…' : 'Save details'}</button>
    </form>
  );
}
