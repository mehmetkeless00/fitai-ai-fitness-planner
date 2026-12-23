import { describe, it, expect } from 'vitest';
import {
  getExerciseAnimation,
  getAnimationFrame,
  getAnimationJoints,
  phaseAt,
  ANIMATION_WIDTH,
  ANIMATION_HEIGHT,
} from '../src/exerciseAnimation/index.js';
import { movements, movementByExercise } from '../src/exerciseAnimation/movements.js';
import { BONES } from '../src/exerciseAnimation/skeleton.js';

const ids = Object.keys(movements);
const TIMES = Array.from({ length: 21 }, (_, i) => i / 20);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('getExerciseAnimation', () => {
  it('resolves plan names through aliases, ignoring case', () => {
    expect(getExerciseAnimation(' Barbell Back Squat ').id).toBe('squat');
    expect(getExerciseAnimation('Dumbbell Curls').id).toBe('dumbbellCurl');
  });

  it('returns null for unknown or empty names', () => {
    expect(getExerciseAnimation('')).toBeNull();
    expect(getExerciseAnimation(null)).toBeNull();
    expect(getExerciseAnimation('underwater basket weaving')).toBeNull();
  });

  it('every mapped name points at a real movement', () => {
    for (const id of Object.values(movementByExercise)) expect(movements).toHaveProperty(id);
  });
});

describe.each(ids)('%s', (id) => {
  const animation = { id, duration: movements[id].duration };

  it('keeps every limb at its real length', () => {
    for (const t of TIMES) {
      const { joints } = getAnimationJoints(animation, t);
      for (const s of ['L', 'R']) {
        const arm = joints[`arm${s}`];
        const leg = joints[`leg${s}`];
        expect(dist(arm.root, arm.joint)).toBeCloseTo(BONES.upperArm, 3);
        expect(dist(arm.joint, arm.end)).toBeCloseTo(BONES.forearm, 3);
        expect(dist(leg.root, leg.joint)).toBeCloseTo(BONES.thigh, 3);
        expect(dist(leg.joint, leg.end)).toBeCloseTo(BONES.shank, 3);
      }
    }
  });

  it('hands and feet reach their targets, so nothing slips off a bar or the floor', () => {
    for (const t of TIMES) {
      const { joints, pose } = getAnimationJoints(animation, t);
      for (const s of ['L', 'R']) {
        expect(dist(joints[`arm${s}`].end, pose.hands[s])).toBeLessThan(0.5);
        expect(dist(joints[`leg${s}`].end, pose.feet[s].at)).toBeLessThan(0.5);
      }
    }
  });

  it('stays inside the frame with finite coordinates', () => {
    for (const t of TIMES) {
      for (const { role, d } of getAnimationFrame(animation, t)) {
        expect(d).not.toMatch(/NaN|Infinity|undefined/);
        if (role === 'floor') continue;
        // Endpoints of every path command; arc radii and flags are skipped.
        for (const m of d.matchAll(/(?:[ML]|A[\d.]+ [\d.]+ 0 [01] 1 )(-?[\d.]+) (-?[\d.]+)/g)) {
          expect(Number(m[1])).toBeGreaterThanOrEqual(0);
          expect(Number(m[1])).toBeLessThanOrEqual(ANIMATION_WIDTH);
          expect(Number(m[2])).toBeGreaterThanOrEqual(0);
          expect(Number(m[2])).toBeLessThanOrEqual(ANIMATION_HEIGHT);
        }
      }
    }
  });

  it('loops without a jump and highlights a muscle', () => {
    expect(getAnimationFrame(animation, 0)).toEqual(getAnimationFrame(animation, 1));
    expect(getAnimationFrame(animation, 0.45).some((s) => s.role === 'muscle')).toBe(true);
  });
});

it('phaseAt is continuous', () => {
  for (let i = 0; i < 1000; i++) expect(Math.abs(phaseAt((i + 1) / 1000) - phaseAt(i / 1000))).toBeLessThan(0.01);
});
