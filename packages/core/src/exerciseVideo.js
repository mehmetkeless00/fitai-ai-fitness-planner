import { exerciseAliases } from './exerciseMediaMap.js';

/**
 * Exercise name → clip id. The files are `packages/core/media/<id>.mp4` and
 * `<id>.jpg`; each app maps the id to a bundled file in its `exerciseVideos.js`,
 * because Metro and webpack only bundle paths written out literally.
 */
export const videoByExercise = {
  'barbell back squat': 'back-squat',
  'back squat': 'back-squat',
  'barbell bench press': 'bench-press',
};

/** Clip id for an exercise name, or null when it has no filmed demo yet. */
export function getExerciseVideoId(exerciseName) {
  if (!exerciseName) return null;
  const name = exerciseName.toLowerCase().trim();
  return videoByExercise[name] || videoByExercise[exerciseAliases[name]] || null;
}
