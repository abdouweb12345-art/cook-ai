-- ============================================================================
-- PantryAI — Initial Multilingual Staples Catalog (AR / FR / EN + Darja aliases)
-- Note: approx_price_dzd is nullable/indicative only — never treated as fixed fact.
-- ============================================================================

insert into public.ingredients_catalog
  (slug, name_ar, name_fr, name_en, aliases, category, default_unit, typical_shelf_life_days, approx_price_dzd)
values
  ('potato', 'بطاطا', 'Pomme de terre', 'Potato', array['بطاطس', 'patata', 'batata', 'pdt'], 'produce', 'kg', 21, null),
  ('onion', 'بصل', 'Oignon', 'Onion', array['بصلة', 'bsal', 'oignons'], 'produce', 'kg', 30, null),
  ('tomato', 'طماطم', 'Tomate', 'Tomato', array['طمطيشة', 'توماتيش', 'tomates', 'tomatoes'], 'produce', 'kg', 7, null),
  ('garlic', 'ثوم', 'Ail', 'Garlic', array['ثومة', 'thoum'], 'produce', 'pcs', 45, null),
  ('zucchini', 'كوسة', 'Courgette', 'Zucchini', array['قرعة', 'جريوات', 'courgettes'], 'produce', 'kg', 7, null),
  ('carrot', 'جزر', 'Carotte', 'Carrot', array['زرودية', 'سنارية', 'carottes'], 'produce', 'kg', 14, null),
  ('bell-pepper', 'فلفل حلو', 'Poivron', 'Bell Pepper', array['فلفل', 'felfel'], 'produce', 'pcs', 7, null),
  ('eggplant', 'باذنجان', 'Aubergine', 'Eggplant', array['بدنجال', 'bidenjal'], 'produce', 'pcs', 7, null),
  ('parsley', 'معدنوس', 'Persil', 'Parsley', array['بقدونس', 'maadnous'], 'produce', 'bunch', 5, null),
  ('coriander', 'قصبر', 'Coriandre', 'Coriander', array['كزبرة', 'kosbor', 'hchicha'], 'produce', 'bunch', 5, null),
  ('lemon', 'ليمون', 'Citron', 'Lemon', array['قارص', 'حامض', 'qares'], 'produce', 'pcs', 14, null),
  ('egg', 'بيض', 'Œufs', 'Eggs', array['ولاد الدجاج', 'بيضة', 'oeuf', 'oeufs'], 'protein', 'pcs', 21, null),
  ('chicken-breast', 'صدر دجاج', 'Blanc de poulet', 'Chicken Breast', array['دجاج', 'جاج', 'poulet', 'djej'], 'protein', 'g', 3, null),
  ('ground-beef', 'لحم مفروم', 'Viande hachée', 'Ground Beef', array['فيونداشي', 'كفتة', 'kefta'], 'protein', 'g', 2, null),
  ('canned-tuna', 'تونة معلبة', 'Thon en conserve', 'Canned Tuna', array['طون', 'thon', 'tuna'], 'protein', 'can', 365, null),
  ('chickpeas', 'حمص', 'Pois chiches', 'Chickpeas', array['حميصة', 'hommos'], 'grain', 'g', 365, null),
  ('lentils', 'عدس', 'Lentilles', 'Lentils', array['aadas'], 'grain', 'g', 365, null),
  ('rice', 'أرز', 'Riz', 'Rice', array['روز', 'rouz'], 'grain', 'g', 365, null),
  ('pasta', 'معكرونة', 'Pâtes', 'Pasta', array['مقرون', 'سباغيتي', 'spaghetti', 'pates'], 'grain', 'g', 365, null),
  ('semolina', 'سميد', 'Semoule', 'Semolina', array['smid', 'دقيق'], 'grain', 'g', 180, null),
  ('flour', 'فرينة', 'Farine', 'Flour', array['دقيق أبيض', 'farina'], 'grain', 'g', 180, null),
  ('couscous', 'كسكس', 'Couscous', 'Couscous', array['طعام', 'بربوشة', 'taam'], 'grain', 'g', 365, null),
  ('milk', 'حليب', 'Lait', 'Milk', array['hlib'], 'dairy', 'l', 5, null),
  ('yogurt', 'ياغورت طبيعي', 'Yaourt nature', 'Plain Yogurt', array['زبادي', 'yaourt'], 'dairy', 'pcs', 10, null),
  ('cheese', 'جبن', 'Fromage', 'Cheese', array['فرماج', 'fromage'], 'dairy', 'g', 14, null),
  ('butter', 'زبدة', 'Beurre', 'Butter', array['zebda'], 'dairy', 'g', 30, null),
  ('olive-oil', 'زيت زيتون', 'Huile d''olive', 'Olive Oil', array['زيت الزيتون', 'zit zitoun'], 'pantry', 'ml', 365, null),
  ('tomato-paste', 'طماطم مصبرة', 'Concentré de tomate', 'Tomato Paste', array['طمطيشة مصبرة', 'conserve de tomate'], 'pantry', 'g', 180, null),
  ('cumin', 'كمون', 'Cumin', 'Cumin', array['kamoun'], 'spice', 'tsp', 365, null),
  ('paprika', 'فلفل عكري', 'Paprika', 'Paprika', array['فلفل أحمر حلو', 'akri', 'felfel ahmer'], 'spice', 'tsp', 365, null),
  ('ras-el-hanout', 'رأس الحانوت', 'Ras el hanout', 'Ras el Hanout', array['بهارات', 'توابل'], 'spice', 'tsp', 365, null),
  ('black-pepper', 'فلفل أسود', 'Poivre noir', 'Black Pepper', array['فلفل أكحل', 'poivre'], 'spice', 'tsp', 365, null)
on conflict (slug) do nothing;
