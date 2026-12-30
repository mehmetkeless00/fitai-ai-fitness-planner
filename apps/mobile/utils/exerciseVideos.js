import { getExerciseVideoId } from '@fitflow/core';

// Entries without `source` are shown as a photo until their clip is ready.
const videos = {
  'back-squat': {
    source: require('../../../packages/core/media/back-squat.mp4'),
    poster: require('../../../packages/core/media/back-squat.jpg'),
  },
  'bench-press': {
    source: require('../../../packages/core/media/bench-press.mp4'),
    poster: require('../../../packages/core/media/bench-press.jpg'),
  },
  'tricep-pushdown': {
    source: require('../../../packages/core/media/tricep-pushdown.mp4'),
    poster: require('../../../packages/core/media/tricep-pushdown.jpg'),
  },
  'barbell-row': {
    source: require('../../../packages/core/media/barbell-row.mp4'),
    poster: require('../../../packages/core/media/barbell-row.jpg'),
  },
  'dumbbell-curl': {
    source: require('../../../packages/core/media/dumbbell-curl.mp4'),
    poster: require('../../../packages/core/media/dumbbell-curl.jpg'),
  },
  'deadlift': {
    source: require('../../../packages/core/media/deadlift.mp4'),
    poster: require('../../../packages/core/media/deadlift.jpg'),
  },
  'pull-up': {
    source: require('../../../packages/core/media/pull-up.mp4'),
    poster: require('../../../packages/core/media/pull-up.jpg'),
  },
  'goblet-squat': {
    source: require('../../../packages/core/media/goblet-squat.mp4'),
    poster: require('../../../packages/core/media/goblet-squat.jpg'),
  },
  'romanian-deadlift': {
    source: require('../../../packages/core/media/romanian-deadlift.mp4'),
    poster: require('../../../packages/core/media/romanian-deadlift.jpg'),
  },
  'overhead-press': {
    source: require('../../../packages/core/media/overhead-press.mp4'),
    poster: require('../../../packages/core/media/overhead-press.jpg'),
  },
  'dumbbell-shoulder-press': {
    source: require('../../../packages/core/media/dumbbell-shoulder-press.mp4'),
    poster: require('../../../packages/core/media/dumbbell-shoulder-press.jpg'),
  },
  'push-up': {
    source: require('../../../packages/core/media/push-up.mp4'),
    poster: require('../../../packages/core/media/push-up.jpg'),
  },
  'incline-bench-press': {
    poster: require('../../../packages/core/media/incline-bench-press.jpg'),
  },
  'dumbbell-bench-press': {
    source: require('../../../packages/core/media/dumbbell-bench-press.mp4'),
    poster: require('../../../packages/core/media/dumbbell-bench-press.jpg'),
  },
  'dumbbell-fly': {
    poster: require('../../../packages/core/media/dumbbell-fly.jpg'),
  },
  'incline-dumbbell-fly': {
    poster: require('../../../packages/core/media/incline-dumbbell-fly.jpg'),
  },
  'cable-fly': {
    poster: require('../../../packages/core/media/cable-fly.jpg'),
  },
  'lat-pulldown': {
    source: require('../../../packages/core/media/lat-pulldown.mp4'),
    poster: require('../../../packages/core/media/lat-pulldown.jpg'),
  },
  'one-arm-row': {
    source: require('../../../packages/core/media/one-arm-row.mp4'),
    poster: require('../../../packages/core/media/one-arm-row.jpg'),
  },
  'seated-cable-row': {
    source: require('../../../packages/core/media/seated-cable-row.mp4'),
    poster: require('../../../packages/core/media/seated-cable-row.jpg'),
  },
  'dumbbell-squat': {
    poster: require('../../../packages/core/media/dumbbell-squat.jpg'),
  },
  'sumo-squat': {
    poster: require('../../../packages/core/media/sumo-squat.jpg'),
  },
  'smith-machine-squat': {
    poster: require('../../../packages/core/media/smith-machine-squat.jpg'),
  },
  'hack-squat': {
    poster: require('../../../packages/core/media/hack-squat.jpg'),
  },
  'bulgarian-split-squat': {
    poster: require('../../../packages/core/media/bulgarian-split-squat.jpg'),
  },
  'lunge': {
    poster: require('../../../packages/core/media/lunge.jpg'),
  },
  'leg-press': {
    source: require('../../../packages/core/media/leg-press.mp4'),
    poster: require('../../../packages/core/media/leg-press.jpg'),
  },
  'leg-extension': {
    source: require('../../../packages/core/media/leg-extension.mp4'),
    poster: require('../../../packages/core/media/leg-extension.jpg'),
  },
  'lying-leg-curl': {
    source: require('../../../packages/core/media/lying-leg-curl.mp4'),
    poster: require('../../../packages/core/media/lying-leg-curl.jpg'),
  },
  'calf-raise': {
    source: require('../../../packages/core/media/calf-raise.mp4'),
    poster: require('../../../packages/core/media/calf-raise.jpg'),
  },
  'hip-thrust': {
    source: require('../../../packages/core/media/hip-thrust.mp4'),
    poster: require('../../../packages/core/media/hip-thrust.jpg'),
  },
  'glute-bridge': {
    poster: require('../../../packages/core/media/glute-bridge.jpg'),
  },
  'step-up': {
    poster: require('../../../packages/core/media/step-up.jpg'),
  },
  'lateral-raise': {
    source: require('../../../packages/core/media/lateral-raise.mp4'),
    poster: require('../../../packages/core/media/lateral-raise.jpg'),
  },
  'cable-lateral-raise': {
    poster: require('../../../packages/core/media/cable-lateral-raise.jpg'),
  },
  'face-pull': {
    poster: require('../../../packages/core/media/face-pull.jpg'),
  },
  'barbell-curl': {
    source: require('../../../packages/core/media/barbell-curl.mp4'),
    poster: require('../../../packages/core/media/barbell-curl.jpg'),
  },
  'hammer-curl': {
    poster: require('../../../packages/core/media/hammer-curl.jpg'),
  },
  'concentration-curl': {
    poster: require('../../../packages/core/media/concentration-curl.jpg'),
  },
  'dip': {
    poster: require('../../../packages/core/media/dip.jpg'),
  },
  'overhead-tricep-extension': {
    poster: require('../../../packages/core/media/overhead-tricep-extension.jpg'),
  },
  'plank': {
    poster: require('../../../packages/core/media/plank.jpg'),
  },
  'crunch': {
    poster: require('../../../packages/core/media/crunch.jpg'),
  },
  'ab-wheel': {
    source: require('../../../packages/core/media/ab-wheel.mp4'),
    poster: require('../../../packages/core/media/ab-wheel.jpg'),
  },
  'hanging-leg-raise': {
    source: require('../../../packages/core/media/hanging-leg-raise.mp4'),
    poster: require('../../../packages/core/media/hanging-leg-raise.jpg'),
  },
  'mountain-climber': {
    poster: require('../../../packages/core/media/mountain-climber.jpg'),
  },
  'kettlebell-swing': {
    poster: require('../../../packages/core/media/kettlebell-swing.jpg'),
  },
  'skull-crusher': {
    poster: require('../../../packages/core/media/skull-crusher.jpg'),
  },
  'incline-dumbbell-press': {
    source: require('../../../packages/core/media/incline-dumbbell-press.mp4'),
    poster: require('../../../packages/core/media/incline-dumbbell-press.jpg'),
  },
  'running': {
    poster: require('../../../packages/core/media/running.jpg'),
  },
  'walking': {
    poster: require('../../../packages/core/media/walking.jpg'),
  },
  'cycling': {
    poster: require('../../../packages/core/media/cycling.jpg'),
  },
  'stretching': {
    poster: require('../../../packages/core/media/stretching.jpg'),
  },
  'yoga': {
    poster: require('../../../packages/core/media/yoga.jpg'),
  },
  'cable-curl': {
    poster: require('../../../packages/core/media/cable-curl.jpg'),
  },
  'reverse-pec-deck': {
    poster: require('../../../packages/core/media/reverse-pec-deck.jpg'),
  },
  'dead-bug': {
    poster: require('../../../packages/core/media/dead-bug.jpg'),
  },
  'elliptical': {
    poster: require('../../../packages/core/media/elliptical.jpg'),
  },
  'rowing': {
    poster: require('../../../packages/core/media/rowing.jpg'),
  },
  'machine-row': {
    poster: require('../../../packages/core/media/machine-row.jpg'),
  },
  'cable-crunch': {
    poster: require('../../../packages/core/media/cable-crunch.jpg'),
  },
  'swimming': {
    poster: require('../../../packages/core/media/swimming.jpg'),
  },
  'jump-rope': {
    poster: require('../../../packages/core/media/jump-rope.jpg'),
  },
  'band-pull-up': {
    poster: require('../../../packages/core/media/band-pull-up.jpg'),
  },
  'smith-machine-calf-raise': {
    poster: require('../../../packages/core/media/smith-machine-calf-raise.jpg'),
  },
  'machine-fly': {
    poster: require('../../../packages/core/media/machine-fly.jpg'),
  },
  'machine-incline-press': {
    poster: require('../../../packages/core/media/machine-incline-press.jpg'),
  },
  'assisted-pull-up': {
    poster: require('../../../packages/core/media/assisted-pull-up.jpg'),
  },
  'tricep-machine': {
    poster: require('../../../packages/core/media/tricep-machine.jpg'),
  },
  'trap-bar-deadlift': {
    poster: require('../../../packages/core/media/trap-bar-deadlift.jpg'),
  },
  'good-morning': {
    poster: require('../../../packages/core/media/good-morning.jpg'),
  },
  'band-pull-apart': {
    poster: require('../../../packages/core/media/band-pull-apart.jpg'),
  },
  'pilates': {
    poster: require('../../../packages/core/media/pilates.jpg'),
  },
  'foam-rolling': {
    poster: require('../../../packages/core/media/foam-rolling.jpg'),
  },
  'decline-sit-up': {
    poster: require('../../../packages/core/media/decline-sit-up.jpg'),
  },
  'machine-shoulder-press': {
    poster: require('../../../packages/core/media/machine-shoulder-press.jpg'),
  },
  'tai-chi': {
    poster: require('../../../packages/core/media/tai-chi.jpg'),
  },
  'dynamic-stretching': {
    poster: require('../../../packages/core/media/dynamic-stretching.jpg'),
  },
  'mobility': {
    poster: require('../../../packages/core/media/mobility.jpg'),
  },
  'machine-curl': {
    poster: require('../../../packages/core/media/machine-curl.jpg'),
  },
  'incline-walk': {
    poster: require('../../../packages/core/media/incline-walk.jpg'),
  },
  'seal-row': {
    poster: require('../../../packages/core/media/seal-row.jpg'),
  },
  'machine-lateral-raise': {
    poster: require('../../../packages/core/media/machine-lateral-raise.jpg'),
  },
  'front-squat': {
    poster: require('../../../packages/core/media/front-squat.jpg'),
  },
  'machine-chest-press': {
    poster: require('../../../packages/core/media/machine-chest-press.jpg'),
  },
  'smith-machine-hip-thrust': {
    poster: require('../../../packages/core/media/smith-machine-hip-thrust.jpg'),
  },
  'sissy-squat': {
    poster: require('../../../packages/core/media/sissy-squat.jpg'),
  },
};

export const getExerciseVideo = (name) => videos[getExerciseVideoId(name)] || null;
