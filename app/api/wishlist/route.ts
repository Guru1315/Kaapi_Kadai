import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { cartAdd } from '@/lib/validators';

// Toggle a product in the signed-in user's favourites.
export async function POST(req: Request) {
  const g = await guard(req, cartAdd);
  if (g.res) return g.res;
  const { data: existing } = await g.supabase
    .from('wishlist').select('product_id').eq('product_id', g.body.product_id).eq('user_id', g.user.id).maybeSingle();
  const { error } = existing
    ? await g.supabase.from('wishlist').delete().eq('product_id', g.body.product_id).eq('user_id', g.user.id)
    : await g.supabase.from('wishlist').insert({ user_id: g.user.id, product_id: g.body.product_id });
  if (error) return fail('Could not save.', 400);
  return NextResponse.json({ saved: !existing });
}
