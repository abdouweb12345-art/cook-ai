-- ============================================================================
-- PantryAI — Initial PostgreSQL / Supabase Schema (Phase 2)
-- Includes: Core tables, Row Level Security (RLS), auto-profile trigger,
-- and atomic AI daily quota check RPC.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  locale text not null default 'ar' check (locale in ('ar', 'fr', 'en')),
  default_servings integer not null default 4 check (default_servings between 1 and 20),
  preferred_cuisines text[] not null default array['algerian', 'arabic']::text[],
  dietary_exclusions text[] not null default array[]::text[],
  currency text not null default 'DZD' check (currency in ('DZD', 'EUR', 'USD')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Ingredients Catalog (multilingual staples & Darja/Arabic/French aliases)
create table if not exists public.ingredients_catalog (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_fr text not null,
  name_en text not null,
  aliases text[] not null default array[]::text[],
  category text not null check (category in ('produce', 'dairy', 'grain', 'spice', 'protein', 'pantry', 'other')),
  default_unit text not null default 'pcs',
  typical_shelf_life_days integer,
  approx_price_dzd numeric(10, 2),
  created_at timestamptz not null default now()
);

-- 3. Kitchen Pantry Items (user inventory)
create table if not exists public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  catalog_id uuid references public.ingredients_catalog (id) on delete set null,
  custom_name text,
  quantity numeric(10, 2),
  unit text,
  expiry_date date,
  status text not null default 'active' check (status in ('active', 'consumed', 'discarded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pantry_item_has_name check (catalog_id is not null or (custom_name is not null and length(trim(custom_name)) > 0))
);

create index if not exists idx_pantry_items_user_status on public.pantry_items (user_id, status);
create index if not exists idx_pantry_items_expiry on public.pantry_items (user_id, expiry_date) where status = 'active';

-- 4. Recipes (cached, curated, and AI-generated)
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'ai' check (source in ('ai', 'curated', 'cached')),
  cache_hash text unique,
  locale text not null default 'ar' check (locale in ('ar', 'fr', 'en')),
  cuisine text not null check (cuisine in ('algerian', 'arabic', 'mediterranean', 'international')),
  title text not null,
  summary text not null default '',
  prep_minutes integer not null default 15 check (prep_minutes >= 0),
  cook_minutes integer not null default 20 check (cook_minutes >= 0),
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  servings integer not null default 4 check (servings between 1 and 20),
  ingredients_json jsonb not null default '[]'::jsonb,
  steps_json jsonb not null default '[]'::jsonb,
  substitutions_json jsonb not null default '[]'::jsonb,
  est_cost_tier text not null default 'low' check (est_cost_tier in ('low', 'medium', 'high')),
  image_url text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_recipes_lookup on public.recipes (locale, cuisine, source);

-- 5. Cookbook Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

-- 6. Saved Recipes (user cookbook)
create table if not exists public.saved_recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  collection_id uuid references public.collections (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, recipe_id)
);

-- 7. Meal Plans (Phase 5)
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  days_count integer not null check (days_count between 1 and 14),
  servings integer not null default 4 check (servings between 1 and 20),
  budget_amount numeric(10, 2),
  currency text not null default 'DZD',
  preferences_json jsonb not null default '{}'::jsonb,
  start_date date,
  created_at timestamptz not null default now()
);

-- 8. Meal Plan Items (Phase 5)
create table if not exists public.meal_plan_items (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid not null references public.meal_plans (id) on delete cascade,
  day_index integer not null check (day_index >= 1),
  slot text not null check (slot in ('breakfast', 'lunch', 'dinner', 'snack')),
  recipe_id uuid references public.recipes (id) on delete set null,
  custom_title text,
  missing_ingredients_json jsonb not null default '[]'::jsonb
);

-- 9. AI Usage Logs (quota tracking & cost observability)
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  action text not null check (action in ('generate_recipe', 'meal_plan', 'substitute')),
  provider text not null,
  model text not null,
  cache_hit boolean not null default false,
  tokens_in integer,
  tokens_out integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_usage_user_day on public.ai_usage_logs (user_id, created_at desc);

