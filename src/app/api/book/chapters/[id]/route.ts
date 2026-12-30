import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import {
  getChapterMetaServer,
  getChapterSectionsServer,
} from '@/lib/book/chapters-server';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const meta = getChapterMetaServer(id);

  if (!meta) {
    return NextResponse.json({ error: 'Chapter not found.' }, { status: 404 });
  }

  // Free sample chapter is always accessible
  if (meta.isFreeSample) {
    return NextResponse.json({
      id: meta.id,
      unlocked: true,
      sections: getChapterSectionsServer(meta.id) ?? [],
    });
  }

  const supabaseReady = isSupabaseConfigured();

  if (!supabaseReady) {
    const url = new URL(request.url);
    const demoRequested = url.searchParams.get('demo') === '1';
    if (!demoRequested) {
      return NextResponse.json(
        { id: meta.id, unlocked: false, reason: 'local_locked' },
        { status: 403 }
      );
    }
    return NextResponse.json({
      id: meta.id,
      unlocked: true,
      mode: 'local_demo',
      sections: getChapterSectionsServer(meta.id) ?? [],
    });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = (await supabase?.auth.getUser()) ?? { data: { user: null } };

  if (!user || !supabase) {
    return NextResponse.json(
      { id: meta.id, unlocked: false, reason: 'unauthenticated' },
      { status: 403 }
    );
  }

  const { data: entitlements } = await supabase
    .from('entitlements')
    .select('feature, status, expires_at')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .in('feature', ['digital_book', 'bundle']);

  const now = Date.now();
  const hasEntitlement = (entitlements ?? []).some(
    (row) => !row.expires_at || new Date(row.expires_at).getTime() > now
  );

  if (!hasEntitlement) {
    return NextResponse.json(
      { id: meta.id, unlocked: false, reason: 'entitlement_required' },
      { status: 403 }
    );
  }

  return NextResponse.json({
    id: meta.id,
    unlocked: true,
    mode: 'entitled',
    sections: getChapterSectionsServer(meta.id) ?? [],
  });
}
