import { describe, it, expect } from 'vitest';
import { createAllergenCheck } from '../src/allergens.js';
import { generateSmartPlan, getMealOptions, translateMealPlan } from '../src/generateSmartPlan.js';

const DIETS = ['omnivore', 'vegetarian', 'vegan', 'keto', 'paleo', 'mediterranean', 'low-carb'];

// Written separately from the filter's own word lists, so a gap there shows up here.
const HARMLESS =
  /(almond|coconut|oat|plant|plant-based|peanut|cashew|nut) (milk|butter|yogurt|cream)|(butter )?lettuce wraps?|butter lettuce|coconut flour|coconut|zucchini noodles|\(no bun\)|veggie|(badem|bitkisel|yulaf|hindistan cevizi) (süt|yoğur)\S*|hindistan cevizi|kaju kreması|tereyağı marulu|kabak erişte/gi;
const FORBIDDEN = {
  dairy: /milk|cheese|yogurt|butter|cream|feta|mozzarella|parmesan|ghee|hollandaise|süt|peynir|yoğurt|tereyağ|krema|sade yağ/i,
  gluten: /bread|toast|bun\b|pasta|wrap|tortilla|flour|wheat|oat|granola|cracker|farro|ekmek|makarna|dürüm|buğday|yulaf|kraker/i,
  nuts: /nut\b|nuts\b|almond|walnut|cashew|pecan|granola|badem|ceviz|kaju|fıstı|kuruyemiş|pekan/i,
  egg: /\begg|omelet|mayo|hollandaise|yumurta|omlet/i,
  fish: /salmon|tuna|\bcod\b|fish|mackerel|somon|ton bal|balı[kğ]/i,
  shellfish: /shrimp|scampi|karides/i,
  soy: /tofu|tempeh|soy|soya/i,
  sesame: /tahini|hummus|tahin|humus/i,
  pork: /pork|bacon|ham\b|pepperoni|domuz|bekon/i,
};
const TYPED = [
  ['dairy', 'dairy'], ['Milk', 'dairy'], ['lactose intolerant', 'dairy'], ['süt ürünleri', 'dairy'], ['SÜT', 'dairy'], ['laktoz', 'dairy'],
  ['gluten', 'gluten'], ['wheat', 'gluten'], ['çölyak', 'gluten'], ['buğday', 'gluten'],
  ['nuts', 'nuts'], ['kuruyemiş', 'nuts'], ['fındık', 'nuts'], ['tree nuts and peanuts', 'nuts'],
  ['eggs', 'egg'], ['yumurta alerjim var', 'egg'],
  ['fish', 'fish'], ['balık', 'fish'], ['shellfish', 'shellfish'], ['deniz ürünleri', 'shellfish'], ['deniz ürünleri', 'fish'],
  ['soy', 'soy'], ['soya', 'soy'], ['sesame', 'sesame'], ['susam', 'sesame'], ['pork', 'pork'], ['helal', 'pork'],
];

describe('Allergens typed in either language', () => {
  it.each(TYPED)('"%s" removes every %s meal and alternative', (typed, group) => {
    for (const diet of DIETS) {
      for (const lang of ['en', 'tr']) {
        for (const meals of Object.values(getMealOptions(diet, typed, lang))) {
          for (const meal of meals) {
            for (const text of [meal.name, meal.description, ...meal.alternatives]) {
              // "nuts" keeps coconut, but almond milk and nut butters must still go
              const cleaned = group === 'nuts' ? text.replace(/coconut|hindistan cevizi/gi, '') : text.replace(HARMLESS, '');
              expect(cleaned).not.toMatch(FORBIDDEN[group]);
            }
          }
        }
      }
    }
  });

  it("handles the form's own examples together and still offers a choice in every slot", () => {
    for (const typed of ['nuts, dairy, gluten', 'kuruyemiş, süt ürünleri, gluten', 'fıstık, laktoz']) {
      for (const diet of DIETS) {
        for (const meals of Object.values(getMealOptions(diet, typed, 'tr'))) {
          expect(new Set(meals.map((m) => m.name)).size).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('keeps foods that only sound like the allergen', () => {
    expect(createAllergenCheck('dairy')('almond milk, coconut yogurt, butter lettuce wraps')).toBe(false);
    expect(createAllergenCheck('nuts')('coconut oil')).toBe(false);
    expect(createAllergenCheck('egg')('Veggie sticks')).toBe(false);
    expect(createAllergenCheck('tree nuts')('peanut')).toBe(false);
    expect(createAllergenCheck('bal')('fish', 'balık')).toBe(false);
  });

  it('matches single foods outside the groups in either language', () => {
    expect(createAllergenCheck('mantar')('mushrooms', 'mantar')).toBe(true);
    expect(createAllergenCheck('tomatoes')('tomato sauce', 'domates sosu')).toBe(true);
    expect(createAllergenCheck('')('anything')).toBe(false);
    expect(createAllergenCheck('yok')('anything')).toBe(false);
  });

  it('the gluten-free diet leaves out gluten (regression: it served normal bread and pasta)', () => {
    for (const lang of ['en', 'tr']) {
      for (const meals of Object.values(getMealOptions('gluten-free', '', lang))) {
        expect(meals.length).toBeGreaterThanOrEqual(2);
        for (const meal of meals) {
          for (const text of [meal.name, meal.description, ...meal.alternatives]) {
            expect(text.replace(HARMLESS, '')).not.toMatch(FORBIDDEN.gluten);
          }
        }
      }
    }
  });

  it('adds nothing to the options when no allergy is given', () => {
    for (const diet of DIETS) {
      for (const meals of Object.values(getMealOptions(diet, '', 'en'))) {
        expect(meals.every((m) => m._srcDiet === diet)).toBe(true);
      }
    }
  });

  it('keeps meals and alternatives safe after switching the plan language', () => {
    const profile = { age: 30, gender: 'female', height: 165, weight: 60, fitnessGoal: 'general-fitness', experience: 'beginner', frequency: 3, dietaryPreference: 'omnivore', allergies: 'süt, gluten, kuruyemiş' };
    const plan = { ...profile, ...generateSmartPlan({ ...profile, lang: 'tr' }) };
    const translated = translateMealPlan(plan, 'en');
    for (const [i, day] of translated.mealPlan.entries()) {
      for (const [slot, meal] of Object.entries(day.meals)) {
        expect(meal.name).not.toBe(plan.mealPlan[i].meals[slot].name);
        for (const text of [meal.name, meal.description, ...meal.alternatives]) {
          for (const group of ['dairy', 'gluten']) expect(text.replace(HARMLESS, '')).not.toMatch(FORBIDDEN[group]);
        }
      }
    }
  });
});
