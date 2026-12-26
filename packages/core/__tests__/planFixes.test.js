import { describe, it, expect } from 'vitest';
import {
  generateSmartPlan,
  recommendCalorieAdjustment,
  applyCalorieAdjustment,
  generateCoachNarrative,
  getExerciseVolume,
  swapMeal,
  swapExercise,
  toggleGroceryItem,
  translateMealPlan,
  translations,
} from '../src/index.js';

const profile = {
  age: 30,
  gender: 'male',
  height: 180,
  weight: 80,
  fitnessGoal: 'general-fitness',
  experience: 'beginner',
  frequency: 3,
  dietaryPreference: 'omnivore',
  allergies: '',
  lang: 'en',
};
const makePlan = (overrides = {}) => {
  const input = { ...profile, ...overrides };
  return { ...input, ...generateSmartPlan(input) };
};
const dayTotal = (day, pick) => Object.values(day.meals).reduce((sum, meal) => sum + pick(meal), 0);
const weighIn = (date, weight) => ({ date, weight, workoutsDone: [] });

describe('Easy sessions at higher levels', () => {
  const EASY = ['Recovery', 'Cardio', 'Flexibility'];

  it.each(['intermediate', 'advanced', 'elite'])(
    '%s: recovery and cardio stay as planned (regression: elite got a light walk 4x28 at RPE 8-9)',
    (experience) => {
      for (const frequency of [3, 4, 5, 6, 7]) {
        const easyOf = (level) =>
          makePlan({ experience: level, frequency }).workoutPlan
            .flatMap((d) => d.exercises)
            .filter((ex) => EASY.includes(ex.exerciseType));
        expect(easyOf(experience)).toEqual(easyOf('beginner'));
      }
    }
  );

  it('extra sets make the session longer (regression: 24 sets were still "50 min")', () => {
    const monday = (experience) => makePlan({ experience }).workoutPlan[0];
    const [easy, hard] = [monday('beginner'), monday('elite')];
    expect(hard.totalEstimatedTime).toBeGreaterThan(easy.totalEstimatedTime);
    const sum = hard.exercises.reduce((total, ex) => total + ex.estimatedDuration, 0);
    expect(hard.totalEstimatedTime).toBeGreaterThanOrEqual(sum);
  });
});

describe('Low-carb diets', () => {
  it.each([['keto', 10, 50], ['low-carb', 26, Infinity]])(
    '%s: the macros match the diet (regression: keto plans had 48%% carbs)',
    (dietaryPreference, maxShare, maxGrams) => {
      for (const fitnessGoal of ['build-muscle', 'lose-weight', 'endurance', 'general-fitness']) {
        const { macros, dailyCalories, mealPlan } = makePlan({ dietaryPreference, fitnessGoal, frequency: 6 });
        expect(macros.carbs.percentage).toBeLessThanOrEqual(maxShare);
        expect(macros.carbs.grams).toBeLessThanOrEqual(maxGrams);
        const kcal = macros.protein.grams * 4 + macros.carbs.grams * 4 + macros.fat.grams * 9;
        expect(Math.abs(kcal - dailyCalories)).toBeLessThan(15);

        for (const key of ['protein', 'carbs', 'fat']) {
          expect(Math.abs(dayTotal(mealPlan[0], (m) => m.macros[key]) - macros[key].grams)).toBeLessThanOrEqual(4);
          Object.values(mealPlan[0].meals).forEach((m) => expect(m.macros[key]).toBeGreaterThanOrEqual(0));
        }
      }
    }
  );
});

describe('applyCalorieAdjustment and the meals', () => {
  it.each(['omnivore', 'keto'])('%s: the meals follow the new target (regression: they kept the old total)', (dietaryPreference) => {
    const plan = makePlan({ dietaryPreference });
    const next = applyCalorieAdjustment(plan, -250);
    for (const day of next.mealPlan) {
      expect(Math.abs(dayTotal(day, (m) => m.calories) - next.dailyCalories)).toBeLessThanOrEqual(2);
      expect(Math.abs(dayTotal(day, (m) => m.macros.carbs) - next.macros.carbs.grams)).toBeLessThanOrEqual(4);
    }
    expect(next.mealPlan[0].meals.lunch.name).toBe(plan.mealPlan[0].meals.lunch.name);
    expect(dayTotal(plan.mealPlan[0], (m) => m.calories)).toBeGreaterThan(next.dailyCalories);
  });
});

