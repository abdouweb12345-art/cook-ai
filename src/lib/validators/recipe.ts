import { z } from 'zod';

export const localeSchema = z.enum(['ar', 'fr', 'en']);
export const cuisineSchema = z.enum([
  'algerian',
  'arabic',
  'mediterranean',
  'international',
]);
export const difficultySchema = z.enum(['easy', 'medium', 'hard']);
export const costTierSchema = z.enum(['low', 'medium', 'high']);

export const generateRecipesInputSchema = z.object({
  ingredients: z
    .array(z.string().trim().min(1).max(60))
    .min(1)
    .max(30),
  cuisine: cuisineSchema.or(z.literal('any')).default('any'),
  servings: z.number().int().min(1).max(16).default(4),
  maxMinutes: z.number().int().min(10).max(240).optional(),
  dietaryExclusions: z
    .array(z.string().trim().min(1).max(40))
    .max(15)
    .default([]),
  locale: localeSchema.default('ar'),
  count: z.number().int().min(1).max(3).default(3),
});

export type GenerateRecipesInput = z.infer<typeof generateRecipesInputSchema>;

export const recipeIngredientSchema = z.object({
  name: z.string().trim().min(1),
  amount: z.string().trim().min(1),
  unit: z.string().trim().optional(),
  owned: z.boolean().default(false),
  optional: z.boolean().default(false),
});

export const recipeSubstitutionSchema = z.object({
  missing: z.string().trim().min(1),
  alternatives: z.array(z.string().trim().min(1)).min(1).max(4),
  note: z.string().trim().optional(),
});

export const generatedRecipeSchema = z.object({
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(5).max(360),
  cuisine: cuisineSchema,
  prep_minutes: z.number().int().min(0).max(300),
  cook_minutes: z.number().int().min(0).max(480),
  difficulty: difficultySchema,
  servings: z.number().int().min(1).max(20),
  est_cost_tier: costTierSchema,
  ingredients: z.array(recipeIngredientSchema).min(2).max(30),
  steps: z.array(z.string().trim().min(3)).min(2).max(20),
  substitutions: z.array(recipeSubstitutionSchema).max(10).default([]),
});

export const generateRecipesOutputSchema = z.object({
  recipes: z.array(generatedRecipeSchema).min(1).max(3),
});

export type GeneratedRecipe = z.infer<typeof generatedRecipeSchema>;
export type GenerateRecipesOutput = z.infer<typeof generateRecipesOutputSchema>;

export interface RecipeResult extends GeneratedRecipe {
  id: string;
  source: 'ai' | 'cached' | 'mock';
  match_count: number;
  missing_count: number;
}

export const saveRecipeRequestSchema = z.object({
  recipe: generatedRecipeSchema.extend({
    id: z.string().optional(),
  }),
  collectionName: z.string().trim().max(60).optional(),
  collectionId: z.string().uuid().optional().nullable(),
  notes: z.string().trim().max(500).optional(),
  locale: localeSchema.default('ar'),
});
