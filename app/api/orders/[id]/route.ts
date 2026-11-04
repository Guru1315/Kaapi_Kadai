import { NextResponse } from 'next/server';
import { guard, fail, dbFail } from '@/lib/guard';
import { idParam, orderStatusInput } from '@/lib/validators';

type Ctx = { params: Promise<{ id: string }> };

// Owner moves an order along the tracker. set_order_status() checks is_admin() itself.
export async function PATCH(req: Request, { params }: Ctx) {
  const id = idParam.safeParse((await params).id);
  if (!id.success) return fail('Invalid input.', 400);
  const g = await guard(req, orderStatusInput);
  if (g.res) return g.res;
  const { error } = await g.supabase.rpc('set_order_status', { p_order: id.data, p_status: g.body.status });
  if (error) return dbFail(error, 'Not allowed.', 403);
  return NextResponse.json({ ok: true });
}