describe('recommendCalorieAdjustment uses current data', () => {
  const plan = { fitnessGoal: 'lose-weight', dailyCalories: 2000 };

  it('judges the last four weeks, not the whole history', () => {
    const rec = recommendCalorieAdjustment(plan, [
      weighIn('2026-01-01', 95),
      weighIn('2026-06-01', 80),
      weighIn('2026-06-15', 79.25),
    ]);
    expect(rec.status).toBe('on-track');
  });

  it('ignores weigh-ins from before the plan or the last adjustment', () => {
    const history = [weighIn('2026-05-28', 84), weighIn('2026-06-10', 80), weighIn('2026-06-24', 79.25)];
    expect(recommendCalorieAdjustment({ ...plan, generatedAt: '2026-06-10T09:00:00.000Z' }, history).status).toBe('on-track');
    expect(recommendCalorieAdjustment({ ...plan, calorieAdjustedAt: '2026-06-20T09:00:00.000Z' }, history).status).toBe('insufficient-data');
  });

  it('is not thrown off by one odd weigh-in at the end', () => {
    const steady = [0, 4, 8, 12, 16, 20].map((d) => weighIn(`2026-06-${String(d + 1).padStart(2, '0')}`, 80 - d * (0.375 / 7)));
    const rec = recommendCalorieAdjustment(plan, [...steady, weighIn('2026-06-22', 79.6)]);
    expect(rec.status).toBe('on-track');
  });

  it('never tells a minor, or someone at the calorie floor, to eat less', () => {
    const flat = [weighIn('2026-06-01', 60), weighIn('2026-06-15', 63)];
    const teen = { fitnessGoal: 'build-muscle', dailyCalories: 2600, age: '16' };
    expect(recommendCalorieAdjustment(teen, flat).status).toBe('hold');
    expect(recommendCalorieAdjustment({ ...plan, dailyCalories: 1200, age: 40 }, flat).status).toBe('hold');
    expect(recommendCalorieAdjustment({ ...plan, dailyCalories: 1300, age: 40 }, flat).deltaCalories).toBe(-100);
    for (const lang of ['en', 'tr']) {
      const { coach } = translations[lang];
      expect(generateCoachNarrative(teen, flat, coach).recommendation).toBe(coach.recHold);
    }
  });
});

describe('getExerciseVolume', () => {
  it('shows minutes for timed sessions (regression: a walk was "1 set x 30 reps")', () => {
    expect(getExerciseVolume({ exerciseType: 'Recovery', sets: 1, reps: 30 }, 'tr')).toEqual({ timed: true, text: '30 dk' });
    expect(getExerciseVolume({ exerciseType: 'Cardio', sets: 10, reps: 1 }, 'en')).toEqual({ timed: true, text: '10×1 min' });
    expect(getExerciseVolume({ exerciseType: 'Compound', sets: 3, reps: 8 }, 'en')).toEqual({ timed: false, text: '3×8' });
  });

  it('shows seconds for a plank that replaced a rep exercise', () => {
    expect(getExerciseVolume({ name: 'Plank', exerciseType: 'Isolation', sets: 3, reps: 10 }, 'tr')).toEqual({ timed: true, text: '3×30-45 sn' });
  });
});

describe('Swapping', () => {
  it('swapMeal cycles through every option, keeps the numbers and updates the shopping list', () => {
    const plan = makePlan();
    const before = plan.mealPlan[0].meals.lunch;
    const seen = new Set([before.name]);
    let next = plan;
    for (let i = 0; i < 3; i++) {
      next = swapMeal(next, 0, 'lunch', 'en');
      seen.add(next.mealPlan[0].meals.lunch.name);
    }
    expect(seen.size).toBe(4);
    const after = next.mealPlan[0].meals.lunch;
    expect([after.calories, after.timing]).toEqual([before.calories, before.timing]);
    const listed = Object.values(next.groceryList).flat();
    after.description.split(',').map((s) => s.trim()).filter((s) => s.length > 2).forEach((item) => expect(listed).toContain(item));
    expect(plan.mealPlan[0].meals.lunch).toBe(before);
  });

  it('swapMeal on a plan made in another language leaves one language, not two', () => {
    const next = swapMeal(makePlan({ lang: 'en' }), 0, 'lunch', 'tr');
    expect(next.lang).toBe('tr');
    expect(translateMealPlan(next, 'en').mealPlan[1].meals.dinner.name).not.toBe(next.mealPlan[1].meals.dinner.name);
  });

  it('swapMeal respects allergies', () => {
    let plan = makePlan({ allergies: 'nuts, dairy' });
    for (let i = 0; i < 5; i++) {
      plan = swapMeal(plan, 0, 'snack', 'en');
      expect(`${plan.mealPlan[0].meals.snack.name} ${plan.mealPlan[0].meals.snack.description}`).not.toMatch(/almond|yogurt|cheese/i);
    }
  });

  it('swapExercise returns to the original after a full round', () => {
    const plan = makePlan();
    const { name, alternatives } = plan.workoutPlan[0].exercises[0];
    let next = swapExercise(plan, 0, 0);
    expect(next.workoutPlan[0].exercises[0].name).toBe(alternatives[0]);
    for (let i = 0; i < alternatives.length; i++) next = swapExercise(next, 0, 0);
    expect(next.workoutPlan[0].exercises[0]).toEqual(plan.workoutPlan[0].exercises[0]);
    expect(next.workoutPlan[0].exercises[0].name).toBe(name);
  });
});

describe('toggleGroceryItem', () => {
  it('ticks and unticks an item without touching the plan it was given', () => {
    const plan = makePlan();
    const ticked = toggleGroceryItem(plan, 'olive oil');
    expect(ticked.groceryChecked).toEqual(['olive oil']);
    expect(plan.groceryChecked).toBeUndefined();
    expect(toggleGroceryItem(ticked, 'olive oil').groceryChecked).toEqual([]);
  });
});
