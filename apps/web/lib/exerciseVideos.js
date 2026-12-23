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
    poster: new URL('../../../packages/core/media/tricep-pushdown.jpg', import.meta.url).href,
  },
  'barbell-row': {
    poster: new URL('../../../packages/core/media/barbell-row.jpg', import.meta.url).href,
  },
  'dumbbell-curl': {
    poster: new URL('../../../packages/core/media/dumbbell-curl.jpg', import.meta.url).href,
  },
  'deadlift': {
    poster: new URL('../../../packages/core/media/deadlift.jpg', import.meta.url).href,
  },
  'pull-up': {
    poster: new URL('../../../packages/core/media/pull-up.jpg', import.meta.url).href,
  },
  'goblet-squat': {
    poster: new URL('../../../packages/core/media/goblet-squat.jpg', import.meta.url).href,
  },
  'romanian-deadlift': {
    poster: new URL('../../../packages/core/media/romanian-deadlift.jpg', import.meta.url).href,
  },
  'overhead-press': {
    poster: new URL('../../../packages/core/media/overhead-press.jpg', import.meta.url).href,
  },
  'dumbbell-shoulder-press': {
    poster: new URL('../../../packages/core/media/dumbbell-shoulder-press.jpg', import.meta.url).href,
  },
};

export const getExerciseVideo = (name) => videos[getExerciseVideoId(name)] || null;
