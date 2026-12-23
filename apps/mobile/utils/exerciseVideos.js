import { getExerciseVideoId } from '@fitflow/core';

const videos = {
  'back-squat': {
    source: require('../../../packages/core/media/back-squat.mp4'),
    poster: require('../../../packages/core/media/back-squat.jpg'),
  },
  'bench-press': {
    source: require('../../../packages/core/media/bench-press.mp4'),
    poster: require('../../../packages/core/media/bench-press.jpg'),
  },
};

export const getExerciseVideo = (name) => videos[getExerciseVideoId(name)] || null;
