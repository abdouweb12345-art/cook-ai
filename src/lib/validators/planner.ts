import { z } from 'zod';
import {
  costTierSchema,
  cuisineSchema,
  localeSchema,
} from './recipe';

export const budgetTierSchema = z.enum(['low', 'medium', 'flexible']);
export const mealSlotSchema = z.enum(['breakfast', 'lunch', 'dinner']);

export const generatePlanInputSchema = z.object({
  days: z.number().int().min(1).max(7).default(3),
  servings: z.number().int().min(1).max(16).default(4),
  budgetTier: budgetTierSchema.default('low'),
  budgetAmount: z.number().positive().max(1000000).optional(),
  currency: z.enum(['DZD', 'EUR', 'USD']).default('DZD'),
  cuisine: cuisineSchema.or(z.literal('any')).default('any'),
  pantryIngredients: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  dietaryExclusions: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
  preferencesNote: z.string().trim().max(240).optional(),
  locale: localeSchema.default('ar'),
});

export type GeneratePlanInput = z.infer<typeof generatePlanInputSchema>;

export const plannedMealSchema = z.object({
  slot: mealSlotSchema,
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(3).max(260),
  est_cost_tier: costTierSchema,
  prep_minutes: z.number().int().min(5).max(180),
  uses_pantry: z.array(z.string().trim().min(1)).default([]),
  missing: z.array(z.string().trim().min(1)).default([]),
});

export const plannedDaySchema = z.object({
  day: z.number().int().min(1).max(7),
  meals: z.array(plannedMealSchema).min(1).max(4),
});

export const generatePlanOutputSchema = z.object({
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(5).max(360),
  budget_tip: z.string().trim().min(5).max(300),
  days: z.array(plannedDaySchema).min(1).max(7),
  shopping_list: z.array(z.string().trim().min(1)).max(40).default([]),
});

export type PlannedMeal = z.infer<typeof plannedMealSchema>;
export type PlannedDay = z.infer<typeof plannedDaySchema>;
export type GeneratedMealPlan = z.infer<typeof generatePlanOutputSchema>;

export interface SavedMealPlanRecord {
  id: string;
  createdAt: string;
  daysCount: number;
  servings: number;
  budgetTier: z.infer<typeof budgetTierSchema>;
  budgetAmount?: number;
  currency: 'DZD' | 'EUR' | 'USD';
  checkedItems: string[];
  plan: GeneratedMealPlan;
}