-- 10. Entitlements (payment-agnostic feature & digital book access)
create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  feature text not null check (feature in ('premium_app', 'digital_book', 'bundle')),
  status text not null default 'active' check (status in ('active', 'revoked', 'expired')),
  source text not null default 'manual_grant' check (source in ('manual_grant', 'promo', 'payment')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_entitlements_user_feature on public.entitlements (user_id, feature, status);

-- ============================================================================
-- Updated-at trigger helper
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_pantry_items_updated_at on public.pantry_items;
create trigger trg_pantry_items_updated_at
  before update on public.pantry_items
  for each row execute function public.set_updated_at();

-- Auto-create profile row on new Auth user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(
      case when (new.raw_user_meta_data ->> 'locale') in ('ar', 'fr', 'en')
        then new.raw_user_meta_data ->> 'locale'
        else null
      end,
      'ar'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.ingredients_catalog enable row level security;
alter table public.pantry_items enable row level security;
alter table public.recipes enable row level security;
alter table public.collections enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.meal_plans enable row level security;
alter table public.meal_plan_items enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.entitlements enable row level security;

-- Profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Ingredients catalog (public read-only)
drop policy if exists "catalog_select_all" on public.ingredients_catalog;
create policy "catalog_select_all" on public.ingredients_catalog
  for select using (true);

-- Pantry items
drop policy if exists "pantry_select_own" on public.pantry_items;
create policy "pantry_select_own" on public.pantry_items
  for select using (auth.uid() = user_id);
drop policy if exists "pantry_insert_own" on public.pantry_items;
create policy "pantry_insert_own" on public.pantry_items
  for insert with check (auth.uid() = user_id);
drop policy if exists "pantry_update_own" on public.pantry_items;
create policy "pantry_update_own" on public.pantry_items
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "pantry_delete_own" on public.pantry_items;
create policy "pantry_delete_own" on public.pantry_items
  for delete using (auth.uid() = user_id);

-- Recipes (curated/cached readable by all; user-created readable/writable by owner)
drop policy if exists "recipes_select_visible" on public.recipes;
create policy "recipes_select_visible" on public.recipes
  for select using (source in ('curated', 'cached') or created_by = auth.uid());
drop policy if exists "recipes_insert_own" on public.recipes;
create policy "recipes_insert_own" on public.recipes
  for insert with check (auth.uid() = created_by);
drop policy if exists "recipes_delete_own" on public.recipes;
create policy "recipes_delete_own" on public.recipes
  for delete using (auth.uid() = created_by);

-- Collections
drop policy if exists "collections_all_own" on public.collections;
create policy "collections_all_own" on public.collections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Saved recipes
drop policy if exists "saved_recipes_all_own" on public.saved_recipes;
create policy "saved_recipes_all_own" on public.saved_recipes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Meal plans
drop policy if exists "meal_plans_all_own" on public.meal_plans;
create policy "meal_plans_all_own" on public.meal_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Meal plan items (scoped through parent meal_plan ownership)
drop policy if exists "meal_plan_items_all_own" on public.meal_plan_items;
create policy "meal_plan_items_all_own" on public.meal_plan_items
  for all using (
    exists (
      select 1 from public.meal_plans mp
      where mp.id = meal_plan_id and mp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.meal_plans mp
      where mp.id = meal_plan_id and mp.user_id = auth.uid()
    )
  );

-- AI usage logs (users can only read their own usage; inserts happen via server role/RPC)
drop policy if exists "ai_usage_select_own" on public.ai_usage_logs;
create policy "ai_usage_select_own" on public.ai_usage_logs
  for select using (auth.uid() = user_id);

-- Entitlements (users can only read their own; writes happen via server role)
drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own" on public.entitlements
  for select using (auth.uid() = user_id);

-- ============================================================================
-- Helper RPC: get remaining daily AI quota for current user
-- ============================================================================
create or replace function public.get_daily_ai_usage(p_user_id uuid)
returns integer
language sql
security definer set search_path = public
as $$
  select count(*)::integer
  from public.ai_usage_logs
  where user_id = p_user_id
    and cache_hit = false
    and created_at >= date_trunc('day', now());
$$;

-- ============================================================================
-- Role Grants (required for Supabase Data API roles alongside RLS policies)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant select on public.ingredients_catalog to anon, authenticated, service_role;
grant select on public.recipes to anon, authenticated;
grant insert, delete on public.recipes to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.pantry_items to authenticated;
grant select, insert, update, delete on public.collections to authenticated;
grant select, insert, update, delete on public.saved_recipes to authenticated;
grant select, insert, update, delete on public.meal_plans to authenticated;
grant select, insert, update, delete on public.meal_plan_items to authenticated;
grant select on public.ai_usage_logs to authenticated;
grant select on public.entitlements to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function public.get_daily_ai_usage(uuid) to authenticated, service_role;
