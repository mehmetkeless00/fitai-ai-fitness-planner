import { describe, it, expect } from 'vitest';
import { generateSmartPlan } from '../src/generateSmartPlan.js';
import { getPlanText } from '../src/planText.js';
import { exerciseMediaMap } from '../src/exerciseMediaMap.js';
import { readFileSync } from 'node:fs';

const shownText = new Set();
for (const fitnessGoal of ['lose-weight', 'build-muscle', 'endurance', 'maintenance', 'general-fitness']) {
  for (const experience of ['beginner', 'intermediate', 'advanced']) {
    for (const frequency of ['2', '3', '4', '5', '6', '7']) {
      const { workoutPlan } = generateSmartPlan({
        age: 30, gender: 'male', height: 175, weight: 80,
        fitnessGoal, experience, frequency, dietaryPreference: 'omnivore',
      });
      for (const day of workoutPlan) {
        shownText.add(day.recoveryTips);
        shownText.add(day.progressionGuidance);
        day.warmupExercises.forEach((x) => shownText.add(x));
        day.cooldownExercises.forEach((x) => shownText.add(x.name));
        for (const ex of day.exercises) {
          ex.muscleGroups.forEach((x) => shownText.add(x));
          (ex.warmupSets || []).forEach((x) => shownText.add(x.weight));
        }
      }
    }
  }
}
const translatable = [...shownText].filter((x) => x && !/^\d+%$/.test(x));

describe('getPlanText', () => {
  it('covers every text the plan generator produces', () => {
    expect(translatable.length).toBeGreaterThan(80);
    expect(translatable.filter((x) => getPlanText(x, 'tr') === x)).toEqual([]);
  });

  it('covers equipment names', () => {
    const names = new Set(Object.values(exerciseMediaMap).flatMap((x) => x.equipment || []));
    names.delete('Kettlebell');
    expect([...names].filter((x) => getPlanText(x, 'tr') === x)).toEqual([]);
  });

  it('covers the general instructions the web app falls back to', () => {
    const source = readFileSync(
      new URL('../../../apps/web/components/features/results/ExerciseDemo.js', import.meta.url),
      'utf8'
    );
    const texts = [...source.matchAll(/^\s+(?:setup|movement|breathing|commonMistake|safety): '([^']+)'/gm)].map((m) => m[1]);
    expect(texts).toHaveLength(40);
    expect(texts.filter((x) => getPlanText(x, 'tr') === x)).toEqual([]);
  });

  it('leaves English mode, percentages and unknown text alone', () => {
    expect(getPlanText('Chest', 'en')).toBe('Chest');
    expect(getPlanText('50%', 'tr')).toBe('50%');
    expect(getPlanText('My own note', 'tr')).toBe('My own note');
    expect(getPlanText('constructor', 'tr')).toBe('constructor');
    expect(getPlanText(undefined, 'tr')).toBeUndefined();
  });
});
