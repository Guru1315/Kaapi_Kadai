import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { idParam, productPatch } from '@/lib/validators';

type Ctx = { params: Promise<{ id: string }> };

// Owner edits a product (price, stock, description, hide from menu...).
// Row Level Security only lets admins update, so a customer gets 0 rows back.
export async function PATCH(req: Request, { params }: Ctx) {
  const id = idParam.safeParse((await params).id);
  if (!id.success) return fail('Invalid input.', 400);
  const g = await guard(req, productPatch);
  if (g.res) return g.res;
  const { data, error } = await g.supabase.from('products').update(g.body).eq('id', id.data).select('id');
  if (error || !data?.length) return fail('Not allowed.', 403);
  return NextResponse.json({ ok: true });
}

// Owner deletes a product. Past orders keep their copy of the name and price.
export async function DELETE(req: Request, { params }: Ctx) {
  const id = idParam.safeParse((await params).id);
  if (!id.success) return fail('Invalid input.', 400);
  const g = await guard(req);
  if (g.res) return g.res;
  const { data, error } = await g.supabase.from('products').delete().eq('id', id.data).select('id');
  if (error || !data?.length) return fail('Not allowed.', 403);
  return NextResponse.json({ ok: true });
}
