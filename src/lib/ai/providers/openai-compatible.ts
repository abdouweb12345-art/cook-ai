import {
  generateRecipesOutputSchema,
  type GenerateRecipesInput,
} from '@/lib/validators/recipe';
import { buildRecipePrompt } from '../prompts';
import type { AIGenerateResult, AIProvider } from '../types';

export class OpenAICompatibleProvider implements AIProvider {
  readonly name = 'openai_compatible';
  readonly model: string;
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(
    apiKey: string,
    model = 'gpt-4o-mini',
    baseUrl = 'https://api.openai.com/v1'
  ) {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  async generateRecipes(input: GenerateRecipesInput): Promise<AIGenerateResult> {
    const { systemInstruction, userPrompt } = buildRecipePrompt(input);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.65,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(
        `AI API request failed (${response.status}): ${errorText.slice(0, 200)}`
      );
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    const rawText = payload.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new Error('AI provider returned an empty response.');
    }

    const cleaned = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsedJson = JSON.parse(cleaned);
    const validated = generateRecipesOutputSchema.parse(parsedJson);

    return {
      recipes: validated.recipes,
      provider: this.name,
      model: this.model,
      usage: {
        tokensIn: payload.usage?.prompt_tokens,
        tokensOut: payload.usage?.completion_tokens,
      },
    };
  }
}
