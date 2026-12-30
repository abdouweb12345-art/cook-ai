import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';

/**
 * Checks whether the signed-in user holds an active entitlement
 * for `digital_book` or `bundle`. Never relies on a specific payment gateway.
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: 'local',
      hasFullAccess: false,
      reason: 'local_preview',
    });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({
      mode: 'local',
      hasFullAccess: false,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({
      mode: 'supabase',
      hasFullAccess: false,
      reason: 'unauthenticated',
    });
  }

  const { data: entitlements } = await supabase
    .from('entitlements')
    .select('feature, status, expires_at')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .in('feature', ['digital_book', 'bundle']);

  const now = Date.now();
  const active = (entitlements ?? []).some(
    (row) => !row.expires_at || new Date(row.expires_at).getTime() > now
  );

  return NextResponse.json({
    mode: 'supabase',
    hasFullAccess: active,
    reason: active ? 'entitled' : 'locked',
  });
}
