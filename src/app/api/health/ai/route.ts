import { NextResponse } from 'next/server';
import { getAIProvider } from '@/lib/ai';

/**
 * Non-secret AI configuration health check.
 * Never returns API keys or sensitive values — only status booleans.
 */
export async function GET() {
  const configuredProvider = (process.env.AI_PROVIDER ?? 'mock').toLowerCase();
  const hasApiKey = Boolean(process.env.AI_API_KEY?.trim());
  const active = getAIProvider();

  return NextResponse.json({
    configuredProvider,
    hasApiKey,
    activeProvider: active.name,
    activeModel: active.model,
    fallbackTriggered:
      configuredProvider !== 'mock' && active.name === 'mock',
  });
}
