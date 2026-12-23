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
    poster: require('../../../packages/core/media/tricep-pushdown.jpg'),
  },
  'barbell-row': {
    poster: require('../../../packages/core/media/barbell-row.jpg'),
  },
  'dumbbell-curl': {
    poster: require('../../../packages/core/media/dumbbell-curl.jpg'),
  },
  'deadlift': {
    poster: require('../../../packages/core/media/deadlift.jpg'),
  },
  'pull-up': {
    poster: require('../../../packages/core/media/pull-up.jpg'),
  },
  'goblet-squat': {
    poster: require('../../../packages/core/media/goblet-squat.jpg'),
  },
  'romanian-deadlift': {
    poster: require('../../../packages/core/media/romanian-deadlift.jpg'),
  },
  'overhead-press': {
    poster: require('../../../packages/core/media/overhead-press.jpg'),
  },
  'dumbbell-shoulder-press': {
    poster: require('../../../packages/core/media/dumbbell-shoulder-press.jpg'),
  },
};

export const getExerciseVideo = (name) => videos[getExerciseVideoId(name)] || null;
