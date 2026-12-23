import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  blendRecoveryScore,
  countRecentWorkouts,
  generateCoachNarrative,
  translations,
  toDateKey,
  daysAgoKey,
} from '../src/index.js';

const originalTz = process.env.TZ;
const workoutPlan = Array.from({ length: 6 }, (_, i) => ({ day: `D${i}`, exercises: [{ name: 'x' }] }));
const plan = { fitnessGoal: 'lose-weight', recoveryScore: 70, workoutPlan };
const coachT = translations.en.coach;

afterEach(() => {
  vi.useRealTimers();
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe('recent workout window', () => {
  it("counts today's check-in just after midnight in Istanbul", () => {
    process.env.TZ = 'Europe/Istanbul';
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-23T21:30:00Z')); // Dec 24, 00:30 local
    const checkins = [{ date: toDateKey(), workoutsDone: ['Thursday'] }];
    expect(checkins[0].date).toBe('2026-12-24');
    expect(countRecentWorkouts(checkins, 7)).toBe(1);
    expect(generateCoachNarrative(plan, checkins, coachT).adherence).toContain('1/6');
    expect(blendRecoveryScore(70, checkins, workoutPlan)).not.toBe(70);
  });

  it('covers exactly the last 7 local calendar days', () => {
    const on = (n) => [{ date: daysAgoKey(n), workoutsDone: ['Monday'] }];
    expect(countRecentWorkouts(on(6), 7)).toBe(1);
    expect(countRecentWorkouts(on(7), 7)).toBe(0);
    expect(countRecentWorkouts(on(-1), 7)).toBe(0);
  });
});

describe('workout counting', () => {
  it('counts a mobile check-in (exercise names) as one workout', () => {
    const checkins = [{ date: daysAgoKey(1), workoutsDone: ['Bench Press', 'Pull-Ups', 'Squat'] }];
    expect(countRecentWorkouts(checkins, 7)).toBe(1);
  });

  it('counts each day in a web check-in (day names)', () => {
    const checkins = [{ date: daysAgoKey(1), workoutsDone: ['Monday', 'Tuesday'] }];
    expect(countRecentWorkouts(checkins, 7)).toBe(2);
  });
});

describe('coach narrative signs', () => {
  it('shows a minus for weight loss and for a lower recovery score', () => {
    const n = generateCoachNarrative(
      plan,
      [
        { date: daysAgoKey(14), weight: 84, workoutsDone: [] },
        { date: daysAgoKey(1), weight: 82, workoutsDone: [] },
      ],
      coachT
    );
    expect(n.headline).toContain('-2 kg');
    expect(n.recovery).toContain('-14');
  });
});
