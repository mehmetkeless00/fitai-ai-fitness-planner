import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { getExerciseVideoId, videoByExercise } from '../src/exerciseVideo.js';
import { getExerciseDemo } from '../src/exerciseMediaMap.js';

const root = new URL('../../../', import.meta.url);
const ids = [...new Set(Object.values(videoByExercise))];

describe('getExerciseVideoId', () => {
  it('resolves names through aliases, ignoring case', () => {
    expect(getExerciseVideoId(' Barbell Back Squat ')).toBe('back-squat');
    expect(getExerciseVideoId('Barbell Squat')).toBe('back-squat');
    expect(getExerciseVideoId('Barbell Bent-Over Row')).toBe('barbell-row');
  });

  it('returns null when there is no photo or clip', () => {
    expect(getExerciseVideoId('')).toBeNull();
    expect(getExerciseVideoId(null)).toBeNull();
    expect(getExerciseVideoId('Underwater Basket Weaving')).toBeNull();
  });

  it('shows no photo when the alias would show a different exercise', () => {
    expect(getExerciseVideoId('Lying Leg Curl')).toBe('lying-leg-curl');
    expect(getExerciseVideoId('Light Cardio')).toBe('walking');
    expect(getExerciseVideoId('Seated Leg Curl')).toBeNull();
  });

  it('prefers a photo made for the name over the one its alias has', () => {
    expect(getExerciseVideoId('Incline Barbell Press')).toBe('incline-bench-press');
    expect(getExerciseVideoId('Incline Dumbbell Press')).toBe('incline-dumbbell-press');
    expect(getExerciseVideoId('Skull Crushers')).toBe('skull-crusher');
    expect(getExerciseVideoId('Incline Treadmill Walk')).toBe('incline-walk');
  });

  it('plays a clip for the names a plan uses for these exercises', () => {
    for (const name of ['Lat Pulldown', 'Seated Cable Row', 'Cable Rows', 'Lateral Raises', 'Push-ups', 'Barbell Curls', 'Hanging Leg Raises', 'Overhead Press', 'Barbell Overhead Press']) {
      expect(existsSync(new URL(`packages/core/media/${getExerciseVideoId(name)}.mp4`, root))).toBe(true);
    }
    expect(getExerciseVideoId('Cable Lateral Raises')).toBe('cable-lateral-raise');
    expect(getExerciseVideoId('Machine Lateral Raises')).toBe('machine-lateral-raise');
  });

  it('every mapped name is a known exercise', () => {
    for (const name of Object.keys(videoByExercise)) expect(getExerciseDemo(name)).toBeTruthy();
  });

  it.each(ids)('%s has a small photo, a small clip if any, and an entry in both apps', (id) => {
    const clip = new URL(`packages/core/media/${id}.mp4`, root);
    const hasClip = existsSync(clip);
    if (hasClip) expect(statSync(clip).size).toBeLessThan(2_000_000);
    expect(statSync(new URL(`packages/core/media/${id}.jpg`, root)).size).toBeLessThan(200_000);
    for (const app of ['apps/web/lib/exerciseVideos.js', 'apps/mobile/utils/exerciseVideos.js']) {
      const source = readFileSync(new URL(app, root), 'utf8');
      expect(source.includes(`media/${id}.mp4`)).toBe(hasClip);
      expect(source).toContain(`media/${id}.jpg`);
    }
  });
});
