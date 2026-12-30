import type { Locale } from '@/types/database';

type LocaleStr = Record<Locale, string>;

export interface BookChapterMeta {
  id: string;
  number: number;
  readMinutes: number;
  isFreeSample: boolean;
  title: LocaleStr;
  summary: LocaleStr;
}

/**
 * Public Table of Contents metadata only (safe for client bundles).
 * Full chapter bodies live strictly server-side in `src/lib/book/chapters-server.ts`.
 */
export const SMART_KITCHEN_TOC: BookChapterMeta[] = [
  {
    id: 'chapter-1-kitchen-setup',
    number: 1,
    readMinutes: 5,
    isFreeSample: true,
    title: {
      ar: 'تنظيم المطبخ لتقليل الحيرة والهدر',
      fr: 'Organiser sa cuisine pour réduire le stress et le gaspillage',
      en: 'Setting Up a Low-Stress, Low-Waste Kitchen',
    },
    summary: {
      ar: 'كيف ترتّب الثلاجة والخزانة خلال 20 دقيقة لتعرف ما لديك فعلاً قبل أن تشتري شيئاً جديداً.',
      fr: 'Comment réorganiser le frigo et les placards en 20 minutes pour voir ce que vous avez vraiment.',
      en: 'A 20-minute fridge and pantry reset so you always see what needs to be cooked first.',
    },
  },
  {
    id: 'chapter-2-smart-storage',
    number: 2,
    readMinutes: 6,
    isFreeSample: false,
    title: {
      ar: 'قواعد التخزين الذكي لإطالة عمر المكونات',
      fr: 'Règles de conservation pour prolonger la fraîcheur',
      en: 'Smart Storage Rules That Extend Freshness',
    },
    summary: {
      ar: 'خطوات بسيطة لحفظ الخضر والأعشاب واللحوم والحبوب دون تلف مبكر.',
      fr: 'Les bons gestes pour conserver légumes, herbes, viandes et légumineuses.',
      en: 'Practical ways to store produce, herbs, proteins, and pantry staples safely.',
    },
  },
  {
    id: 'chapter-3-meal-planning',
    number: 3,
    readMinutes: 6,
    isFreeSample: false,
    title: {
      ar: 'استراتيجية تخطيط الوجبات الأسبوعي بمرونة',
      fr: 'Planifier ses repas de la semaine sans rigidité',
      en: 'Flexible Weekly Meal Planning That Sticks',
    },
    summary: {
      ar: 'لماذا تفشل الجداول الصارمة، وكيف تبني خطة عملية من 3 إلى 5 أيام تناسب الأسرة والطلبة.',
      fr: 'Pourquoi les plannings trop rigides échouent et comment bâtir une méthode réaliste.',
      en: 'Why rigid 21-meal spreadsheets fail—and how to build a flexible 3-to-5-day rhythm.',
    },
  },
  {
    id: 'chapter-4-budget-control',
    number: 4,
    readMinutes: 5,
    isFreeSample: false,
    title: {
      ar: 'إدارة ميزانية الطعام بواقعية',
      fr: 'Maîtriser son budget alimentaire avec réalisme',
      en: 'Realistic Food Budget Management',
    },
    summary: {
      ar: 'عادات تسوق وطبخ بسيطة تخفّض الفاتورة دون التنازل عن جودة الأكل.',
      fr: 'Des habitudes simples pour faire baisser la facture sans sacrifier le goût.',
      en: 'Practical shopping and cooking habits that cut spending without sacrificing flavor.',
    },
  },
  {
    id: 'chapter-5-leftovers',
    number: 5,
    readMinutes: 5,
    isFreeSample: false,
    title: {
      ar: 'تحويل البقايا إلى وجبات جديدة شهية',
      fr: 'Transformer les restes en vrais nouveaux plats',
      en: 'Turning Leftovers into Real Second Meals',
    },
    summary: {
      ar: 'أفكار عملية من المطبخ الجزائري والعربي لإعادة إحياء الخبز والدجاج والخضر المتبقية.',
      fr: 'Idées concrètes pour valoriser pain rassis, poulet cuit et légumes fatigués.',
      en: 'Practical everyday transformations for stale bread, cooked chicken, and soft vegetables.',
    },
  },
  {
    id: 'chapter-6-substitutions',
    number: 6,
    readMinutes: 4,
    isFreeSample: false,
    title: {
      ar: 'دليل البدائل السريعة في منتصف الطبخ',
      fr: 'Guide des substitutions rapides en cuisine',
      en: 'Everyday Ingredient Substitutions Cheat Sheet',
    },
    summary: {
      ar: 'لا توقف الوصفة بسبب مكون واحد ناقص — بدائل متاحة في كل بيت.',
      fr: 'Ne bloquez jamais une recette pour un seul ingrédient manquant.',
      en: 'Never abandon a recipe over one missing item—accessible home swaps.',
    },
  },
];
