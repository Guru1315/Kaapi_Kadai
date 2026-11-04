import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { couponInput } from '@/lib/validators';

// Owner adds a coupon (admin only: enforced by Row Level Security).
export async function POST(req: Request) {
  const g = await guard(req, couponInput);
  if (g.res) return g.res;
  const { error } = await g.supabase.from('coupons').insert(g.body);
  if (error) return fail(error.code === '23505' ? 'That code already exists.' : 'Not allowed.', 403);
  return NextResponse.json({ ok: true }, { status: 201 });
}
