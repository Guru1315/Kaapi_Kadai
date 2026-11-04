import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { cartQty, idParam } from '@/lib/validators';

type Ctx = { params: Promise<{ id: string }> };

// Change how many of a product are in the signed-in user's cart.
export async function PATCH(req: Request, { params }: Ctx) {
  const id = idParam.safeParse((await params).id);
  if (!id.success) return fail('Invalid input.', 400);
  const g = await guard(req, cartQty);
  if (g.res) return g.res;
  const { error } = await g.supabase
    .from('cart_items').update({ qty: g.body.qty }).eq('product_id', id.data).eq('user_id', g.user.id);
  if (error) return fail('Could not update.', 400);
  return NextResponse.json({ ok: true });
}

// Remove a product from the cart.
export async function DELETE(req: Request, { params }: Ctx) {
  const id = idParam.safeParse((await params).id);
  if (!id.success) return fail('Invalid input.', 400);
  const g = await guard(req);
  if (g.res) return g.res;
  const { error } = await g.supabase
    .from('cart_items').delete().eq('product_id', id.data).eq('user_id', g.user.id);
  if (error) return fail('Could not remove.', 400);
  return NextResponse.json({ ok: true });
}
