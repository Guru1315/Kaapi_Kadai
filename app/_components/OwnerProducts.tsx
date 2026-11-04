'use client';
import { useState } from 'react';

import { ART_KINDS, type Art as ArtKind, type Category, type Product } from '@/lib/types';
import { rs } from '@/lib/format';
import Art from './Art';
import { useCall } from './useCall';

type Draft = {
  name: string; unit: string; price: string; stock: string; category: string;
  tamil_name: string; description: string; art: ArtKind; tag: string;
};
const EMPTY: Draft = { name: '', unit: '', price: '', stock: '50', category: '', tamil_name: '', description: '', art: 'powder', tag: '' };

const toDraft = (p: Product): Draft => ({
  name: p.name, unit: p.unit, price: String(p.price_inr), stock: String(p.stock), category: p.category ?? '',
  tamil_name: p.tamil_name ?? '', description: p.description ?? '', art: p.art, tag: p.tag ?? '',
});
const toBody = (d: Draft) => ({
  name: d.name, unit: d.unit, price_inr: Number(d.price), stock: Number(d.stock),
  category: d.category || null, tamil_name: d.tamil_name, description: d.description, art: d.art, tag: d.tag,
});

export default function OwnerProducts({ products, categories }: { products: Product[]; categories: Category[] }) {
  const { call, busy } = useCall();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setDraft({ ...draft, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const ok = editing
      ? await call(`/api/products/${editing}`, 'PATCH', toBody(draft), { ok: 'Product updated' })
      : await call('/api/products', 'POST', toBody(draft), { ok: 'Added to the menu' });
    if (ok) { setDraft(EMPTY); setEditing(null); }
  }

  return (
    <section className="panel panel-wide">
      <h2 className="panel-title">Menu ledger <small>பொருட்கள்</small></h2>

      <form className="ledger-form" onSubmit={save}>
        <div className="ledger-preview" aria-hidden="true"><Art kind={draft.art} /></div>
        <label className="field"><span>Name</span><input required maxLength={60} value={draft.name} onChange={set('name')} /></label>
        <label className="field"><span>Tamil name</span><input maxLength={60} value={draft.tamil_name} onChange={set('tamil_name')} /></label>
        <label className="field"><span>Pack</span><input required maxLength={30} placeholder="250 g" value={draft.unit} onChange={set('unit')} /></label>
        <label className="field"><span>Price ₹</span><input required type="number" min={1} max={100000} value={draft.price} onChange={set('price')} /></label>
        <label className="field"><span>Stock</span><input required type="number" min={0} max={100000} value={draft.stock} onChange={set('stock')} /></label>
        <label className="field"><span>Category</span>
          <select value={draft.category} onChange={set('category')}>
            <option value="">—</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label className="field"><span>Picture</span>
          <select value={draft.art} onChange={set('art')}>
            {ART_KINDS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className="field"><span>Tag</span><input maxLength={20} placeholder="Bestseller" value={draft.tag} onChange={set('tag')} /></label>
        <label className="field field-wide"><span>Description</span><textarea rows={2} maxLength={400} value={draft.description} onChange={set('description')} /></label>
        <div className="row field-wide">
          <button className="btn btn-red" disabled={busy !== null}>{editing ? 'Save changes' : 'Add to menu'}</button>
          {editing && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(null); setDraft(EMPTY); }}>Cancel edit</button>}
        </div>
      </form>

      <div className="table-scroll">
        <table className="ledger">
          <thead><tr><th>Item</th><th className="num">Price</th><th className="num">Stock</th><th>On menu</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={p.is_active ? '' : 'dim'}>
                <td><b>{p.name}</b><small className="muted block">{p.unit} · {p.category ?? 'no category'}</small></td>
                <td className="num">{rs(p.price_inr)}</td>
                <td className="num">
                  <span className="qty">
                    <button type="button" aria-label={`Lower stock of ${p.name}`} disabled={busy !== null || p.stock <= 0}
                      onClick={() => call(`/api/products/${p.id}`, 'PATCH', { stock: Math.max(0, p.stock - 10) })}>−</button>
                    <b className={p.stock < 10 ? 'warn' : ''}>{p.stock}</b>
                    <button type="button" aria-label={`Restock ${p.name}`} disabled={busy !== null}
                      onClick={() => call(`/api/products/${p.id}`, 'PATCH', { stock: p.stock + 10 }, { ok: `${p.name} restocked +10` })}>+</button>
                  </span>
                </td>
                <td>
                  <label className="switch">
                    <input type="checkbox" checked={p.is_active} disabled={busy !== null}
                      onChange={() => call(`/api/products/${p.id}`, 'PATCH', { is_active: !p.is_active }, { ok: p.is_active ? 'Hidden from menu' : 'Back on the menu' })} />
                    <span aria-hidden="true" /><span className="sr-only">Show {p.name} on the menu</span>
                  </label>
                </td>
                <td className="row nowrap">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(p.id); setDraft(toDraft(p)); window.scrollTo({ top: (document.querySelector('.ledger-form') as HTMLElement)?.offsetTop - 80, behavior: 'smooth' }); }}>Edit</button>
                  <button type="button" className="btn btn-ghost btn-sm danger" disabled={busy !== null} onClick={async () => {
                    if (armed !== p.id) return setArmed(p.id);
                    setArmed(null);
                    await call(`/api/products/${p.id}`, 'DELETE', undefined, { ok: 'Deleted' });
                  }}>{armed === p.id ? 'Tap again' : 'Delete'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
