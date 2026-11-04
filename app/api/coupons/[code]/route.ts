import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { codeParam, couponPatch } from '@/lib/validators';

type Ctx = { params: Promise<{ code: string }> };

// Owner switches a coupon on or off.
export async function PATCH(req: Request, { params }: Ctx) {
  const code = codeParam.safeParse((await params).code);
  if (!code.success) return fail('Invalid input.', 400);
  const g = await guard(req, couponPatch);
  if (g.res) return g.res;
  const { data, error } = await g.supabase.from('coupons').update(g.body).eq('code', code.data).select('code');
  if (error || !data?.length) return fail('Not allowed.', 403);
  return NextResponse.json({ ok: true });
}
