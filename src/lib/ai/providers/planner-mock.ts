import {
  canonicalizeIngredient,
  isIngredientOwned,
} from '../../services/ingredient-match';
import type {
  GeneratePlanInput,
  GeneratedMealPlan,
  PlannedDay,
  PlannedMeal,
} from '@/lib/validators/planner';
import type { Locale } from '@/types/database';

type LocaleStr = Record<Locale, string>;

interface MealTemplate {
  slot: 'breakfast' | 'lunch' | 'dinner';
  cuisine: 'algerian' | 'arabic' | 'mediterranean' | 'international';
  cost: 'low' | 'medium';
  prepMinutes: number;
  title: LocaleStr;
  description: LocaleStr;
  ingredients: { canonical: string; label: LocaleStr }[];
}

const MEAL_TEMPLATES: MealTemplate[] = [
  // Breakfast
  {
    slot: 'breakfast',
    cuisine: 'algerian',
    cost: 'low',
    prepMinutes: 10,
    title: { ar: 'فطور بيتي بالبيض والخبز والزيتون', fr: 'Petit-déjeuner œufs, pain et huile d’olive', en: 'Home Eggs, Bread & Olive Oil Breakfast' },
    description: { ar: 'بداية مشبعة واقتصادية تمنح طاقة صباحية بمكونات أساسية.', fr: 'Un matin nourrissant et économique avec des basiques du placard.', en: 'A filling, low-cost start built from everyday staples.' },
    ingredients: [
      { canonical: 'egg', label: { ar: 'بيض', fr: 'Œufs', en: 'Eggs' } },
      { canonical: 'bread', label: { ar: 'خبز', fr: 'Pain', en: 'Bread' } },
      { canonical: 'olive oil', label: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' } },
    ],
  },
  {
    slot: 'breakfast',
    cuisine: 'arabic',
    cost: 'low',
    prepMinutes: 10,
    title: { ar: 'ياغورت أو حليب مع سميد محمّص أو فاكهة', fr: 'Bol lait/yaourt et semoule douce', en: 'Yogurt or Milk Morning Bowl' },
    description: { ar: 'خيار صباحي خفيف وسريع للطلبة والعائلات.', fr: 'Léger et rapide pour les matins pressés.', en: 'Quick, light morning option for busy weekdays.' },
    ingredients: [
      { canonical: 'yogurt', label: { ar: 'ياغورت طبيعي', fr: 'Yaourt nature', en: 'Plain yogurt' } },
      { canonical: 'milk', label: { ar: 'حليب', fr: 'Lait', en: 'Milk' } },
    ],
  },
  {
    slot: 'breakfast',
    cuisine: 'mediterranean',
    cost: 'low',
    prepMinutes: 12,
    title: { ar: 'شطيرة طماطم وجبن بزيت الزيتون', fr: 'Tartines tomate, fromage et huile d’olive', en: 'Tomato, Cheese & Olive Oil Toast' },
    description: { ar: 'مذاق متوسطي منعش وسهل التحضير دون هدر.', fr: 'Savoureux et simple pour écouler les tomates mûres.', en: 'Fresh savory toast that puts ripe tomatoes to use.' },
    ingredients: [
      { canonical: 'tomato', label: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' } },
      { canonical: 'cheese', label: { ar: 'جبن', fr: 'Fromage', en: 'Cheese' } },
      { canonical: 'olive oil', label: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' } },
    ],
  },
  // Lunch
  {
    slot: 'lunch',
    cuisine: 'algerian',
    cost: 'low',
    prepMinutes: 30,
    title: { ar: 'عدس جزائري دافئ بالجزر والبطاطا', fr: 'Lentilles mijotées aux carottes et pommes de terre', en: 'Algerian-Style Lentil & Vegetable Stew' },
    description: { ar: 'وجبة غداء مشبعة وغنية بالبروتين النباتي وبتكلفة منخفضة.', fr: 'Un grand classique nourrissant et très économique.', en: 'Hearty, high-fiber budget stew that keeps well for leftovers.' },
    ingredients: [
      { canonical: 'lentils', label: { ar: 'عدس', fr: 'Lentilles', en: 'Lentils' } },
      { canonical: 'carrot', label: { ar: 'جزر', fr: 'Carotte', en: 'Carrot' } },
      { canonical: 'onion', label: { ar: 'بصل', fr: 'Oignon', en: 'Onion' } },
      { canonical: 'potato', label: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' } },
    ],
  },
  {
    slot: 'lunch',
    cuisine: 'algerian',
    cost: 'low',
    prepMinutes: 35,
    title: { ar: 'شكشوكة بطاطا وطماطم مع بيض', fr: 'Chakchouka pommes de terre, tomate et œufs', en: 'Potato & Tomato Chakchouka with Eggs' },
    description: { ar: 'غداء عائلي محبوب يجمع البساطة والمذاق الأصيل.', fr: 'Un plat familial chaleureux à petit budget.', en: 'Comforting family skillet built on affordable produce.' },
    ingredients: [
      { canonical: 'potato', label: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' } },
      { canonical: 'tomato', label: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' } },
      { canonical: 'egg', label: { ar: 'بيض', fr: 'Œufs', en: 'Eggs' } },
      { canonical: 'onion', label: { ar: 'بصل', fr: 'Oignon', en: 'Onion' } },
    ],
  },
  {
    slot: 'lunch',
    cuisine: 'arabic',
    cost: 'medium',
    prepMinutes: 35,
    title: { ar: 'أرز متبّل مع صدر دجاج وخضر', fr: 'Riz épicé au poulet et légumes', en: 'Spiced Chicken & Vegetable Rice' },
    description: { ar: 'طبق متوازن في قدر واحد يسهل مضاعفته لليوم التالي.', fr: 'Un plat complet en une poêle, facile à préparer à l’avance.', en: 'One-pot balanced lunch ideal for cooking ahead.' },
    ingredients: [
      { canonical: 'chicken', label: { ar: 'صدر دجاج', fr: 'Blanc de poulet', en: 'Chicken breast' } },
      { canonical: 'rice', label: { ar: 'أرز', fr: 'Riz', en: 'Rice' } },
      { canonical: 'carrot', label: { ar: 'جزر', fr: 'Carotte', en: 'Carrot' } },
      { canonical: 'onion', label: { ar: 'بصل', fr: 'Oignon', en: 'Onion' } },
    ],
  },
  {
    slot: 'lunch',
    cuisine: 'mediterranean',
    cost: 'low',
    prepMinutes: 20,
    title: { ar: 'معكرونة بصلصة الطماطم والتونة', fr: 'Pâtes sauce tomate et thon', en: 'Tomato & Tuna Pasta' },
    description: { ar: 'غداء سريع من المؤنة المنزلية بأقل عدد من المكونات.', fr: 'Rapide et économique à partir du placard.', en: 'Pantry-first 20-minute lunch with minimal cost.' },
    ingredients: [
      { canonical: 'pasta', label: { ar: 'معكرونة', fr: 'Pâtes', en: 'Pasta' } },
      { canonical: 'tomato', label: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' } },
      { canonical: 'tuna', label: { ar: 'تونة معلبة', fr: 'Thon en conserve', en: 'Canned tuna' } },
    ],
  },
  // Dinner
  {
    slot: 'dinner',
    cuisine: 'algerian',
    cost: 'low',
    prepMinutes: 25,
    title: { ar: 'شوربة خضر بيتية خفيفة (كوسة وجزر وبطاطا)', fr: 'Velouté de légumes maison (courgette, carotte, pdt)', en: 'Light Home Vegetable Soup' },
    description: { ar: 'أفضل طريقة لتصريف الخضر المتبقية في الثلاجة لعشاء مريح.', fr: 'Parfait pour utiliser les légumes restants du frigo.', en: 'Ideal zero-waste dinner to use up leftover vegetables.' },
    ingredients: [
      { canonical: 'zucchini', label: { ar: 'كوسة', fr: 'Courgette', en: 'Zucchini' } },
      { canonical: 'carrot', label: { ar: 'جزر', fr: 'Carotte', en: 'Carrot' } },
      { canonical: 'potato', label: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' } },
      { canonical: 'onion', label: { ar: 'بصل', fr: 'Oignon', en: 'Onion' } },
    ],
  },
  {
    slot: 'dinner',
    cuisine: 'algerian',
    cost: 'low',
    prepMinutes: 25,
    title: { ar: 'معقودة بطاطا بالفرن مع سلطة طماطم', fr: 'Galettes de pommes de terre au four et salade', en: 'Baked Potato Patties & Tomato Salad' },
    description: { ar: 'عشاء مقرمش وخفيف يحبّه الكبار والصغار.', fr: 'Croustillant, économique et apprécié de toute la famille.', en: 'Crispy, budget-friendly dinner everyone enjoys.' },
    ingredients: [
      { canonical: 'potato', label: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' } },
      { canonical: 'egg', label: { ar: 'بيض', fr: 'Œufs', en: 'Eggs' } },
      { canonical: 'flour', label: { ar: 'فرينة', fr: 'Farine', en: 'Flour' } },
      { canonical: 'tomato', label: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' } },
    ],
  },
  {
    slot: 'dinner',
    cuisine: 'mediterranean',
    cost: 'low',
    prepMinutes: 20,
    title: { ar: 'سلطة حمص دافئة بالفلفل والمعدنوس والليمون', fr: 'Salade tiède de pois chiches, poivron et citron', en: 'Warm Chickpea, Pepper & Lemon Bowl' },
    description: { ar: 'عشاء نباتي منعش وسريع التحضير ومنخفض التكلفة.', fr: 'Un dîner léger, nutritif et très abordable.', en: 'Light, protein-packed plant dinner on a small budget.' },
    ingredients: [
      { canonical: 'chickpeas', label: { ar: 'حمص', fr: 'Pois chiches', en: 'Chickpeas' } },
      { canonical: 'bell pepper', label: { ar: 'فلفل حلو', fr: 'Poivron', en: 'Bell pepper' } },
      { canonical: 'parsley', label: { ar: 'معدنوس', fr: 'Persil', en: 'Parsley' } },
      { canonical: 'lemon', label: { ar: 'ليمون', fr: 'Citron', en: 'Lemon' } },
    ],
  },
  {
    slot: 'dinner',
    cuisine: 'international',
    cost: 'medium',
    prepMinutes: 25,
    title: { ar: 'مقلاة معكرونة بالخضر والجبن الذائب', fr: 'Poêlée de pâtes aux légumes et fromage', en: 'Skillet Veggie & Cheese Pasta' },
    description: { ar: 'تُكيَّف بسهولة مع أي خضر متوفرة في مطبخك.', fr: 'S’adapte à tous les légumes disponibles chez vous.', en: 'Easily adapts to whatever veggies are sitting in your fridge.' },
    ingredients: [
      { canonical: 'pasta', label: { ar: 'معكرونة', fr: 'Pâtes', en: 'Pasta' } },
      { canonical: 'zucchini', label: { ar: 'كوسة', fr: 'Courgette', en: 'Zucchini' } },
      { canonical: 'cheese', label: { ar: 'جبن', fr: 'Fromage', en: 'Cheese' } },
      { canonical: 'garlic', label: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' } },
    ],
  },
];

export function generateMockMealPlan(input: GeneratePlanInput): GeneratedMealPlan {
  const locale = input.locale;
  const userCanonicals = new Set(
    input.pantryIngredients.map(canonicalizeIngredient).filter(Boolean)
  );
  const exclusions = new Set(
    input.dietaryExclusions.map(canonicalizeIngredient).filter(Boolean)
  );

  function filterSlot(slot: 'breakfast' | 'lunch' | 'dinner') {
    const candidates = MEAL_TEMPLATES.filter((m) => {
      if (m.slot !== slot) return false;
      if (input.budgetTier === 'low' && m.cost === 'medium') return false;
      if (
        m.ingredients.some((ing) => exclusions.has(ing.canonical))
      ) {
        return false;
      }
      return true;
    });

    const pool =
      candidates.length > 0
        ? candidates
        : MEAL_TEMPLATES.filter((m) => m.slot === slot);

    // Score by cuisine preference + pantry matches
    return pool
      .map((m) => {
        const pantryHits = m.ingredients.filter((ing) =>
          isIngredientOwned(ing.canonical, userCanonicals)
        ).length;
        const cuisineBonus =
          input.cuisine !== 'any' && m.cuisine === input.cuisine ? 2 : 0;
        return { m, score: pantryHits * 3 + cuisineBonus };
      })
      .sort((a, b) => b.score - a.score)
      .map((x) => x.m);
  }

  const breakfasts = filterSlot('breakfast');
  const lunches = filterSlot('lunch');
  const dinners = filterSlot('dinner');

  const missingSet = new Set<string>();
  const days: PlannedDay[] = [];

  for (let d = 1; d <= input.days; d++) {
    const chosen = [
      breakfasts[(d - 1) % breakfasts.length],
      lunches[(d - 1) % lunches.length],
      dinners[(d - 1) % dinners.length],
    ];

    const meals: PlannedMeal[] = chosen.map((tpl) => {
      const usesPantry: string[] = [];
      const missing: string[] = [];

      for (const ing of tpl.ingredients) {
        const label = ing.label[locale];
        if (isIngredientOwned(ing.canonical, userCanonicals)) {
          usesPantry.push(label);
        } else {
          missing.push(label);
          missingSet.add(label);
        }
      }

      return {
        slot: tpl.slot,
        title: tpl.title[locale],
        description: tpl.description[locale],
        est_cost_tier: tpl.cost,
        prep_minutes: tpl.prepMinutes,
        uses_pantry: usesPantry,
        missing,
      };
    });

    days.push({ day: d, meals });
  }

  const titles: LocaleStr = {
    ar: `خطة وجبات ذكية لمدة ${input.days} أيام`,
    fr: `Planning malin sur ${input.days} jours`,
    en: `Smart ${input.days}-Day Meal Plan`,
  };

  const summaries: LocaleStr = {
    ar: `خطة متوازنة لـ ${input.servings} أشخاص تعطي الأولوية للمكونات المتوفرة لديك وتقلّل المشتريات الإضافية.`,
    fr: `Un planning équilibré pour ${input.servings} personnes qui priorise votre stock pour limiter les achats.`,
    en: `A practical plan for ${input.servings} people prioritizing your existing pantry to minimize extra shopping.`,
  };

  const tips: LocaleStr = {
    ar: input.budgetAmount
      ? `تم التخطيط بمرونة لتقريب الإنفاق من سقف ${input.budgetAmount} ${input.currency} عبر تكرار الأساسيات (البطاطا، البصل، الحبوب). ملاحظة: الأسعار الفعلية تختلف حسب السوق والموسم.`
      : 'كرّر المكونات الأساسية بين الوجبات (مثل البطاطا والطماطم والبصل) واطبخ كميات تكفي ليومين لتوفير الوقت والمال.',
    fr: input.budgetAmount
      ? `Conçu autour d’un objectif de ${input.budgetAmount} ${input.currency} en réutilisant les basiques (pommes de terre, oignons, légumineuses). Les prix réels varient selon le marché.`
      : 'Réutilisez les mêmes légumes de base sur plusieurs repas et doublez les portions de légumineuses pour économiser.',
    en: input.budgetAmount
      ? `Built to aim near ${input.budgetAmount} ${input.currency} by reusing shared staples (potatoes, onions, legumes). Actual grocery prices vary by city and season.`
      : 'Reuse shared staples across multiple days and batch-cook legumes like lentils or chickpeas to lower cost and prep time.',
  };

  return {
    title: titles[locale],
    summary: summaries[locale],
    budget_tip: tips[locale],
    days,
    shopping_list: Array.from(missingSet),
  };
}
