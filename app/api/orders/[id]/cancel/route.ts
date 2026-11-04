import { NextResponse } from 'next/server';
import { guard, fail, dbFail } from '@/lib/guard';
import { idParam } from '@/lib/validators';

type Ctx = { params: Promise<{ id: string }> };

// Customer cancels their own order while it is still 'placed'. Stock and points are returned.
export async function POST(req: Request, { params }: Ctx) {
  const id = idParam.safeParse((await params).id);
  if (!id.success) return fail('Invalid input.', 400);
  const g = await guard(req);
  if (g.res) return g.res;
  const { error } = await g.supabase.rpc('cancel_order', { p_order: id.data });
  if (error) return dbFail(error, 'Could not cancel.');
  return NextResponse.json({ ok: true });
}
