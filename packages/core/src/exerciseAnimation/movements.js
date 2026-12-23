import { mix, mix3 } from './geometry.js';
import { both, feet, handFromAngles, onTorso } from './skeleton.js';

// Each movement maps k (0 = start position, 1 = end of the working range) to a
// pose plus its equipment. `muscles` are the regions drawn in the accent color.

const ANKLE = 7;

const squat = {
  view: { azimuth: 38, pitch: 8 },
  duration: 3600,
  muscles: ['quads', 'glutes'],
  pose(k) {
    const p = {
      hip: [mix(-1, -25, k), mix(89.5, 45, k)],
      lean: mix(6, 38, k),
      nod: mix(-4, -26, k),
      feet: feet(0, ANKLE, 17),
      toeOut: 20,
      kneePole: [1, 0, 0.35],
      elbowPole: [-0.5, -1, 0.1],
    };
    // Bar rests on the upper back, so it follows the torso.
    const bar = onTorso(p, 48, -13);
    return { ...p, hands: both(bar[0], bar[1], 30), props: [{ type: 'barbell', at: bar }] };
  },
};

const benchPress = {
  view: { azimuth: 58, pitch: 24 },
  duration: 3400,
  muscles: ['chest', 'triceps'],
  pose(k) {
    const bar = [mix(-48, -37, k), mix(103, 70, k), 0];
    return {
      hip: [0, 54],
      lean: -90,
      feet: feet(40, ANKLE, 21),
      kneePole: [0.4, 1, 0.1],
      hands: both(bar[0], bar[1], 33),
      elbowPole: [0.35, -1, 0.75],
      props: [{ type: 'bench', from: -84, to: 12, y: 43 }, { type: 'barbell', at: bar, plate: 17 }],
    };
  },
};

const pullUp = {
  view: { azimuth: -52, pitch: 4 },
  duration: 3600,
  muscles: ['lats', 'biceps'],
  pose(k) {
    const hip = [mix(0, -7, k), mix(113, 149, k)];
    return {
      hip,
      lean: mix(0, -4, k),
      nod: mix(0, -8, k),
      feet: feet(hip[0] - 16, hip[1] - 78, 7, 50),
      toeOut: 0,
      hands: both(0, 216, 31),
      elbowPole: mix3([0.2, -1, 0.6], [0.1, -1, 0.9], k),
      props: [{ type: 'pullupBar', y: 216 }],
    };
  },
};

const dumbbellCurl = {
  view: { azimuth: 40, pitch: 6 },
  duration: 3000,
  muscles: ['biceps'],
  pose(k) {
    const p = {
      hip: [0, 90],
      lean: 0,
      feet: feet(0, ANKLE, 11),
      elbowPole: [-1, -0.1, 0],
    };
    const hands = {
      L: handFromAngles(p, 1, mix(-3, 6, k), mix(8, 142, k), 7),
      R: handFromAngles(p, -1, mix(-3, 6, k), mix(8, 142, k), 7),
    };
    return {
      ...p,
      hands,
      props: [{ type: 'dumbbell', at: hands.L }, { type: 'dumbbell', at: hands.R }],
    };
  },
};

export const movements = { squat, benchPress, pullUp, dumbbellCurl };

// Normalized exercise name → movement. Names missing here fall back to the
// exerciseAliases target, so only real differences (e.g. dumbbells) need a line.
export const movementByExercise = {
  'barbell back squat': 'squat',
  'back squat': 'squat',
  squat: 'squat',
  'barbell bench press': 'benchPress',
  'pull-ups': 'pullUp',
  'pull ups': 'pullUp',
  'bicep curls': 'dumbbellCurl',
};
