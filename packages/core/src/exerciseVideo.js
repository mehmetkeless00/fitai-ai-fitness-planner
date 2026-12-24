import { exerciseAliases } from './exerciseMediaMap.js';

/**
 * Exercise name → clip id. The files are `packages/core/media/<id>.jpg` and, once
 * the clip is made, `<id>.mp4`; each app maps the id to a bundled file in its `exerciseVideos.js`,
 * because Metro and webpack only bundle paths written out literally.
 */
export const videoByExercise = {
  'barbell back squat': 'back-squat',
  'back squat': 'back-squat',
  'squat': 'back-squat',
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
  'push ups': 'push-up',
  'incline barbell bench press': 'incline-bench-press',
  'incline dumbbell bench': 'incline-dumbbell-press',
  'incline dumbbell press': 'incline-dumbbell-press',
  'dumbbell bench press': 'dumbbell-bench-press',
  'dumbbell chest fly': 'dumbbell-fly',
  'incline dumbbell flyes': 'incline-dumbbell-fly',
  'cable chest fly': 'cable-fly',
  'lat pulldown': 'lat-pulldown',
  'single arm dumbbell row': 'one-arm-row',
  'seated cable row': 'seated-cable-row',
  'dumbbell squat': 'dumbbell-squat',
  'sumo squat': 'sumo-squat',
  'smith machine squat': 'smith-machine-squat',
  'hack squat': 'hack-squat',
  'bulgarian split squat': 'bulgarian-split-squat',
  'lunges': 'lunge',
  'lunge': 'lunge',
  'dumbbell lunges': 'lunge',
  'leg press': 'leg-press',
  'leg extension': 'leg-extension',
  'leg curl': 'lying-leg-curl',
  'lying leg curl': 'lying-leg-curl',
  'calf raises': 'calf-raise',
  'hip thrust': 'hip-thrust',
  'glute bridge': 'glute-bridge',
  'step-ups': 'step-up',
  'step ups': 'step-up',
  'lateral raises': 'lateral-raise',
  'cable lateral raise': 'cable-lateral-raise',
  'face pulls': 'face-pull',
  'barbell curls': 'barbell-curl',
  'hammer curls': 'hammer-curl',
  'concentration curls': 'concentration-curl',
  'tricep dips': 'dip',
  'tricep overhead extension': 'overhead-tricep-extension',
  'skull crusher': 'skull-crusher',
  'skull crushers': 'skull-crusher',
  'plank': 'plank',
  'crunches': 'crunch',
  'crunch': 'crunch',
  'ab wheel rollout': 'ab-wheel',
  'hanging leg raises': 'hanging-leg-raise',
  'mountain climbers': 'mountain-climber',
  'kettlebell swings': 'kettlebell-swing',
  'running': 'running',
  'walking': 'walking',
  'cycling': 'cycling',
  'sprint intervals on bike': 'cycling',
  'stretching': 'stretching',
  'yoga': 'yoga',
  'cable curls': 'cable-curl',
  'reverse pec deck': 'reverse-pec-deck',
  'dead bug': 'dead-bug',
  'elliptical': 'elliptical',
  'rowing': 'rowing',
  'rowing intervals': 'rowing',
};

// These share another exercise's instructions, but its photo would show the wrong equipment or position.
const withoutVideo = new Set([
  'seated leg curl',
  'incline treadmill walk',
]);

/** Clip id for an exercise name, or null when it has no photo or clip yet. */
export function getExerciseVideoId(exerciseName) {
  if (!exerciseName) return null;
  const name = exerciseName.toLowerCase().trim();
  if (withoutVideo.has(name)) return null;
  return videoByExercise[name] || videoByExercise[exerciseAliases[name]] || null;
}
