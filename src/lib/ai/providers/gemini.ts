import {
  generateRecipesOutputSchema,
  type GenerateRecipesInput,
} from '@/lib/validators/recipe';
import { buildRecipePrompt } from '../prompts';
import type { AIGenerateResult, AIProvider } from '../types';

export class GeminiAIProvider implements AIProvider {
  readonly name = 'gemini';
  readonly model: string;
  private readonly apiKey: string;

  constructor(apiKey: string, model = 'gemini-3.5-flash-lite') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateRecipes(input: GenerateRecipesInput): Promise<AIGenerateResult> {
    const { systemInstruction, userPrompt } = buildRecipePrompt(input);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.model
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': this.apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.65,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(
        `Gemini API request failed (${response.status}): ${errorText.slice(0, 200)}`
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
      };
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Gemini API returned an empty response.');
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
        tokensIn: payload.usageMetadata?.promptTokenCount,
        tokensOut: payload.usageMetadata?.candidatesTokenCount,
      },
    };
  }
}
