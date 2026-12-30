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
  amount: z
    .union([z.string(), z.number()])
    .transform((v) => String(v).trim())
    .refine((v) => v.length > 0, 'amount required'),
  unit: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => v ?? undefined),
  owned: z.boolean().nullable().optional().transform((v) => Boolean(v)),
  optional: z.boolean().nullable().optional().transform((v) => Boolean(v)),
});

export const recipeSubstitutionSchema = z.object({
  missing: z.string().trim().min(1),
  alternatives: z.array(z.string().trim().min(1)).min(1).max(6),
  note: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => v ?? undefined),
});

export const generatedRecipeSchema = z.object({
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(3).max(400),
  cuisine: cuisineSchema.catch('algerian'),
  prep_minutes: z.coerce.number().int().min(0).max(300),
  cook_minutes: z.coerce.number().int().min(0).max(480),
  difficulty: difficultySchema.catch('easy'),
  servings: z.coerce.number().int().min(1).max(20),
  est_cost_tier: costTierSchema.catch('low'),
  ingredients: z.array(recipeIngredientSchema).min(2).max(30),
  steps: z.array(z.string().trim().min(2)).min(2).max(25),
  substitutions: z.array(recipeSubstitutionSchema).max(12).optional().default([]),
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
