import { describe, it, expect } from 'vitest';
import {
  exerciseMediaMap,
  exerciseAliases,
  getExerciseDemo,
  getExerciseColor,
} from '../src/exerciseMediaMap.js';
import { generateSmartPlan } from '../src/generateSmartPlan.js';

const INSTRUCTION_FIELDS = ['setup', 'movement', 'breathing', 'commonMistake', 'safety'];

function allPlanExerciseNames() {
  const names = new Set();
  for (const fitnessGoal of ['general-fitness', 'build-muscle', 'lose-weight', 'endurance', 'flexibility', 'performance']) {
    for (const experience of ['beginner', 'intermediate', 'advanced', 'elite']) {
      for (const frequency of [2, 3, 4, 5, 6, 7]) {
        const plan = generateSmartPlan({
          age: 30, gender: 'male', height: 180, weight: 80,
          fitnessGoal, experience, frequency,
          dietaryPreference: 'omnivore', allergies: '', lang: 'en',
        });
        for (const day of plan.workoutPlan) {
          for (const ex of day.exercises || []) [ex.name, ...(ex.alternatives || [])].forEach((n) => names.add(n));
        }
      }
    }
  }
  return [...names];
}

describe('exerciseMediaMap data', () => {
  it('keys are lowercase and trimmed', () => {
    for (const key of Object.keys(exerciseMediaMap)) {
      expect(key).toBe(key.toLowerCase().trim());
    }
  });

  it('every entry has complete EN and TR instructions', () => {
    const incomplete = [];
    for (const [key, entry] of Object.entries(exerciseMediaMap)) {
      for (const lang of ['en', 'tr']) {
        for (const field of INSTRUCTION_FIELDS) {
          if (!entry.instructions?.[lang]?.[field]) incomplete.push(`${key}.${lang}.${field}`);
        }
      }
    }
    expect(incomplete).toEqual([]);
  });
});

describe('getExerciseDemo', () => {
  it('returns null for empty or unknown names', () => {
    expect(getExerciseDemo('')).toBeNull();
    expect(getExerciseDemo(null)).toBeNull();
    expect(getExerciseDemo('underwater basket weaving')).toBeNull();
  });

  it('normalizes case and whitespace', () => {
    expect(getExerciseDemo('  Barbell Bench Press ')).not.toBeNull();
  });

  it('returns flat instructions in the requested language', () => {
    const en = getExerciseDemo('barbell bench press', 'en');
    const tr = getExerciseDemo('barbell bench press', 'tr');
    expect(en.setup).toBe(exerciseMediaMap['barbell bench press'].instructions.en.setup);
    expect(tr.setup).toBe(exerciseMediaMap['barbell bench press'].instructions.tr.setup);
    expect(tr.setup).not.toBe(en.setup);
  });

  it('falls back to English for an unsupported language', () => {
    const de = getExerciseDemo('barbell bench press', 'de');
    expect(de.setup).toBe(getExerciseDemo('barbell bench press', 'en').setup);
  });

  it('always returns an equipment array', () => {
    const demo = getExerciseDemo('plank');
    expect(Array.isArray(demo.equipment)).toBe(true);
  });

  it('describes the equipment and position the clip shows', () => {
    for (const name of ['Incline Dumbbell Bench', 'Incline Dumbbell Press']) {
      expect(getExerciseDemo(name, 'en').equipment).toContain('Dumbbells');
      expect(getExerciseDemo(name, 'en').setup).not.toMatch(/\bbar\b/);
      expect(getExerciseDemo(name, 'tr').setup).toMatch(/dumbbell/);
    }
    for (const name of ['Skull Crusher', 'Skull Crushers']) {
      expect(getExerciseDemo(name, 'en').setup).toMatch(/^Lie flat on bench/);
    }
    expect(getExerciseDemo('Incline Barbell Bench Press', 'en').equipment).toContain('Barbell');
  });

  it('every alias points at a real map key (lookup is one hop)', () => {
    const dangling = Object.entries(exerciseAliases)
      .filter(([, target]) => !exerciseMediaMap[target])
      .map(([alias, target]) => `${alias} → ${target}`);
    expect(dangling).toEqual([]);
  });

  it('alias keys are lowercase and trimmed', () => {
    for (const alias of Object.keys(exerciseAliases)) {
      expect(alias).toBe(alias.toLowerCase().trim());
    }
  });

  it('resolves every exercise and alternative the plan generator can produce', () => {
    const missing = allPlanExerciseNames().filter((n) => !getExerciseDemo(n));
    expect(missing).toEqual([]);
  });
});

describe('getExerciseColor', () => {
  it('maps known categories and falls back to slate', () => {
    expect(getExerciseColor('barbell bench press')).toBe('#3b82f6');
    expect(getExerciseColor('nonexistent')).toBe('#64748b');
  });
});

// The text must describe what the photo or clip of the same exercise shows.
describe('text matches the visuals', () => {
  const texts = (name) => ['en', 'tr'].map((lang) => JSON.stringify(getExerciseDemo(name, lang)).toLowerCase());

  it('overhead press uses an overhand grip', () => {
    const [en, tr] = texts('Overhead Press');
    expect(en).toContain('overhand grip');
    expect(tr).toContain('üstten tutuş');
    expect(en + tr).not.toMatch(/neutral grip|nötr tutuş/);
  });

  it('calf raises are done on a flat floor with dumbbells', () => {
    const [en, tr] = texts('Calf Raises');
    expect(getExerciseDemo('Calf Raises').equipment).toEqual(['Optional Dumbbells']);
    expect(en).toContain('flat floor');
    expect(tr).toContain('düz zemin');
    expect(en + tr).not.toMatch(/\bstep\b|basama/);
  });

  it('incline treadmill walk has its own text and equipment', () => {
    const [en, tr] = texts('Incline treadmill walk');
    expect(getExerciseDemo('Incline treadmill walk').equipment).toEqual(['Treadmill']);
    expect(en).toContain('incline');
    expect(tr).toContain('eğim');
  });

  it('leg curl is the lying version', () => {
    const [en, tr] = texts('Leg Curl');
    expect(en).toContain('face down');
    expect(tr).toContain('yüzüstü');
    expect(en + tr).not.toMatch(/\bsit\b|oturun/);
  });
});
