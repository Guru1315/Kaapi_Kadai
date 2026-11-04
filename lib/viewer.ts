import { cache } from 'react';
import { serverClient } from './supabase';
import type { Profile } from './types';

// The signed-in user and their profile, fetched once per request and shared
// between the shop layout and whichever page is rendering.
export const getViewer = cache(async () => {
  const sb = await serverClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { sb, user: null, profile: null, setupNeeded: false };
  const { data, error } = await sb
    .from('profiles')
    .select('id,role,full_name,phone,address,pincode,kaapi_points')
    .eq('id', user.id)
    .maybeSingle();
  // 42703 = column missing: schema.sql ran but supabase/expand.sql hasn't yet.
  if (error?.code === '42703') {
    const { data: basic } = await sb.from('profiles').select('id,role').eq('id', user.id).maybeSingle();
    return {
      sb, user, setupNeeded: true,
      profile: basic ? ({ ...basic, full_name: null, phone: null, address: null, pincode: null, kaapi_points: 0 } as Profile) : null,
    };
  }
  return { sb, user, profile: (data as Profile | null), setupNeeded: false };
});
