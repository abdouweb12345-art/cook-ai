import type { AIProvider } from './types';
import { GeminiAIProvider } from './providers/gemini';
import { MockAIProvider } from './providers/mock';
import { OpenAICompatibleProvider } from './providers/openai-compatible';

/**
 * Modular server-side AI provider factory.
 * Falls back safely to MockAIProvider whenever no API key is configured,
 * ensuring $0 development and preventing crashes.
 */
export function getAIProvider(): AIProvider {
  const providerName = (process.env.AI_PROVIDER ?? 'mock').toLowerCase();
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();

  if (providerName === 'gemini' && apiKey) {
    return new GeminiAIProvider(apiKey, model || 'gemini-3.5-flash-lite');
  }

  if (providerName === 'openai_compatible' && apiKey) {
    return new OpenAICompatibleProvider(
      apiKey,
      model || 'gpt-4o-mini',
      process.env.AI_BASE_URL?.trim() || 'https://api.openai.com/v1'
    );
  }

  return new MockAIProvider();
}
