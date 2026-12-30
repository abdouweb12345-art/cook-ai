import type { IngredientCategory, Locale } from '@/types/database';

export interface StapleCatalogItem {
  slug: string;
  name: Record<Locale, string>;
  category: IngredientCategory;
  defaultUnit: Record<Locale, string>;
  typicalShelfLifeDays: number;
}

export const PANTRY_CATALOG: StapleCatalogItem[] = [
  { slug: 'potato', name: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' }, category: 'produce', defaultUnit: { ar: 'كغ', fr: 'kg', en: 'kg' }, typicalShelfLifeDays: 21 },
  { slug: 'onion', name: { ar: 'بصل', fr: 'Oignon', en: 'Onion' }, category: 'produce', defaultUnit: { ar: 'كغ', fr: 'kg', en: 'kg' }, typicalShelfLifeDays: 30 },
  { slug: 'tomato', name: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' }, category: 'produce', defaultUnit: { ar: 'كغ', fr: 'kg', en: 'kg' }, typicalShelfLifeDays: 7 },
  { slug: 'garlic', name: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' }, category: 'produce', defaultUnit: { ar: 'رأس', fr: 'tête', en: 'head' }, typicalShelfLifeDays: 45 },
  { slug: 'zucchini', name: { ar: 'كوسة (قرعة)', fr: 'Courgette', en: 'Zucchini' }, category: 'produce', defaultUnit: { ar: 'كغ', fr: 'kg', en: 'kg' }, typicalShelfLifeDays: 7 },
  { slug: 'carrot', name: { ar: 'جزر', fr: 'Carotte', en: 'Carrot' }, category: 'produce', defaultUnit: { ar: 'كغ', fr: 'kg', en: 'kg' }, typicalShelfLifeDays: 14 },
  { slug: 'bell-pepper', name: { ar: 'فلفل حلو', fr: 'Poivron', en: 'Bell pepper' }, category: 'produce', defaultUnit: { ar: 'حبة', fr: 'pcs', en: 'pcs' }, typicalShelfLifeDays: 7 },
  { slug: 'eggplant', name: { ar: 'باذنجان', fr: 'Aubergine', en: 'Eggplant' }, category: 'produce', defaultUnit: { ar: 'حبة', fr: 'pcs', en: 'pcs' }, typicalShelfLifeDays: 7 },
  { slug: 'parsley', name: { ar: 'معدنوس', fr: 'Persil', en: 'Parsley' }, category: 'produce', defaultUnit: { ar: 'حزمة', fr: 'botte', en: 'bunch' }, typicalShelfLifeDays: 5 },
  { slug: 'coriander', name: { ar: 'قصبر', fr: 'Coriandre', en: 'Coriander' }, category: 'produce', defaultUnit: { ar: 'حزمة', fr: 'botte', en: 'bunch' }, typicalShelfLifeDays: 5 },
  { slug: 'lemon', name: { ar: 'ليمون (قارص)', fr: 'Citron', en: 'Lemon' }, category: 'produce', defaultUnit: { ar: 'حبة', fr: 'pcs', en: 'pcs' }, typicalShelfLifeDays: 14 },
  { slug: 'egg', name: { ar: 'بيض', fr: 'Œufs', en: 'Eggs' }, category: 'protein', defaultUnit: { ar: 'حبة', fr: 'pcs', en: 'pcs' }, typicalShelfLifeDays: 21 },
  { slug: 'chicken-breast', name: { ar: 'صدر دجاج', fr: 'Blanc de poulet', en: 'Chicken breast' }, category: 'protein', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 3 },
  { slug: 'ground-beef', name: { ar: 'لحم مفروم', fr: 'Viande hachée', en: 'Ground beef' }, category: 'protein', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 2 },
  { slug: 'canned-tuna', name: { ar: 'تونة معلبة', fr: 'Thon en conserve', en: 'Canned tuna' }, category: 'protein', defaultUnit: { ar: 'علبة', fr: 'boîte', en: 'can' }, typicalShelfLifeDays: 365 },
  { slug: 'chickpeas', name: { ar: 'حمص', fr: 'Pois chiches', en: 'Chickpeas' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 365 },
  { slug: 'lentils', name: { ar: 'عدس', fr: 'Lentilles', en: 'Lentils' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 365 },
  { slug: 'rice', name: { ar: 'أرز', fr: 'Riz', en: 'Rice' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 365 },
  { slug: 'pasta', name: { ar: 'معكرونة', fr: 'Pâtes', en: 'Pasta' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 365 },
  { slug: 'couscous', name: { ar: 'كسكس', fr: 'Couscous', en: 'Couscous' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 365 },
  { slug: 'semolina', name: { ar: 'سميد', fr: 'Semoule', en: 'Semolina' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 180 },
  { slug: 'flour', name: { ar: 'فرينة', fr: 'Farine', en: 'Flour' }, category: 'grain', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 180 },
  { slug: 'milk', name: { ar: 'حليب', fr: 'Lait', en: 'Milk' }, category: 'dairy', defaultUnit: { ar: 'لتر', fr: 'L', en: 'L' }, typicalShelfLifeDays: 5 },
  { slug: 'yogurt', name: { ar: 'ياغورت طبيعي', fr: 'Yaourt nature', en: 'Plain yogurt' }, category: 'dairy', defaultUnit: { ar: 'علبة', fr: 'pot', en: 'cup' }, typicalShelfLifeDays: 10 },
  { slug: 'cheese', name: { ar: 'جبن', fr: 'Fromage', en: 'Cheese' }, category: 'dairy', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 14 },
  { slug: 'butter', name: { ar: 'زبدة', fr: 'Beurre', en: 'Butter' }, category: 'dairy', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 30 },
  { slug: 'olive-oil', name: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' }, category: 'pantry', defaultUnit: { ar: 'مل', fr: 'ml', en: 'ml' }, typicalShelfLifeDays: 365 },
  { slug: 'tomato-paste', name: { ar: 'طماطم مصبرة', fr: 'Concentré de tomate', en: 'Tomato paste' }, category: 'pantry', defaultUnit: { ar: 'غ', fr: 'g', en: 'g' }, typicalShelfLifeDays: 180 },
  { slug: 'cumin', name: { ar: 'كمون', fr: 'Cumin', en: 'Cumin' }, category: 'spice', defaultUnit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, typicalShelfLifeDays: 365 },
  { slug: 'paprika', name: { ar: 'فلفل عكري', fr: 'Paprika', en: 'Paprika' }, category: 'spice', defaultUnit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, typicalShelfLifeDays: 365 },
  { slug: 'ras-el-hanout', name: { ar: 'رأس الحانوت', fr: 'Ras el hanout', en: 'Ras el hanout' }, category: 'spice', defaultUnit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, typicalShelfLifeDays: 365 },
];

export const CATEGORY_ORDER: IngredientCategory[] = [
  'produce',
  'protein',
  'grain',
  'dairy',
  'pantry',
  'spice',
];

export function suggestedExpiryIsoDate(shelfLifeDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + shelfLifeDays);
  return date.toISOString().slice(0, 10);
}
