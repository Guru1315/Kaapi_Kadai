import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { profileInput } from '@/lib/validators';

// Save name, phone and delivery address. Role and Kaapi Points cannot be changed
// from here: the database only grants UPDATE on these four columns.
export async function PATCH(req: Request) {
  const g = await guard(req, profileInput);
  if (g.res) return g.res;
  const { error } = await g.supabase.from('profiles').update(g.body).eq('id', g.user.id);
  if (error) return fail('Could not save your details.', 400);
  return NextResponse.json({ ok: true });
}
