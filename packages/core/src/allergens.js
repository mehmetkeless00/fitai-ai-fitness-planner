// Meals are parallel lists in both languages, so foods are recognised from the
// English text only; people can type their allergies in either language. `except`
// removes phrases from what they typed, `ignore` from the food text.
//
// The filter errs on the safe side: foods that commonly hide an allergen (soy
// sauce → gluten, hummus → sesame, granola → nuts) are treated as containing it.
//
// No lookbehind in these patterns: Safari before 16.4 fails to parse it, which
// would break the whole page.

const ALLERGENS = [
  {
    id: 'dairy',
    terms: /\b(dairy|milk|lactose|lakto[sz]|cheese|yog[h]?urt|yogurd|butter|cream|whey|casein|kazein|sut|peynir|tereyag|krema|kaymak|ayran|kefir)/,
    ignore: /\b(almond|coconut|oat|soy|rice|plant|plant-based|cashew|peanut|nut) (milk|yogurt|butter|cream)|butter lettuce|plant-based protein( powder| shake)?|vegan protein shake/g,
    foods: /\b(milk|cheese|yogurt|butter|ghee|cream|feta|mozzarella|parmesan|cheddar|ricotta|caprese|hollandaise|ranch|whey|protein (powder|shake|smoothie|bar|pudding|pancake)|pancake|bulletproof|chef salad|mediterranean salad|risotto|frittata)/,
  },
  {
    id: 'gluten',
    terms: /\b(gluten|wheat|celiac|coeliac|colyak|bugday|flour|un\b|bread|ekmek|pasta|makarna|barley|arpa|rye|cavdar|oat|yulaf)/,
    ignore: /\(no bun\)|coconut flour( binder)?|whole grain (rice|risotto)|lettuce wrap[s]?|zucchini noodles|taco bowl/g,
    foods: /\b(bread|toast|buns?\b|pasta|wrap|tortilla|taco|enchilada|wheat|whole grain|flour|oat|granola|cracker|couscous|barley|farro|spelt|seitan|noodle|pancake|falafel|soy-ginger|soy sauce|jerky|bolognese|protein bar|(veggie|vegetable|bean) burger)/,
  },
  {
    id: 'egg',
    terms: /\b(egg|yumurta|mayo|omlet|omelet)/,
    foods: /\b(egg|omelet|frittata|mayo|hollandaise|pancake|ranch|slaw|meatball|(chicken|chef|cobb) salad)/,
  },
  {
    id: 'peanut',
    terms: /\b(peanut|yer ?fisti|fisti[kg]|nuts?\b|kuru ?yemis|cerez|legume|baklagil)/,
    except: /\btree nuts?/g,
    foods: /\b(peanut|nuts?\b|trail mix|granola|protein bar|larabar)/,
  },
  {
    id: 'treeNut',
    terms: /\b(nuts?\b|almond|walnut|cashew|pecan|macadamia|hazelnut|pistachio|kuru ?yemis|kabuklu yemis|cerez|fisti[kg]|badem|ceviz|findi[kg]|kaju|pekan|makadamya)/,
    except: /\b(yer ?fisti\w*|hindistan ceviz\w*)/g,
    foods: /\b(almond|walnut|cashew|pecan|macadamia|hazelnut|pistachio|nuts?\b|trail mix|granola|protein bar|larabar|paleo bar|plant(-based)? (milk|yogurt))/,
  },
  {
    id: 'fish',
    terms: /\b(fish|seafood|salmon|tuna|cod\b|bali[kg]|deniz urun|somon|ton bali|levrek|uskumru|sardalya|morina)/,
    except: /\b(kabuklu deniz\w* ?\w*)/g,
    foods: /\b(fish|salmon|tuna|cod\b|halibut|sea bass|mackerel|sardine|trout|anchov)/,
  },
  {
    id: 'shellfish',
    terms: /\b(shellfish|seafood|shrimp|prawn|crab|lobster|mussel|crustacean|kabuklu deniz|deniz urun|karides|midye|yengec|istakoz)/,
    foods: /\b(shrimp|prawn|scampi|scallop|lobster|crab|mussel|clam|squid)/,
  },
  {
    id: 'soy',
    terms: /\b(soy|soja|tofu|tempeh|edamame|legume|baklagil)/,
    foods: /\b(soy|tofu|tempeh|edamame|miso|seitan|jerky|protein bar|plant(-based)? (protein|milk|yogurt)|(veggie|vegetable) burger)/,
  },
  {
    id: 'sesame',
    terms: /\b(sesame|susam|tahin|hummus|humus)/,
    foods: /\b(sesame|tahini|hummus|falafel|buns?\b)/,
  },
  {
    id: 'chickpea',
    terms: /\b(chickpea|nohut|legume|baklagil)/,
    foods: /\b(chickpea|hummus|falafel)/,
  },
  {
    id: 'legume',
    terms: /\b(legume|baklagil)/,
    ignore: /green beans/g,
    foods: /\b(lentil|beans?\b)/,
  },
  {
    id: 'pork',
    terms: /\b(pork|domuz|bacon|bekon|ham\b|halal|helal|kosher)/,
    ignore: /\b(chicken|turkey) sausages?/g,
    foods: /\b(pork|bacon|ham\b|sausage|prosciutto|pepperoni|salami|cobb)/,
  },
  {
    id: 'redMeat',
    terms: /\b(red meat|kirmizi et|beef|dana|sigir|meat|et\b)/,
    foods: /\b(beef|steak|ribeye|ny strip|mignon|lamb|pork|bacon|venison|bison|jerky|biltong|pepperoni|salami|prosciutto|burger patty|(turkey|lamb) burger)/,
  },
];

const FILLER =
  /\b(allerg(y|ies|ic)|intoleran(t|ce)|alerji\w*|intolerans\w*|free|no|to|i am|im|var|yok|none|icermeyen|olmasin|urunleri|products?)\b/g;

// Turkish letters are folded to ASCII so "SÜT", "süt" and "sut" are the same
// word, and so that \b works (it only knows ASCII letters).
function fold(text) {
  return String(text || '')
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function literalPattern(term) {
  const stem = term.length > 4 ? term.replace(/(ies|es|s)$/, '') : term;
  const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Short words match whole only: "bal" (honey) must not remove "balık" (fish).
  return new RegExp(`\\b${escaped}${stem.length <= 3 ? '\\b' : ''}`);
}

/**
 * Builds a check for one allergy text, e.g. "nuts, dairy" or "süt ve yumurta".
 * @returns {(english: string, localized?: string) => boolean} true when the food must be avoided
 */
export function createAllergenCheck(allergies) {
  const entries = fold(allergies)
    .split(/[,;/\n&+.]|\b(?:and|or|ve|veya)\b/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  const groups = new Set();
  const literals = [];

  for (const entry of entries) {
    const matched = ALLERGENS.filter(({ terms, except }) => terms.test(except ? entry.replace(except, ' ') : entry));
    matched.forEach((allergen) => groups.add(allergen));
    if (matched.length === 0) {
      const term = entry.replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
      if (term) literals.push(literalPattern(term));
    }
  }

  return (english, localized = '') => {
    const text = fold(english);
    for (const { ignore, foods } of groups) {
      if (foods.test(ignore ? text.replace(ignore, ' ') : text)) return true;
    }
    return literals.some((pattern) => pattern.test(text) || pattern.test(fold(localized)));
  };
}
