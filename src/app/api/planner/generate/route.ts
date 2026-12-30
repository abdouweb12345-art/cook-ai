import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { generatePlanInputSchema } from '@/lib/validators/planner';
import { generateMealPlanWithAI } from '@/lib/ai/planner';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = generatePlanInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid meal plan request.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const aiProvider = (process.env.AI_PROVIDER ?? 'mock').toLowerCase();
    if (isSupabaseConfigured() && aiProvider !== 'mock') {
      const supabase = await createClient();
      const {
        data: { user },
      } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
      if (!user) {
        return NextResponse.json(
          { error: 'Authentication required for live AI meal planning.' },
          { status: 401 }
        );
      }
    }

    const result = await generateMealPlanWithAI(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[api/planner/generate] failed:', error);
    return NextResponse.json(
      { error: 'Failed to generate meal plan. Please try again.' },
      { status: 500 }
    );
  }
}
