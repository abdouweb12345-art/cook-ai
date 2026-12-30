import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { generateRecipesInputSchema } from '@/lib/validators/recipe';
import {
  generateRecipesForUser,
  QuotaExceededError,
} from '@/lib/services/recipe-service';
import { AIBusyError } from '@/lib/ai/providers/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = generateRecipesInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid request input.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    let userId: string | null = null;
    const supabaseReady = isSupabaseConfigured();
    const aiProvider = (process.env.AI_PROVIDER ?? 'mock').toLowerCase();

    if (supabaseReady) {
      const supabase = await createClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        userId = user?.id ?? null;

        // Require authentication before spending live paid/metered LLM tokens
        if (!userId && aiProvider !== 'mock') {
          return NextResponse.json(
            { error: 'Authentication required to generate live AI recipes.' },
            { status: 401 }
          );
        }
      }
    }

    const result = await generateRecipesForUser(parsed.data, userId);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof QuotaExceededError) {
      return NextResponse.json(
        { error: error.message, code: 'QUOTA_EXCEEDED' },
        { status: 429 }
      );
    }

    if (error instanceof AIBusyError) {
      return NextResponse.json(
        {
          error: 'AI model is temporarily busy. Please retry in a few seconds.',
          code: 'AI_BUSY',
        },
        { status: 503 }
      );
    }

    console.error('[api/recipes/generate] failed:', error);
    return NextResponse.json(
      { error: 'Failed to generate recipes. Please try again.' },
      { status: 500 }
    );
  }
}
