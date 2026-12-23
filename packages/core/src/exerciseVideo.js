import { exerciseAliases } from './exerciseMediaMap.js';

/**
 * Exercise name → clip id. The files are `packages/core/media/<id>.jpg` and, once
 * the clip is made, `<id>.mp4`; each app maps the id to a bundled file in its `exerciseVideos.js`,
 * because Metro and webpack only bundle paths written out literally.
 */
export const videoByExercise = {
  'barbell back squat': 'back-squat',
  'back squat': 'back-squat',
  'barbell bench press': 'bench-press',
  'tricep rope pushdown': 'tricep-pushdown',
  'tricep pushdown': 'tricep-pushdown',
  'barbell row': 'barbell-row',
  'barbell rows': 'barbell-row',
  'bicep curls': 'dumbbell-curl',
  'deadlift': 'deadlift',
  'pull-ups': 'pull-up',
  'pull ups': 'pull-up',
  'goblet squat': 'goblet-squat',
  'romanian deadlift': 'romanian-deadlift',
  'overhead press': 'overhead-press',
  'dumbbell shoulder press': 'dumbbell-shoulder-press',
};

/** Clip id for an exercise name, or null when it has no photo or clip yet. */
export function getExerciseVideoId(exerciseName) {
  if (!exerciseName) return null;
  const name = exerciseName.toLowerCase().trim();
  return videoByExercise[name] || videoByExercise[exerciseAliases[name]] || null;
}
