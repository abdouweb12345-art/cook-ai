import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createPantryItemSchema } from '@/lib/validators/pantry';

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ mode: 'local', items: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('pantry_items')
    .select(
      'id, custom_name, quantity, unit, expiry_date, status, updated_at, catalog_id'
    )
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('expiry_date', { ascending: true, nullsFirst: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = (data ?? []).map((row) => ({
    id: row.id,
    name: row.custom_name ?? '',
    category: 'other' as const,
    quantity: row.quantity,
    unit: row.unit,
    expiryDate: row.expiry_date,
    status: row.status,
    updatedAt: row.updated_at,
  }));

  return NextResponse.json({ mode: 'supabase', items });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ mode: 'local' });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createPantryItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid pantry item.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, quantity, unit, expiryDate } = parsed.data;
  const { data, error } = await supabase
    .from('pantry_items')
    .insert({
      user_id: user.id,
      custom_name: name,
      quantity: quantity ?? null,
      unit: unit || null,
      expiry_date: expiryDate || null,
      status: 'active',
    })
    .select('id, custom_name, quantity, unit, expiry_date, status, updated_at')
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? 'Failed to add pantry item.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    mode: 'supabase',
    item: {
      id: data.id,
      name: data.custom_name ?? '',
      category: parsed.data.category,
      quantity: data.quantity,
      unit: data.unit,
      expiryDate: data.expiry_date,
      status: data.status,
      updatedAt: data.updated_at,
    },
  });
}
