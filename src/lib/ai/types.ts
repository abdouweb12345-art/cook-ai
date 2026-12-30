import type {
  GenerateRecipesInput,
  GeneratedRecipe,
} from '@/lib/validators/recipe';

export interface AIUsageMetrics {
  tokensIn?: number;
  tokensOut?: number;
}

export interface AIGenerateResult {
  recipes: GeneratedRecipe[];
  provider: string;
  model: string;
  usage?: AIUsageMetrics;
}

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  generateRecipes(input: GenerateRecipesInput): Promise<AIGenerateResult>;
}
