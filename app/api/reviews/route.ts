import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { reviewInput } from '@/lib/validators';

// Add or update your review. The database only accepts it if you have bought the product.
export async function POST(req: Request) {
  const g = await guard(req, reviewInput);
  if (g.res) return g.res;
  const { error } = await g.supabase.from('reviews').upsert(
    { product_id: g.body.product_id, user_id: g.user.id, rating: g.body.rating, comment: g.body.comment || null },
    { onConflict: 'product_id,user_id' },
  );
  if (error) return fail('You can review only what you have ordered.', 403);
  return NextResponse.json({ ok: true }, { status: 201 });
}
