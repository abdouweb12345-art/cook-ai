import type { Locale } from '@/types/database';

type LocaleStr = Record<Locale, string>;
type LocaleList = Record<Locale, string[]>;

export interface BookChapterSection {
  heading: LocaleStr;
  paragraphs: LocaleList;
  checklist?: LocaleList;
  tip?: LocaleStr;
}

export interface BookChapter {
  id: string;
  number: number;
  readMinutes: number;
  isFreeSample: boolean;
  title: LocaleStr;
  summary: LocaleStr;
  sections: BookChapterSection[];
}

export const SMART_KITCHEN_CHAPTERS: BookChapter[] = [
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
    sections: [
      {
        heading: {
          ar: 'قاعدة «رف الاستهلاك الأول»',
          fr: 'La règle de l’étagère « à consommer en premier »',
          en: 'The “Cook-First” Shelf Rule',
        },
        paragraphs: {
          ar: [
            'أغلب الطعام الذي ينتهي في سلة المهملات لا يفسد لأننا لا نرغب في أكله، بل لأننا ننسى وجوده خلف العلب الجديدة.',
            'خصّص رفاً أو سلة واضحة في مستوى العين داخل الثلاجة لكل مكون مفتوح أو قريب من الانتهاء (خضر طرية، علبة ياغورت مفتوحة، دجاج متبّل، بقايا صلصة). قبل أي عملية تسوق، انظر إلى هذا الرف أولاً.',
          ],
          fr: [
            'La plupart des aliments jetés ne le sont pas par manque d’envie, mais parce qu’ils disparaissent derrière les nouveaux achats.',
            'Réservez un bac ou une étagère à hauteur des yeux pour tout ce qui est ouvert ou doit être mangé vite. Regardez toujours cette zone avant de faire vos courses.',
          ],
          en: [
            'Most wasted food is not thrown away because nobody wanted to eat it—it gets forgotten behind newer groceries.',
            'Dedicate one eye-level bin in your fridge to anything opened or nearing expiry (soft herbs, half-used vegetables, opened yogurt, cooked leftovers). Check this bin first before planning any meal or grocery run.',
          ],
        },
        checklist: {
          ar: [
            'أفرغ الرف الأوسط وأعد ترتيب المكونات حسب قرب تاريخ الانتهاء.',
            'اجمع المؤنة الجافة المتشابهة في مكان واحد (أرز، عدس، حمص، معكرونة).',
            'احفظ التوابل الأساسية في متناول اليد لتسريع الطبخ اليومي.',
            'أضف المكونات التي تقترب صلاحيتها مباشرة إلى صفحة «المخزون» في PantryAI.',
          ],
          fr: [
            'Placez les produits les plus urgents devant et bien visibles.',
            'Regroupez les secs par famille (riz, lentilles, pois chiches, pâtes).',
            'Gardez les épices quotidiennes à portée de main.',
            'Enregistrez vos produits urgents dans le Stock de PantryAI.',
          ],
          en: [
            'Move oldest produce and opened items to the front at eye level.',
            'Group dry staples together (rice, lentils, chickpeas, pasta).',
            'Keep everyday spices within arm’s reach of the stove.',
            'Log near-expiry ingredients inside your PantryAI inventory.',
          ],
        },
        tip: {
          ar: 'قاعدة عملية: لا تشترِ مكوناً جديداً قبل أن تتأكد أن الموجود منه في الثلاجة لا يكفي لوجبة واحدة على الأقل.',
          fr: 'Astuce simple : avant de racheter un ingrédient, vérifiez si le reste actuel peut déjà faire un repas.',
          en: 'Simple rule: never rebuy an ingredient until you confirm what is already at home cannot cover at least one meal.',
        },
      },
    ],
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
    sections: [
      {
        heading: {
          ar: 'الأعشاب والخضر الطازجة',
          fr: 'Herbes et légumes frais',
          en: 'Herbs & Fresh Produce',
        },
        paragraphs: {
          ar: [
            'الرطوبة الزائدة هي العدو الأول للمعدنوس والقصبر والكوسة. اغسل الأعشاب قبل الاستخدام فقط، أو جففها جيداً وضعها في منشفة ورقية داخل كيس مغلق جزئياً.',
            'تجنب حفظ البطاطا والبصل في نفس السلة المغلقة؛ الرطوبة المنبعثة من البصل تسرّع إنبات البطاطا وتلفها.',
          ],
          fr: [
            'L’humidité excessive abîme rapidement le persil, la coriandre et les courgettes. Lavez-les juste avant usage ou emballez-les dans du papier absorbant sec.',
            'Séparez les pommes de terre et les oignons : ils se conservent beaucoup plus longtemps à l’écart dans un endroit frais et sec.',
          ],
          en: [
            'Trapped moisture spoils parsley, coriander, and zucchini quickly. Wash right before cooking, or wrap dry herbs loosely in a paper towel inside a container.',
            'Store potatoes and onions separately in a cool, dark, ventilated spot—storing them together accelerates sprouting and spoilage.',
          ],
        },
        tip: {
          ar: 'سلامة غذائية: احفظ الدجاج واللحم المفروم في الرف السفلي البارد في وعاء محكم واستخدمهما خلال 2–3 أيام أو جمّدهما مقسَّمَين إلى حصص جاهزة.',
          fr: 'Sécurité : placez poulet et viande hachée sur l’étagère la plus froide et cuisinez-les sous 2 à 3 jours ou congelez-les en portions.',
          en: 'Food safety: keep raw poultry and ground meat on the coldest bottom shelf in a sealed dish, use within 2–3 days, or freeze in meal-sized portions.',
        },
      },
    ],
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
    sections: [
      {
        heading: {
          ar: 'خطّط لـ 3–5 أيام فقط وليس للأسبوع كله دفعة واحدة',
          fr: 'Planifiez 3 à 5 jours plutôt que 7 d’un bloc',
          en: 'Plan 3–5 Days at a Time, Not All 7',
        },
        paragraphs: {
          ar: [
            'تخطيط 7 أيام كاملة مسبقاً قد يصبح عبئاً عندما تتغيّر مواعيد العمل أو الزيارات. ابدأ بـ 3 أيام واضحة واترك مرونة ليوم واحد لاستغلال البقايا أو طبخة سريعة.',
            'اختر 2–3 مكونات مشتركة تتكرر في أكثر من وجبة (مثل البطاطا أو الطماطم أو الدجاج) حتى لا يبقى نصف كل مكون بلا استخدام.',
          ],
          fr: [
            'Un planning figé sur 7 jours casse dès le premier imprévu. Commencez par 3 jours clairs en gardant une soirée « restes ou express ».',
            'Choisissez 2 ou 3 ingrédients piliers communs à plusieurs plats pour tout utiliser entièrement.',
          ],
          en: [
            'Rigid 7-day menus break on the first busy evening. Anchor 3 to 5 realistic meals and intentionally leave one “leftovers or quick pantry night.”',
            'Pick 2–3 overlapping ingredients across those meals so you never buy a bunch of herbs or a full vegetable for just one spoonful.',
          ],
        },
      },
    ],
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
    sections: [
      {
        heading: {
          ar: 'قاعدة «القائمة قبل السوق» ومبدأ الوجبة المزدوجة',
          fr: 'Liste avant les courses et cuisson en double portion',
          en: 'List First & Batch-Cook Staples',
        },
        paragraphs: {
          ar: [
            'الدخول إلى السوق بدون قائمة واضحة يضاعف المشتريات العشوائية. استخدم قائمة التسوق المجمَّعة من مخطط الوجبات واشطب المتوفر في المنزل قبل الخروج.',
            'عند طبخ البقوليات (العدس، الحمص، الفاصولياء) أو الصلصات الأساسية، اطبخ كمية مضاعفة واحتفظ بالنصف الثاني مجمّداً أو ليوم الغد لتوفير الغاز والوقت والمال.',
          ],
          fr: [
            'Aller faire les courses sans liste multiplie les achats impulsifs. Utilisez la liste générée par le planning après vérification du stock.',
            'Doublez les quantités lors de la cuisson des lentilles, pois chiches ou sauces maison pour économiser temps et énergie.',
          ],
          en: [
            'Shopping without a checked list drives impulse buys. Always cross-check the planner’s shopping list against your kitchen shelves before leaving.',
            'When simmering lentils, chickpeas, or tomato base sauces, cook double and chill or freeze half to save both gas and weeknight energy.',
          ],
        },
      },
    ],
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
    sections: [
      {
        heading: {
          ar: 'خريطة إنقاذ البقايا السريعة',
          fr: 'Guide express anti-gaspillage',
          en: 'Quick Rescue Map',
        },
        paragraphs: {
          ar: [
            'الخبز اليابس ← يُطحن لعمل شابلير لتغليف المعقودة، أو يُقطَّع مكعبات ويُحمّص للشوربة.',
            'الدجاج المطبوخ المتبقي ← يُفتّت ويُضاف إلى معكرونة بصلصة الطماطم، أو حشوة بوراك سريعة، أو أرز متبّل.',
            'الخضر التي بدأت تلين ← شوربة دافئة في 25 دقيقة أو صينية خضر في الفرن مع بيض وتوابل.',
          ],
          fr: [
            'Pain sec → chapelure maison pour les galettes ou croûtons dorés pour la soupe.',
            'Reste de poulet → effiloché dans des pâtes, des bricks rapides ou du riz épicé.',
            'Légumes fatigués → soupe veloutée en 25 min ou gratin rapide aux œufs.',
          ],
          en: [
            'Stale bread → blitz into homemade breadcrumbs or toast into crisp cubes for soup.',
            'Cooked chicken → shred into tomato pasta, quick wraps, or spiced skillet rice.',
            'Softening vegetables → blend into a 25-minute pot of soup or roast in a simple egg skillet.',
          ],
        },
      },
    ],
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
    sections: [
      {
        heading: {
          ar: 'البدائل الأكثر فائدة يومياً',
          fr: 'Les remplacements les plus utiles au quotidien',
          en: 'Most Useful Everyday Swaps',
        },
        paragraphs: {
          ar: [
            'نقص الطماطم الطازجة: ملعقة كبيرة طماطم مصبرة مخففة بنصف كوب ماء دافئ.',
            'نقص الياغورت الطبيعي: حليب مع قطرات عصير ليمون (يُترك 5 دقائق).',
            'نقص البقدونس (المعدنوس): قصبر طازج أو رشة أعشاب مجففة حسب الطبق.',
            'نقص الثوم الطازج: نصف ملعقة صغيرة ثوم بودرة أو زيادة طفيفة في البصل.',
          ],
          fr: [
            'Pas de tomate fraîche : 1 c. à s. de concentré dilué dans un demi-verre d’eau tiède.',
            'Pas de yaourt nature : lait + quelques gouttes de citron (repos 5 min).',
            'Pas de persil : coriandre fraîche ou herbes séchées.',
            'Pas d’ail frais : ail en poudre ou un peu plus d’oignon.',
          ],
          en: [
            'Out of fresh tomatoes: 1 tbsp tomato paste whisked into ½ cup warm water.',
            'Out of plain yogurt: milk plus a squeeze of lemon juice (rest 5 minutes).',
            'Out of parsley: fresh coriander or a pinch of dried herbs.',
            'Out of fresh garlic: ½ tsp garlic powder or extra sautéed onion.',
          ],
        },
      },
    ],
  },
];
