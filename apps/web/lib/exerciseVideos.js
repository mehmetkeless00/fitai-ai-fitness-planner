import { getExerciseVideoId } from '@fitflow/core';

// Entries without `src` are shown as a photo until their clip is ready.
const videos = {
  'back-squat': {
    src: new URL('../../../packages/core/media/back-squat.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/back-squat.jpg', import.meta.url).href,
  },
  'bench-press': {
    src: new URL('../../../packages/core/media/bench-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/bench-press.jpg', import.meta.url).href,
  },
  'tricep-pushdown': {
    src: new URL('../../../packages/core/media/tricep-pushdown.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/tricep-pushdown.jpg', import.meta.url).href,
  },
  'barbell-row': {
    src: new URL('../../../packages/core/media/barbell-row.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/barbell-row.jpg', import.meta.url).href,
  },
  'dumbbell-curl': {
    src: new URL('../../../packages/core/media/dumbbell-curl.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/dumbbell-curl.jpg', import.meta.url).href,
  },
  'deadlift': {
    src: new URL('../../../packages/core/media/deadlift.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/deadlift.jpg', import.meta.url).href,
  },
  'pull-up': {
    src: new URL('../../../packages/core/media/pull-up.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/pull-up.jpg', import.meta.url).href,
  },
  'goblet-squat': {
    src: new URL('../../../packages/core/media/goblet-squat.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/goblet-squat.jpg', import.meta.url).href,
  },
  'romanian-deadlift': {
    src: new URL('../../../packages/core/media/romanian-deadlift.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/romanian-deadlift.jpg', import.meta.url).href,
  },
  'overhead-press': {
    src: new URL('../../../packages/core/media/overhead-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/overhead-press.jpg', import.meta.url).href,
  },
  'dumbbell-shoulder-press': {
    src: new URL('../../../packages/core/media/dumbbell-shoulder-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/dumbbell-shoulder-press.jpg', import.meta.url).href,
  },
  'push-up': {
    src: new URL('../../../packages/core/media/push-up.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/push-up.jpg', import.meta.url).href,
  },
  'incline-bench-press': {
    poster: new URL('../../../packages/core/media/incline-bench-press.jpg', import.meta.url).href,
  },
  'dumbbell-bench-press': {
    src: new URL('../../../packages/core/media/dumbbell-bench-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/dumbbell-bench-press.jpg', import.meta.url).href,
  },
  'dumbbell-fly': {
    poster: new URL('../../../packages/core/media/dumbbell-fly.jpg', import.meta.url).href,
  },
  'incline-dumbbell-fly': {
    poster: new URL('../../../packages/core/media/incline-dumbbell-fly.jpg', import.meta.url).href,
  },
  'cable-fly': {
    poster: new URL('../../../packages/core/media/cable-fly.jpg', import.meta.url).href,
  },
  'lat-pulldown': {
    src: new URL('../../../packages/core/media/lat-pulldown.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/lat-pulldown.jpg', import.meta.url).href,
  },
  'one-arm-row': {
    src: new URL('../../../packages/core/media/one-arm-row.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/one-arm-row.jpg', import.meta.url).href,
  },
  'seated-cable-row': {
    src: new URL('../../../packages/core/media/seated-cable-row.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/seated-cable-row.jpg', import.meta.url).href,
  },
  'dumbbell-squat': {
    poster: new URL('../../../packages/core/media/dumbbell-squat.jpg', import.meta.url).href,
  },
  'sumo-squat': {
    poster: new URL('../../../packages/core/media/sumo-squat.jpg', import.meta.url).href,
  },
  'smith-machine-squat': {
    poster: new URL('../../../packages/core/media/smith-machine-squat.jpg', import.meta.url).href,
  },
  'hack-squat': {
    poster: new URL('../../../packages/core/media/hack-squat.jpg', import.meta.url).href,
  },
  'bulgarian-split-squat': {
    poster: new URL('../../../packages/core/media/bulgarian-split-squat.jpg', import.meta.url).href,
  },
  'lunge': {
    poster: new URL('../../../packages/core/media/lunge.jpg', import.meta.url).href,
  },
  'leg-press': {
    src: new URL('../../../packages/core/media/leg-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/leg-press.jpg', import.meta.url).href,
  },
  'leg-extension': {
    src: new URL('../../../packages/core/media/leg-extension.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/leg-extension.jpg', import.meta.url).href,
  },
  'lying-leg-curl': {
    src: new URL('../../../packages/core/media/lying-leg-curl.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/lying-leg-curl.jpg', import.meta.url).href,
  },
  'calf-raise': {
    src: new URL('../../../packages/core/media/calf-raise.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/calf-raise.jpg', import.meta.url).href,
  },
  'hip-thrust': {
    src: new URL('../../../packages/core/media/hip-thrust.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/hip-thrust.jpg', import.meta.url).href,
  },
  'glute-bridge': {
    poster: new URL('../../../packages/core/media/glute-bridge.jpg', import.meta.url).href,
  },
  'step-up': {
    poster: new URL('../../../packages/core/media/step-up.jpg', import.meta.url).href,
  },
  'lateral-raise': {
    src: new URL('../../../packages/core/media/lateral-raise.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/lateral-raise.jpg', import.meta.url).href,
  },
  'cable-lateral-raise': {
    poster: new URL('../../../packages/core/media/cable-lateral-raise.jpg', import.meta.url).href,
  },
  'face-pull': {
    poster: new URL('../../../packages/core/media/face-pull.jpg', import.meta.url).href,
  },
  'barbell-curl': {
    src: new URL('../../../packages/core/media/barbell-curl.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/barbell-curl.jpg', import.meta.url).href,
  },
  'hammer-curl': {
    poster: new URL('../../../packages/core/media/hammer-curl.jpg', import.meta.url).href,
  },
  'concentration-curl': {
    poster: new URL('../../../packages/core/media/concentration-curl.jpg', import.meta.url).href,
  },
  'dip': {
    poster: new URL('../../../packages/core/media/dip.jpg', import.meta.url).href,
  },
  'overhead-tricep-extension': {
    poster: new URL('../../../packages/core/media/overhead-tricep-extension.jpg', import.meta.url).href,
  },
  'plank': {
    poster: new URL('../../../packages/core/media/plank.jpg', import.meta.url).href,
  },
  'crunch': {
    poster: new URL('../../../packages/core/media/crunch.jpg', import.meta.url).href,
  },
  'ab-wheel': {
    src: new URL('../../../packages/core/media/ab-wheel.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/ab-wheel.jpg', import.meta.url).href,
  },
  'hanging-leg-raise': {
    src: new URL('../../../packages/core/media/hanging-leg-raise.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/hanging-leg-raise.jpg', import.meta.url).href,
  },
  'mountain-climber': {
    poster: new URL('../../../packages/core/media/mountain-climber.jpg', import.meta.url).href,
  },
  'kettlebell-swing': {
    poster: new URL('../../../packages/core/media/kettlebell-swing.jpg', import.meta.url).href,
  },
  'skull-crusher': {
    poster: new URL('../../../packages/core/media/skull-crusher.jpg', import.meta.url).href,
  },
  'incline-dumbbell-press': {
    src: new URL('../../../packages/core/media/incline-dumbbell-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/incline-dumbbell-press.jpg', import.meta.url).href,
  },
  'running': {
    poster: new URL('../../../packages/core/media/running.jpg', import.meta.url).href,
  },
  'walking': {
    poster: new URL('../../../packages/core/media/walking.jpg', import.meta.url).href,
  },
  'cycling': {
    poster: new URL('../../../packages/core/media/cycling.jpg', import.meta.url).href,
  },
  'stretching': {
    poster: new URL('../../../packages/core/media/stretching.jpg', import.meta.url).href,
  },
  'yoga': {
    poster: new URL('../../../packages/core/media/yoga.jpg', import.meta.url).href,
  },
  'cable-curl': {
    poster: new URL('../../../packages/core/media/cable-curl.jpg', import.meta.url).href,
  },
  'reverse-pec-deck': {
    poster: new URL('../../../packages/core/media/reverse-pec-deck.jpg', import.meta.url).href,
  },
  'dead-bug': {
    poster: new URL('../../../packages/core/media/dead-bug.jpg', import.meta.url).href,
  },
  'elliptical': {
    poster: new URL('../../../packages/core/media/elliptical.jpg', import.meta.url).href,
  },
  'rowing': {
    poster: new URL('../../../packages/core/media/rowing.jpg', import.meta.url).href,
  },
  'machine-row': {
    poster: new URL('../../../packages/core/media/machine-row.jpg', import.meta.url).href,
  },
  'cable-crunch': {
    poster: new URL('../../../packages/core/media/cable-crunch.jpg', import.meta.url).href,
  },
  'swimming': {
    poster: new URL('../../../packages/core/media/swimming.jpg', import.meta.url).href,
  },
  'jump-rope': {
    poster: new URL('../../../packages/core/media/jump-rope.jpg', import.meta.url).href,
  },
  'band-pull-up': {
    poster: new URL('../../../packages/core/media/band-pull-up.jpg', import.meta.url).href,
  },
  'smith-machine-calf-raise': {
    poster: new URL('../../../packages/core/media/smith-machine-calf-raise.jpg', import.meta.url).href,
  },
  'machine-fly': {
    poster: new URL('../../../packages/core/media/machine-fly.jpg', import.meta.url).href,
  },
  'machine-incline-press': {
    poster: new URL('../../../packages/core/media/machine-incline-press.jpg', import.meta.url).href,
  },
  'assisted-pull-up': {
    poster: new URL('../../../packages/core/media/assisted-pull-up.jpg', import.meta.url).href,
  },
  'tricep-machine': {
    poster: new URL('../../../packages/core/media/tricep-machine.jpg', import.meta.url).href,
  },
  'trap-bar-deadlift': {
    poster: new URL('../../../packages/core/media/trap-bar-deadlift.jpg', import.meta.url).href,
  },
  'good-morning': {
    poster: new URL('../../../packages/core/media/good-morning.jpg', import.meta.url).href,
  },
  'band-pull-apart': {
    poster: new URL('../../../packages/core/media/band-pull-apart.jpg', import.meta.url).href,
  },
  'pilates': {
    poster: new URL('../../../packages/core/media/pilates.jpg', import.meta.url).href,
  },
  'foam-rolling': {
    poster: new URL('../../../packages/core/media/foam-rolling.jpg', import.meta.url).href,
  },
  'decline-sit-up': {
    poster: new URL('../../../packages/core/media/decline-sit-up.jpg', import.meta.url).href,
  },
  'machine-shoulder-press': {
    poster: new URL('../../../packages/core/media/machine-shoulder-press.jpg', import.meta.url).href,
  },
  'tai-chi': {
    poster: new URL('../../../packages/core/media/tai-chi.jpg', import.meta.url).href,
  },
  'dynamic-stretching': {
    poster: new URL('../../../packages/core/media/dynamic-stretching.jpg', import.meta.url).href,
  },
  'mobility': {
    poster: new URL('../../../packages/core/media/mobility.jpg', import.meta.url).href,
  },
  'machine-curl': {
    poster: new URL('../../../packages/core/media/machine-curl.jpg', import.meta.url).href,
  },
  'incline-walk': {
    poster: new URL('../../../packages/core/media/incline-walk.jpg', import.meta.url).href,
  },
  'seal-row': {
    poster: new URL('../../../packages/core/media/seal-row.jpg', import.meta.url).href,
  },
  'machine-lateral-raise': {
    poster: new URL('../../../packages/core/media/machine-lateral-raise.jpg', import.meta.url).href,
  },
  'front-squat': {
    poster: new URL('../../../packages/core/media/front-squat.jpg', import.meta.url).href,
  },
  'machine-chest-press': {
    poster: new URL('../../../packages/core/media/machine-chest-press.jpg', import.meta.url).href,
  },
  'smith-machine-hip-thrust': {
    poster: new URL('../../../packages/core/media/smith-machine-hip-thrust.jpg', import.meta.url).href,
  },
  'sissy-squat': {
    poster: new URL('../../../packages/core/media/sissy-squat.jpg', import.meta.url).href,
  },
};

export const getExerciseVideo = (name) => videos[getExerciseVideoId(name)] || null;
