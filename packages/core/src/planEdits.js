import { generateGroceryList, getMealOptions, translateMealPlan } from './generateSmartPlan.js';

const TIMED_TYPES = ['Recovery', 'Cardio', 'Flexibility'];
const TIME_UNITS = { en: { min: 'min', sec: 's' }, tr: { min: 'dk', sec: 'sn' } };

/**
 * Sets and reps as text. Cardio, recovery and mobility store minutes in `reps`,
 * and a plank that replaced a rep exercise is held for seconds.
 */
export function getExerciseVolume(exercise, lang = 'en') {
  const { name, exerciseType, sets, reps } = exercise;
  const units = TIME_UNITS[lang] || TIME_UNITS.en;
  if (TIMED_TYPES.includes(exerciseType)) {
    return { timed: true, text: `${sets > 1 ? `${sets}×` : ''}${reps} ${units.min}` };
  }
  if (name === 'Plank') return { timed: true, text: `${sets}×30-45 ${units.sec}` };
  return { timed: false, text: `${sets}×${reps}` };
}

/**
 * Puts the next suitable meal in a slot; calories, macros and timing stay.
 * The result is wholly in `lang`, so a swap never mixes two languages.
 */
export function swapMeal(planData, dayIdx, slot, lang = 'en') {
  const plan = translateMealPlan(planData, lang);
  const current = plan.mealPlan[dayIdx].meals[slot];
  const options = getMealOptions(plan.dietaryPreference, plan.allergies || '', lang)[slot] || [];
  const next = options[(options.findIndex((o) => o.name === current.name) + 1) % options.length];
  if (!next || next.name === current.name) return planData;

  const meal = {
    ...current,
    name: next.name,
    description: next.description,
    _srcIdx: next._srcIdx,
    _srcDiet: next._srcDiet,
    prepTime: next.prepTime || current.prepTime,
    difficulty: next.difficulty || 'Easy',
    alternatives: next.alternatives || [],
  };
  const mealPlan = plan.mealPlan.map((day, i) =>
    i === dayIdx ? { ...day, meals: { ...day.meals, [slot]: meal } } : day
  );
  return { ...plan, mealPlan, groceryList: generateGroceryList(mealPlan) };
}

/** Promotes the first alternative; the old exercise goes last, so swapping always comes back round. */
export function swapExercise(planData, dayIdx, exIdx) {
  const { name, alternatives = [] } = planData.workoutPlan[dayIdx].exercises[exIdx];
  if (alternatives.length === 0) return planData;
  const [first, ...rest] = alternatives;

  return {
    ...planData,
    workoutPlan: planData.workoutPlan.map((day, i) =>
      i !== dayIdx
        ? day
        : {
            ...day,
            exercises: day.exercises.map((ex, j) =>
              j === exIdx ? { ...ex, name: first, alternatives: [...rest, name] } : ex
            ),
          }
    ),
  };
}

/** Ticks a shopping list item off, or puts it back. */
export function toggleGroceryItem(planData, item) {
  const checked = planData.groceryChecked || [];
  return {
    ...planData,
    groceryChecked: checked.includes(item) ? checked.filter((i) => i !== item) : [...checked, item],
  };
}
