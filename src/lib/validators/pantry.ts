import { z } from 'zod';

export const ingredientCategorySchema = z.enum([
  'produce',
  'dairy',
  'grain',
  'spice',
  'protein',
  'pantry',
  'other',
]);

export const pantryStatusSchema = z.enum(['active', 'consumed', 'discarded']);

export const createPantryItemSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: ingredientCategorySchema.default('other'),
  quantity: z.number().positive().max(10000).nullable().optional(),
  unit: z.string().trim().max(24).nullable().optional(),
  expiryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .or(z.literal('')),
});

export const updatePantryItemSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  category: ingredientCategorySchema.optional(),
  quantity: z.number().positive().max(10000).nullable().optional(),
  unit: z.string().trim().max(24).nullable().optional(),
  expiryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .or(z.literal('')),
  status: pantryStatusSchema.optional(),
});

export interface PantryRecord {
  id: string;
  name: string;
  category: z.infer<typeof ingredientCategorySchema>;
  quantity: number | null;
  unit: string | null;
  expiryDate: string | null;
  status: z.infer<typeof pantryStatusSchema>;
  updatedAt: string;
}
