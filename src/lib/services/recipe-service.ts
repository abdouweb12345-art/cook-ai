import { createHash } from 'crypto';
import { getAIProvider } from '@/lib/ai';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  canonicalizeIngredient,
  isIngredientOwned,
} from '@/lib/services/ingredient-match';
import type {
  GenerateRecipesInput,
  GeneratedRecipe,
  RecipeResult,
} from '@/lib/validators/recipe';

export function buildRecipeCacheHash(input: GenerateRecipesInput): string {
  const sortedIngredients = [
    ...new Set(input.ingredients.map(canonicalizeIngredient).filter(Boolean)),
  ].sort();
  const sortedExclusions = [
    ...new Set(
      input.dietaryExclusions.map(canonicalizeIngredient).filter(Boolean)
    ),
  ].sort();

  const key = JSON.stringify({
    v: 1,
    locale: input.locale,
    cuisine: input.cuisine,
    servings: input.servings,
    maxMinutes: input.maxMinutes ?? null,
    ingredients: sortedIngredients,
    exclusions: sortedExclusions,
  });

  return createHash('sha256').update(key).digest('hex');
}

function enrichRecipe(
  recipe: GeneratedRecipe,
  userCanonicals: Set<string>,
  source: RecipeResult['source'],
  idPrefix: string,
  index: number
): RecipeResult {
  const ingredients = recipe.ingredients.map((ing) => ({
    ...ing,
    owned: ing.owned || isIngredientOwned(ing.name, userCanonicals),
  }));
  const matchCount = ingredients.filter((i) => i.owned).length;
  const missingCount = ingredients.filter((i) => !i.owned && !i.optional).length;

  return {
    ...recipe,
    id: `${idPrefix}-${index}`,
    source,
    ingredients,
    match_count: matchCount,
    missing_count: missingCount,
  };
}

export interface GenerateRecipesServiceResult {
  recipes: RecipeResult[];
  provider: string;
  model: string;
  cacheHit: boolean;
  quota: {
    used: number;
    limit: number;
    remaining: number;
  };
}

export class QuotaExceededError extends Error {
  constructor(public readonly limit: number) {
    super(`Daily AI generation limit reached (${limit}).`);
    this.name = 'QuotaExceededError';
  }
}

export async function generateRecipesForUser(
  input: GenerateRecipesInput,
  userId: string | null
): Promise<GenerateRecipesServiceResult> {
  const limit = Number(process.env.FREE_TIER_DAILY_AI_LIMIT ?? 10) || 10;
  const cacheHash = buildRecipeCacheHash(input);
  const userCanonicals = new Set(
    input.ingredients.map(canonicalizeIngredient).filter(Boolean)
  );
  const admin = createAdminClient();
  const provider = getAIProvider();

  let usedToday = 0;

  if (admin && userId) {
    const { data: usageCount } = await admin.rpc('get_daily_ai_usage', {
      p_user_id: userId,
    });
    usedToday = typeof usageCount === 'number' ? usageCount : 0;

    // 1. Check cached recipe match first (free, zero LLM tokens)
    const { data: cachedRows } = await admin
      .from('recipes')
      .select(
        'id, title, summary, cuisine, prep_minutes, cook_minutes, difficulty, servings, est_cost_tier, ingredients_json, steps_json, substitutions_json'
      )
      .like('cache_hash', `${cacheHash}%`)
      .limit(input.count);

    if (cachedRows && cachedRows.length > 0 && provider.name !== 'mock') {
      await admin.from('ai_usage_logs').insert({
        user_id: userId,
        action: 'generate_recipe',
        provider: 'cache',
        model: 'postgres-cache',
        cache_hit: true,
        tokens_in: 0,
        tokens_out: 0,
      });

      const cachedRecipes: RecipeResult[] = cachedRows.map((row, idx) =>
        enrichRecipe(
          {
            title: row.title,
            summary: row.summary,
            cuisine: row.cuisine,
            prep_minutes: row.prep_minutes,
            cook_minutes: row.cook_minutes,
            difficulty: row.difficulty,
            servings: row.servings,
            est_cost_tier: row.est_cost_tier,
            ingredients: row.ingredients_json,
            steps: row.steps_json,
            substitutions: row.substitutions_json,
          },
          userCanonicals,
          'cached',
          row.id,
          idx
        )
      );

      return {
        recipes: cachedRecipes,
        provider: 'cache',
        model: 'postgres-cache',
        cacheHit: true,
        quota: {
          used: usedToday,
          limit,
          remaining: Math.max(0, limit - usedToday),
        },
      };
    }

    // 2. Enforce daily quota before hitting live LLM
    if (provider.name !== 'mock' && usedToday >= limit) {
      throw new QuotaExceededError(limit);
    }
  }

  // 3. Call modular AI provider
  const aiResult = await provider.generateRecipes(input);
  const source: RecipeResult['source'] =
    aiResult.provider === 'mock' ? 'mock' : 'ai';

  // 4. Persist cache + usage logs when Supabase admin is configured
  if (admin && userId) {
    if (source === 'ai') {
      const rowsToInsert = aiResult.recipes.map((recipe, idx) => ({
        source: 'cached' as const,
        cache_hash: `${cacheHash}-${idx}`,
        locale: input.locale,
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
        created_by: userId,
      }));
      await admin
        .from('recipes')
        .upsert(rowsToInsert, { onConflict: 'cache_hash' });

      usedToday += 1;
    }

    await admin.from('ai_usage_logs').insert({
      user_id: userId,
      action: 'generate_recipe',
      provider: aiResult.provider,
      model: aiResult.model,
      cache_hit: false,
      tokens_in: aiResult.usage?.tokensIn ?? null,
      tokens_out: aiResult.usage?.tokensOut ?? null,
    });
  }

  const enriched = aiResult.recipes.map((recipe, idx) =>
    enrichRecipe(
      recipe,
      userCanonicals,
      source,
      `${source}-${cacheHash.slice(0, 10)}`,
      idx
    )
  );

  return {
    recipes: enriched,
    provider: aiResult.provider,
    model: aiResult.model,
    cacheHit: false,
    quota: {
      used: usedToday,
      limit,
      remaining: Math.max(0, limit - usedToday),
    },
  };
}
