/**
 * Lightweight multilingual ingredient normalization & synonym matching.
 * Handles Arabic, Algerian Darja, French, and English variations for MVP.
 */

const SYNONYM_GROUPS: string[][] = [
  ['potato', 'بطاطا', 'بطاطس', 'batata', 'patata', 'pomme de terre', 'pommes de terre', 'pdt'],
  ['onion', 'بصل', 'بصلة', 'bsal', 'oignon', 'oignons'],
  ['tomato', 'طماطم', 'طمطيشة', 'توماتيش', 'tomate', 'tomates', 'tomatoes'],
  ['garlic', 'ثوم', 'ثومة', 'thoum', 'ail'],
  ['zucchini', 'كوسة', 'قرعة', 'جريوات', 'courgette', 'courgettes'],
  ['carrot', 'جزر', 'زرودية', 'سنارية', 'carotte', 'carottes'],
  ['bell pepper', 'pepper', 'فلفل حلو', 'فلفل', 'felfel', 'poivron', 'poivrons'],
  ['eggplant', 'باذنجان', 'بدنجال', 'bidenjal', 'aubergine', 'aubergines'],
  ['parsley', 'معدنوس', 'بقدونس', 'maadnous', 'persil'],
  ['coriander', 'قصبر', 'كزبرة', 'kosbor', 'hchicha', 'coriandre'],
  ['lemon', 'ليمون', 'قارص', 'حامض', 'qares', 'citron'],
  ['egg', 'eggs', 'بيض', 'بيضة', 'ولاد الدجاج', 'oeuf', 'oeufs', 'œuf', 'œufs'],
  ['chicken', 'chicken breast', 'دجاج', 'جاج', 'صدر دجاج', 'poulet', 'blanc de poulet', 'djej'],
  ['ground beef', 'لحم مفروم', 'فيونداشي', 'كفتة', 'viande hachée', 'viande hachee', 'kefta'],
  ['tuna', 'canned tuna', 'تونة', 'تونة معلبة', 'طون', 'thon', 'thon en conserve'],
  ['chickpeas', 'حمص', 'حميصة', 'hommos', 'pois chiches'],
  ['lentils', 'عدس', 'aadas', 'lentilles'],
  ['rice', 'أرز', 'ارز', 'روز', 'rouz', 'riz'],
  ['pasta', 'معكرونة', 'مقرون', 'سباغيتي', 'spaghetti', 'pates', 'pâtes'],
  ['semolina', 'سميد', 'smid', 'semoule'],
  ['flour', 'فرينة', 'دقيق', 'دقيق أبيض', 'farina', 'farine'],
  ['couscous', 'كسكس', 'طعام', 'بربوشة', 'taam'],
  ['milk', 'حليب', 'hlib', 'lait'],
  ['yogurt', 'ياغورت', 'ياغورت طبيعي', 'زبادي', 'yaourt', 'yaourt nature'],
  ['cheese', 'جبن', 'فرماج', 'fromage'],
  ['butter', 'زبدة', 'zebda', 'beurre'],
  ['olive oil', 'زيت زيتون', 'زيت الزيتون', 'zit zitoun', "huile d'olive", 'huile olive'],
  ['oil', 'زيت', 'huile'],
  ['tomato paste', 'طماطم مصبرة', 'طمطيشة مصبرة', 'concentré de tomate', 'concentre de tomate'],
  ['cumin', 'كمون', 'kamoun'],
  ['paprika', 'فلفل عكري', 'فلفل أحمر حلو', 'akri'],
  ['ras el hanout', 'رأس الحانوت', 'راس الحانوت', 'بهارات'],
  ['black pepper', 'فلفل أسود', 'فلفل أكحل', 'poivre', 'poivre noir'],
  ['bread', 'خبز', 'khobz', 'pain'],
  ['salt', 'ملح', 'sel'],
];

const ALIAS_TO_CANONICAL = new Map<string, string>();
for (const group of SYNONYM_GROUPS) {
  const canonical = group[0];
  for (const alias of group) {
    ALIAS_TO_CANONICAL.set(normalizeText(alias), canonical);
  }
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Strip Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function canonicalizeIngredient(raw: string): string {
  const norm = normalizeText(raw);
  if (!norm) return '';
  if (ALIAS_TO_CANONICAL.has(norm)) {
    return ALIAS_TO_CANONICAL.get(norm)!;
  }
  // Substring fallback for phrases like "2 ripe tomatoes" or "صدر دجاج مشوي"
  for (const [alias, canonical] of ALIAS_TO_CANONICAL.entries()) {
    if (alias.length >= 3 && (norm.includes(alias) || alias.includes(norm))) {
      return canonical;
    }
  }
  return norm;
}

export function isIngredientOwned(
  recipeIngredientName: string,
  userCanonicals: Set<string>
): boolean {
  const norm = normalizeText(recipeIngredientName);
  if (norm === 'ماء' || norm === 'water' || norm === 'eau') return true;
  if (norm === 'ملح' || norm === 'salt' || norm === 'sel') return true;

  const canonical = canonicalizeIngredient(recipeIngredientName);
  if (userCanonicals.has(canonical)) return true;

  for (const owned of userCanonicals) {
    if (owned.length >= 3 && (canonical.includes(owned) || owned.includes(canonical))) {
      return true;
    }
  }
  return false;
}
