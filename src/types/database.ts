export type Locale = 'ar' | 'fr' | 'en';
export type Cuisine = 'algerian' | 'arabic' | 'mediterranean' | 'international';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type CostTier = 'low' | 'medium' | 'high';
export type PantryStatus = 'active' | 'consumed' | 'discarded';
export type IngredientCategory =
  | 'produce'
  | 'dairy'
  | 'grain'
  | 'spice'
  | 'protein'
  | 'pantry'
  | 'other';

export interface Profile {
  id: string;
  display_name: string | null;
  locale: Locale;
  default_servings: number;
  preferred_cuisines: Cuisine[];
  dietary_exclusions: string[];
  currency: 'DZD' | 'EUR' | 'USD';
  created_at: string;
  updated_at: string;
}

export interface IngredientCatalogItem {
  id: string;
  slug: string;
  name_ar: string;
  name_fr: string;
  name_en: string;
  aliases: string[];
  category: IngredientCategory;
  default_unit: string;
  typical_shelf_life_days: number | null;
  approx_price_dzd: number | null;
}

export interface PantryItem {
  id: string;
  user_id: string;
  catalog_id: string | null;
  custom_name: string | null;
  quantity: number | null;
  unit: string | null;
  expiry_date: string | null;
  status: PantryStatus;
  created_at: string;
  updated_at: string;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  unit?: string;
  owned?: boolean;
  optional?: boolean;
}

export interface RecipeSubstitution {
  missing: string;
  alternatives: string[];
  note?: string;
}

export interface Recipe {
  id: string;
  source: 'ai' | 'curated' | 'cached';
  cache_hash: string | null;
  locale: Locale;
  cuisine: Cuisine;
  title: string;
  summary: string;
  prep_minutes: number;
  cook_minutes: number;
  difficulty: Difficulty;
  servings: number;
  ingredients_json: RecipeIngredient[];
  steps_json: string[];
  substitutions_json: RecipeSubstitution[];
  est_cost_tier: CostTier;
  image_url: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Entitlement {
  id: string;
  user_id: string;
  feature: 'premium_app' | 'digital_book' | 'bundle';
  status: 'active' | 'revoked' | 'expired';
  source: 'manual_grant' | 'promo' | 'payment';
  expires_at: string | null;
  created_at: string;
}
