import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { saveRecipeRequestSchema } from '@/lib/validators/recipe';

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ mode: 'local', items: [], collections: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [{ data: collections }, { data: saved }] = await Promise.all([
    supabase
      .from('collections')
      .select('id, name, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('saved_recipes')
      .select(
        `id, collection_id, notes, created_at,
         recipes (id, title, summary, cuisine, prep_minutes, cook_minutes, difficulty, servings, est_cost_tier, ingredients_json, steps_json, substitutions_json)`
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    mode: 'supabase',
    collections: collections ?? [],
    items: saved ?? [],
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ mode: 'local' }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = saveRecipeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid recipe payload.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { recipe, collectionId, collectionName, notes, locale } = parsed.data;

  // Resolve or create collection if a new name was provided
  let resolvedCollectionId: string | null = collectionId ?? null;
  if (!resolvedCollectionId && collectionName) {
    const { data: createdCol, error: colErr } = await supabase
      .from('collections')
      .insert({ user_id: user.id, name: collectionName })
      .select('id')
      .single();
    if (!colErr && createdCol) {
      resolvedCollectionId = createdCol.id;
    }
  }

  // Insert recipe owned by user
  const { data: recipeRow, error: recipeErr } = await supabase
    .from('recipes')
    .insert({
      source: 'ai',
      locale,
      cuisine: recipe.cuisine,
      title: recipe.title,
      summary: recipe.summary,
      prep_minutes: recipe.prep_minutes,
      cook_minutes: recipe.cook_minutes,
      difficulty: recipe.difficulty,
      servings: recipe.servings,
      est_cost_tier: recipe.est_cost_tier,
      ingredients_json: recipe.ingredients,
      steps_json: recipe.steps,
      substitutions_json: recipe.substitutions,
      created_by: user.id,
    })
    .select('id')
    .single();

  if (recipeErr || !recipeRow) {
    return NextResponse.json(
      { error: recipeErr?.message ?? 'Failed to save recipe.' },
      { status: 500 }
    );
  }

  const { data: savedRow, error: savedErr } = await supabase
    .from('saved_recipes')
    .upsert(
      {
        user_id: user.id,
        recipe_id: recipeRow.id,
        collection_id: resolvedCollectionId,
        notes: notes ?? null,
      },
      { onConflict: 'user_id,recipe_id' }
    )
    .select('id, collection_id')
    .single();

  if (savedErr) {
    return NextResponse.json({ error: savedErr.message }, { status: 500 });
  }

  return NextResponse.json({
    mode: 'supabase',
    savedId: savedRow.id,
    collectionId: savedRow.collection_id,
    recipeId: recipeRow.id,
  });
}
