import { getExerciseVideoId } from '@fitflow/core';

const videos = {
  'back-squat': {
    src: new URL('../../../packages/core/media/back-squat.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/back-squat.jpg', import.meta.url).href,
  },
  'bench-press': {
    src: new URL('../../../packages/core/media/bench-press.mp4', import.meta.url).href,
    poster: new URL('../../../packages/core/media/bench-press.jpg', import.meta.url).href,
  },
};

export const getExerciseVideo = (name) => videos[getExerciseVideoId(name)] || null;
