import {
  generateRecipesOutputSchema,
  type GenerateRecipesInput,
} from '@/lib/validators/recipe';
import { buildRecipePrompt } from '../prompts';
import type { AIGenerateResult, AIProvider } from '../types';

export class AIBusyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIBusyError';
  }
}

const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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
    const candidates = Array.from(new Set([this.model, ...FALLBACK_MODELS]));

    let lastStatus = 500;
    let lastError = 'Gemini API request failed.';

    for (const candidateModel of candidates) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        candidateModel
      )}:generateContent`;

      for (let attempt = 0; attempt < 2; attempt++) {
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

        if (response.ok) {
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
            model: candidateModel,
            usage: {
              tokensIn: payload.usageMetadata?.promptTokenCount,
              tokensOut: payload.usageMetadata?.candidatesTokenCount,
            },
          };
        }

        lastStatus = response.status;
        const errorText = await response.text().catch(() => '');
        lastError = `Gemini (${candidateModel}) failed (${response.status}): ${errorText.slice(0, 220)}`;
        console.error('[GeminiAIProvider]', lastError);

        if (response.status === 503 || response.status === 429) {
          await sleep(700);
          continue;
        }
        break;
      }
    }

    if (lastStatus === 503 || lastStatus === 429) {
      throw new AIBusyError(lastError);
    }
    throw new Error(lastError);
  }
}
