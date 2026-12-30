import type {
  GenerateRecipesInput,
  GeneratedRecipe,
} from '@/lib/validators/recipe';
import type { AIGenerateResult, AIProvider } from '../types';
import {
  canonicalizeIngredient,
  isIngredientOwned,
} from '@/lib/services/ingredient-match';

type LocaleText = { ar: string; fr: string; en: string };

interface MockIngredientDef {
  canonical: string;
  name: LocaleText;
  amountPerServing: number;
  unit: LocaleText;
  optional?: boolean;
}

interface MockSubDef {
  missing: LocaleText;
  alternatives: { ar: string[]; fr: string[]; en: string[] };
  note?: LocaleText;
}

interface MockDish {
  cuisine: GeneratedRecipe['cuisine'];
  title: LocaleText;
  summary: LocaleText;
  prep_minutes: number;
  cook_minutes: number;
  difficulty: GeneratedRecipe['difficulty'];
  est_cost_tier: GeneratedRecipe['est_cost_tier'];
  ingredients: MockIngredientDef[];
  steps: { ar: string[]; fr: string[]; en: string[] };
  substitutions: MockSubDef[];
}

const MOCK_DISHES: MockDish[] = [
  {
    cuisine: 'algerian',
    title: {
      ar: 'شكشوكة جزائرية بالبطاطا والطماطم',
      fr: 'Chakchouka algérienne pommes de terre & tomate',
      en: 'Algerian Potato & Tomato Chakchouka',
    },
    summary: {
      ar: 'مقلاة بيتية دافئة تجمع البطاطا والبيض في صلصة طماطم متبلة بمكونات يومية بسيطة.',
      fr: 'Une poêlée familiale réconfortante aux pommes de terre, sauce tomate épicée et œufs.',
      en: 'A comforting everyday skillet of tender potatoes and eggs simmered in spiced tomato sauce.',
    },
    prep_minutes: 10,
    cook_minutes: 25,
    difficulty: 'easy',
    est_cost_tier: 'low',
    ingredients: [
      { canonical: 'potato', name: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' }, amountPerServing: 1, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'tomato', name: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' }, amountPerServing: 0.75, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'onion', name: { ar: 'بصل', fr: 'Oignon', en: 'Onion' }, amountPerServing: 0.25, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'egg', name: { ar: 'بيض', fr: 'Œufs', en: 'Eggs' }, amountPerServing: 1, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'garlic', name: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' }, amountPerServing: 0.5, unit: { ar: 'فص', fr: 'gousse', en: 'clove' }, optional: true },
      { canonical: 'olive oil', name: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' }, amountPerServing: 0.5, unit: { ar: 'ملعقة كبيرة', fr: 'c. à s.', en: 'tbsp' } },
      { canonical: 'parsley', name: { ar: 'معدنوس', fr: 'Persil', en: 'Parsley' }, amountPerServing: 0.25, unit: { ar: 'حزمة صغيرة', fr: 'brins', en: 'sprigs' }, optional: true },
      { canonical: 'cumin', name: { ar: 'كمون', fr: 'Cumin', en: 'Cumin' }, amountPerServing: 0.25, unit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, optional: true },
    ],
    steps: {
      ar: [
        'قطّع البطاطا إلى مكعبات صغيرة واقلِها أو شوّحها في مقلاة واسعة مع القليل من الزيت حتى تلين قليلاً.',
        'أضف البصل المفروم والثوم وقلّب حتى يذبل، ثم أضف الطماطم المقطعة مع الكمون ورشة ملح وفلفل أسود.',
        'غطِّ المقلاة واترك الصلصة تتسبك على نار متوسطة لمدة 12 دقيقة مع قليل من الماء عند الحاجة.',
        'اصنع فجوات خفيفة في الخليط، اكسر البيض فيها وغطِّ المقلاة حتى ينضج البيض تماماً (صفار وبياض آمنان للأكل)، ثم زيّن بالمعدنوس وقدّمها ساخنة.',
      ],
      fr: [
        'Coupez les pommes de terre en petits dés et faites-les revenir dans une poêle avec l’huile jusqu’à ce qu’elles soient tendres.',
        'Ajoutez l’oignon émincé et l’ail, laissez fondre puis incorporez les tomates coupées, le cumin, le sel et le poivre.',
        'Couvrez et laissez mijoter 12 minutes à feu moyen avec un filet d’eau si nécessaire.',
        'Cassez les œufs sur la sauce, couvrez jusqu’à cuisson complète des œufs, puis parsemez de persil frais avant de servir.',
      ],
      en: [
        'Dice the potatoes small and sauté in a wide skillet with oil until lightly golden and starting to soften.',
        'Add chopped onion and garlic until fragrant, then stir in diced tomatoes, cumin, salt, and black pepper.',
        'Cover and simmer over medium heat for about 12 minutes, adding a splash of water if the pan dries out.',
        'Make small wells in the sauce, crack in the eggs, cover until fully cooked through, garnish with parsley, and serve warm.',
      ],
    },
    substitutions: [
      {
        missing: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' },
        alternatives: {
          ar: ['ملعقة كبيرة طماطم مصبرة مخففة بالماء'],
          fr: ['1 c. à s. de concentré de tomate dilué'],
          en: ['1 tbsp tomato paste diluted with warm water'],
        },
      },
      {
        missing: { ar: 'كمون', fr: 'Cumin', en: 'Cumin' },
        alternatives: {
          ar: ['رأس الحانوت', 'بابريكا وفلفل أسود'],
          fr: ['Ras el hanout', 'Paprika et poivre noir'],
          en: ['Ras el hanout', 'Paprika and black pepper'],
        },
      },
    ],
  },
  {
    cuisine: 'algerian',
    title: {
      ar: 'معقودة بطاطا منزلية مع سلطة سريعة',
      fr: 'Maaqouda de pommes de terre maison',
      en: 'Homemade Algerian Potato Maaqouda',
    },
    summary: {
      ar: 'أقراص بطاطا ذهبية مقرمشة من الخارج وطرية من الداخل بمكونات اقتصادية متوفرة دائماً.',
      fr: 'Des galettes de pommes de terre dorées, croustillantes dehors et fondantes dedans.',
      en: 'Crispy-outside, soft-inside spiced potato patties made from everyday pantry staples.',
    },
    prep_minutes: 15,
    cook_minutes: 20,
    difficulty: 'easy',
    est_cost_tier: 'low',
    ingredients: [
      { canonical: 'potato', name: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' }, amountPerServing: 1.5, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'egg', name: { ar: 'بيض', fr: 'Œufs', en: 'Eggs' }, amountPerServing: 0.5, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'garlic', name: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' }, amountPerServing: 0.5, unit: { ar: 'فص', fr: 'gousse', en: 'clove' }, optional: true },
      { canonical: 'parsley', name: { ar: 'معدنوس', fr: 'Persil', en: 'Parsley' }, amountPerServing: 0.25, unit: { ar: 'حزمة صغيرة', fr: 'brins', en: 'sprigs' }, optional: true },
      { canonical: 'flour', name: { ar: 'فرينة', fr: 'Farine', en: 'Flour' }, amountPerServing: 1, unit: { ar: 'ملعقة كبيرة', fr: 'c. à s.', en: 'tbsp' } },
      { canonical: 'cumin', name: { ar: 'كمون', fr: 'Cumin', en: 'Cumin' }, amountPerServing: 0.25, unit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, optional: true },
    ],
    steps: {
      ar: [
        'اسلق البطاطا في ماء مملح حتى تنضج تماماً، ثم صفّها واهرسها وهي ساخنة جيداً دون ترك ماء زائد.',
        'اخلط البطاطا المهروسة مع الثوم المبشور والمعدنوس والكمون والملح والفلفل الأسود، ثم أضف البيض بعد أن تبرد قليلاً.',
        'شكّل أقراصاً متوسطة، مرّرها بخفة في الفرينة، ثم اطهِها في مقلاة مدهونة بالزيت أو في الفرن على 200°م حتى تتحمّر من الجهتين.',
      ],
      fr: [
        'Faites cuire les pommes de terre à l’eau salée, égouttez-les bien et écrasez-les encore chaudes.',
        'Mélangez avec l’ail râpé, le persil, le cumin, le sel et le poivre. Laissez tiédir puis incorporez l’œuf.',
        'Formez des galettes, passez-les légèrement dans la farine et faites dorer à la poêle légèrement huilée ou au four à 200°C.',
      ],
      en: [
        'Boil the potatoes in salted water until fork-tender, drain thoroughly, and mash while warm.',
        'Season with grated garlic, parsley, cumin, salt, and black pepper. Let cool slightly, then mix in the egg.',
        'Shape into patties, lightly coat with flour, and pan-sear in a lightly oiled skillet or bake at 200°C until golden on both sides.',
      ],
    },
    substitutions: [
      {
        missing: { ar: 'فرينة', fr: 'Farine', en: 'Flour' },
        alternatives: {
          ar: ['سميد ناعم', 'خبز يابس مطحون (شابلير)'],
          fr: ['Semoule fine', 'Chapelure'],
          en: ['Fine semolina', 'Breadcrumbs'],
        },
      },
      {
        missing: { ar: 'معدنوس', fr: 'Persil', en: 'Parsley' },
        alternatives: {
          ar: ['قصبر طازج', 'رشة أعشاب مجففة'],
          fr: ['Coriandre fraîche', 'Herbes séchées'],
          en: ['Fresh coriander', 'Dried mixed herbs'],
        },
      },
    ],
  },
  {
    cuisine: 'arabic',
    title: {
      ar: 'مقلاة الدجاج والخضر المتبلة مع الأرز',
      fr: 'Poêlée de poulet aux légumes et riz parfumé',
      en: 'One-Pan Spiced Chicken, Vegetables & Rice',
    },
    summary: {
      ar: 'وجبة متكاملة وسريعة في قدر واحد توفّر الوقت وتستغل الخضر المتوفرة في الثلاجة.',
      fr: 'Un plat complet et rapide en une seule poêle qui valorise vos légumes disponibles.',
      en: 'A balanced one-pan meal that turns pantry rice and whatever veggies you have into dinner.',
    },
    prep_minutes: 10,
    cook_minutes: 25,
    difficulty: 'easy',
    est_cost_tier: 'medium',
    ingredients: [
      { canonical: 'chicken', name: { ar: 'صدر دجاج', fr: 'Blanc de poulet', en: 'Chicken breast' }, amountPerServing: 120, unit: { ar: 'غ', fr: 'g', en: 'g' } },
      { canonical: 'rice', name: { ar: 'أرز', fr: 'Riz', en: 'Rice' }, amountPerServing: 75, unit: { ar: 'غ', fr: 'g', en: 'g' } },
      { canonical: 'onion', name: { ar: 'بصل', fr: 'Oignon', en: 'Onion' }, amountPerServing: 0.25, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'carrot', name: { ar: 'جزر', fr: 'Carotte', en: 'Carrot' }, amountPerServing: 0.5, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' }, optional: true },
      { canonical: 'bell pepper', name: { ar: 'فلفل حلو', fr: 'Poivron', en: 'Bell pepper' }, amountPerServing: 0.25, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' }, optional: true },
      { canonical: 'garlic', name: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' }, amountPerServing: 0.5, unit: { ar: 'فص', fr: 'gousse', en: 'clove' }, optional: true },
      { canonical: 'olive oil', name: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' }, amountPerServing: 0.5, unit: { ar: 'ملعقة كبيرة', fr: 'c. à s.', en: 'tbsp' } },
      { canonical: 'ras el hanout', name: { ar: 'رأس الحانوت', fr: 'Ras el hanout', en: 'Ras el hanout' }, amountPerServing: 0.25, unit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, optional: true },
    ],
    steps: {
      ar: [
        'قطّع الدجاج إلى مكعبات وتبّله برأس الحانوت والملح والفلفل الأسود، ثم شوّحه في قدر مع الزيت حتى يتغيّر لونه.',
        'أضف البصل المفروم والجزر والفلفل الحلو والثوم وقلّب لمدّة 4 دقائق.',
        'أضف الأرز المغسول والمصفّى ثم غطّه بالماء الساخن (كوبان لكل كوب أرز)، واتركه على نار هادئة مغطّى لمدّة 18 دقيقة حتى ينضج الأرز والدجاج تماماً (حرارة داخلية آمنة للدجاج 74°م).',
      ],
      fr: [
        'Coupez le poulet en dés, assaisonnez de ras el hanout, sel et poivre, puis faites dorer dans une sauteuse huilée.',
        'Ajoutez l’oignon, la carotte, le poivron et l’ail coupés et faites revenir 4 minutes.',
        'Incorporez le riz rincé, versez le double de son volume en eau chaude, couvrez et laissez cuire 18 minutes à feu doux jusqu’à cuisson complète du poulet.',
      ],
      en: [
        'Cut the chicken into bite-sized pieces, season with ras el hanout, salt, and pepper, and sear in an oiled pan until browned.',
        'Add diced onion, carrot, bell pepper, and garlic; sauté for 4 minutes.',
        'Stir in rinsed rice, add twice its volume in hot water, cover, and simmer on low for 18 minutes until the rice is tender and chicken is fully cooked through (74°C internal).',
      ],
    },
    substitutions: [
      {
        missing: { ar: 'صدر دجاج', fr: 'Blanc de poulet', en: 'Chicken breast' },
        alternatives: {
          ar: ['تونة معلبة (تُضاف في النهاية)', 'حمص مطبوخ لوصفة نباتية اقتصادية'],
          fr: ['Thon en conserve (ajouté en fin de cuisson)', 'Pois chiches cuits'],
          en: ['Canned tuna (stirred in at the end)', 'Cooked chickpeas for a budget vegetarian meal'],
        },
      },
      {
        missing: { ar: 'أرز', fr: 'Riz', en: 'Rice' },
        alternatives: {
          ar: ['معكرونة صغيرة', 'كسكس أو برغل'],
          fr: ['Petites pâtes', 'Couscous ou boulgour'],
          en: ['Small pasta', 'Couscous or bulgur'],
        },
      },
    ],
  },
  {
    cuisine: 'mediterranean',
    title: {
      ar: 'معكرونة بصلصة الطماطم والتونة والأعشاب',
      fr: 'Pâtes express sauce tomate, thon & herbes',
      en: 'Quick Tomato, Tuna & Herb Pasta',
    },
    summary: {
      ar: 'طبق سريع جداً في 20 دقيقة يناسب أيام العمل والدراسة من مكونات الخزانة الأساسية.',
      fr: 'Un classique du placard prêt en 20 minutes pour les soirs pressés.',
      en: 'A pantry-hero 20-minute dinner that pulls together with shelf-stable basics.',
    },
    prep_minutes: 5,
    cook_minutes: 15,
    difficulty: 'easy',
    est_cost_tier: 'low',
    ingredients: [
      { canonical: 'pasta', name: { ar: 'معكرونة', fr: 'Pâtes', en: 'Pasta' }, amountPerServing: 90, unit: { ar: 'غ', fr: 'g', en: 'g' } },
      { canonical: 'tomato', name: { ar: 'طماطم', fr: 'Tomate', en: 'Tomato' }, amountPerServing: 0.75, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'tuna', name: { ar: 'تونة معلبة', fr: 'Thon en conserve', en: 'Canned tuna' }, amountPerServing: 0.5, unit: { ar: 'علبة', fr: 'boîte', en: 'can' } },
      { canonical: 'onion', name: { ar: 'بصل', fr: 'Oignon', en: 'Onion' }, amountPerServing: 0.25, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' }, optional: true },
      { canonical: 'garlic', name: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' }, amountPerServing: 0.5, unit: { ar: 'فص', fr: 'gousse', en: 'clove' }, optional: true },
      { canonical: 'olive oil', name: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' }, amountPerServing: 0.5, unit: { ar: 'ملعقة كبيرة', fr: 'c. à s.', en: 'tbsp' } },
      { canonical: 'parsley', name: { ar: 'معدنوس', fr: 'Persil', en: 'Parsley' }, amountPerServing: 0.25, unit: { ar: 'حزمة صغيرة', fr: 'brins', en: 'sprigs' }, optional: true },
    ],
    steps: {
      ar: [
        'اسلق المعكرونة في ماء مملح حسب الوقت المذكور على العبوة، واحتفظ بنصف كوب من ماء السلق.',
        'في مقلاة، شوّح البصل والثوم في زيت الزيتون ثم أضف الطماطم المقطعة مع الملح والفلفل الأسود واتركها تتسبك 8 دقائق.',
        'أضف التونة المصفّاة والمعكرونة مع قليل من ماء السلق، قلّب لدقيقتين وزيّن بالمعدنوس قبل التقديم.',
      ],
      fr: [
        'Faites cuire les pâtes dans l’eau salée et réservez une demi-tasse d’eau de cuisson.',
        'Faites revenir l’oignon et l’ail dans l’huile d’olive, ajoutez les tomates, salez, poivrez et mijotez 8 minutes.',
        'Ajoutez le thon égoutté, les pâtes et un peu d’eau de cuisson. Mélangez 2 minutes et servez avec du persil.',
      ],
      en: [
        'Boil the pasta in salted water until al dente, reserving half a cup of pasta water.',
        'Sauté onion and garlic in olive oil, add diced tomatoes with salt and pepper, and simmer for 8 minutes.',
        'Fold in drained tuna, pasta, and a splash of pasta water. Toss for 2 minutes and finish with parsley.',
      ],
    },
    substitutions: [
      {
        missing: { ar: 'تونة معلبة', fr: 'Thon en conserve', en: 'Canned tuna' },
        alternatives: {
          ar: ['حمص مسلوق', 'جبن مبشور أو بيض مسلوق'],
          fr: ['Pois chiches cuits', 'Fromage râpé ou œufs durs'],
          en: ['Cooked chickpeas', 'Grated cheese or boiled eggs'],
        },
      },
    ],
  },
  {
    cuisine: 'international',
    title: {
      ar: 'شوربة عدس دافئة بالكوسة والجزر',
      fr: 'Soupe réconfortante de lentilles aux légumes',
      en: 'Hearty Lentil & Garden Vegetable Soup',
    },
    summary: {
      ar: 'وجبة اقتصادية وغنية بالبروتين النباتي، مثالية لتصريف الخضر قبل تلفها.',
      fr: 'Un velouté économique et nourrissant, idéal pour écouler vos légumes du frigo.',
      en: 'A budget-friendly, protein-rich pot designed to rescue vegetables before they spoil.',
    },
    prep_minutes: 10,
    cook_minutes: 25,
    difficulty: 'easy',
    est_cost_tier: 'low',
    ingredients: [
      { canonical: 'lentils', name: { ar: 'عدس', fr: 'Lentilles', en: 'Lentils' }, amountPerServing: 60, unit: { ar: 'غ', fr: 'g', en: 'g' } },
      { canonical: 'carrot', name: { ar: 'جزر', fr: 'Carotte', en: 'Carrot' }, amountPerServing: 0.5, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'potato', name: { ar: 'بطاطا', fr: 'Pomme de terre', en: 'Potato' }, amountPerServing: 0.5, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' }, optional: true },
      { canonical: 'onion', name: { ar: 'بصل', fr: 'Oignon', en: 'Onion' }, amountPerServing: 0.25, unit: { ar: 'حبة', fr: 'pièce', en: 'pcs' } },
      { canonical: 'garlic', name: { ar: 'ثوم', fr: 'Ail', en: 'Garlic' }, amountPerServing: 0.5, unit: { ar: 'فص', fr: 'gousse', en: 'clove' }, optional: true },
      { canonical: 'cumin', name: { ar: 'كمون', fr: 'Cumin', en: 'Cumin' }, amountPerServing: 0.25, unit: { ar: 'ملعقة صغيرة', fr: 'c. à c.', en: 'tsp' }, optional: true },
      { canonical: 'olive oil', name: { ar: 'زيت زيتون', fr: "Huile d'olive", en: 'Olive oil' }, amountPerServing: 0.5, unit: { ar: 'ملعقة كبيرة', fr: 'c. à s.', en: 'tbsp' } },
    ],
    steps: {
      ar: [
        'اغسل العدس جيداً، ثم شوّح البصل والثوم والجزر والبطاطا المقطعة في قدر مع زيت الزيتون لمدّة 3 دقائق.',
        'أضف العدس والكمون والملح وكمية وافرة من الماء، واترك القدر يغلي ثم خفّف النار لمدّة 22 دقيقة حتى تنضج المكونات.',
        'قدّمها كما هي أو اطحنها جزئياً لقوام كريمي دافئ مع عصرة ليمون إن توفّر.',
      ],
      fr: [
        'Rincez les lentilles. Faites revenir l’oignon, l’ail, la carotte et la pomme de terre dans l’huile d’olive pendant 3 minutes.',
        'Ajoutez les lentilles, le cumin, le sel et de l’eau à hauteur. Laissez mijoter 22 minutes à feu doux.',
        'Servez tel quel ou mixez partiellement pour une texture veloutée, avec un filet de citron si possible.',
      ],
      en: [
        'Rinse the lentils well. Sauté diced onion, garlic, carrot, and potato in olive oil for 3 minutes.',
        'Add lentils, cumin, salt, and enough water to cover generously. Simmer on low for 22 minutes until tender.',
        'Serve rustic as-is or blend partially for a creamy texture, finished with lemon juice if on hand.',
      ],
    },
    substitutions: [
      {
        missing: { ar: 'عدس', fr: 'Lentilles', en: 'Lentils' },
        alternatives: {
          ar: ['حمص منقوع أو مسلوق', 'فاصولياء بيضاء'],
          fr: ['Pois chiches cuits', 'Haricots blancs'],
          en: ['Cooked chickpeas', 'White beans'],
        },
      },
    ],
  },
];

function formatAmount(raw: number): string {
  if (Number.isInteger(raw)) return String(raw);
  const rounded = Math.round(raw * 2) / 2;
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1);
}

export class MockAIProvider implements AIProvider {
  readonly name = 'mock';
  readonly model = 'pantryai-local-curator-v1';

  async generateRecipes(input: GenerateRecipesInput): Promise<AIGenerateResult> {
    const userCanonicals = new Set(
      input.ingredients.map(canonicalizeIngredient).filter(Boolean)
    );
    const exclusionCanonicals = new Set(
      input.dietaryExclusions.map(canonicalizeIngredient).filter(Boolean)
    );

    const scored = MOCK_DISHES.filter((dish) => {
      if (input.cuisine !== 'any' && dish.cuisine !== input.cuisine) {
        return false;
      }
      if (
        input.maxMinutes &&
        dish.prep_minutes + dish.cook_minutes > input.maxMinutes + 5
      ) {
        return false;
      }
      // Respect dietary exclusions strictly
      for (const ing of dish.ingredients) {
        if (!ing.optional && exclusionCanonicals.has(ing.canonical)) {
          return false;
        }
      }
      return true;
    }).map((dish) => {
      const matched = dish.ingredients.filter((ing) =>
        isIngredientOwned(ing.canonical, userCanonicals)
      ).length;
      return { dish, matched };
    });

    const pool =
      scored.length > 0
        ? scored
        : MOCK_DISHES.map((dish) => ({
            dish,
            matched: dish.ingredients.filter((ing) =>
              isIngredientOwned(ing.canonical, userCanonicals)
            ).length,
          }));

    pool.sort((a, b) => b.matched - a.matched);

    const selected = pool.slice(0, input.count).map(({ dish }): GeneratedRecipe => ({
      title: dish.title[input.locale],
      summary: dish.summary[input.locale],
      cuisine: dish.cuisine,
      prep_minutes: dish.prep_minutes,
      cook_minutes: dish.cook_minutes,
      difficulty: dish.difficulty,
      servings: input.servings,
      est_cost_tier: dish.est_cost_tier,
      ingredients: dish.ingredients.map((ing) => ({
        name: ing.name[input.locale],
        amount: formatAmount(ing.amountPerServing * input.servings),
        unit: ing.unit[input.locale],
        owned: isIngredientOwned(ing.canonical, userCanonicals),
        optional: Boolean(ing.optional),
      })),
      steps: dish.steps[input.locale],
      substitutions: dish.substitutions.map((s) => ({
        missing: s.missing[input.locale],
        alternatives: s.alternatives[input.locale],
        note: s.note?.[input.locale],
      })),
    }));

    return {
      recipes: selected,
      provider: this.name,
      model: this.model,
      usage: { tokensIn: 0, tokensOut: 0 },
    };
  }
}
