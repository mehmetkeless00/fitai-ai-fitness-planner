import { exerciseAliases } from '../exerciseMediaMap.js';
import { add, mul, dot, mix3, makeCamera, capsulePath, hullPath, ring } from './geometry.js';
import { solvePose } from './skeleton.js';
import { bodyParts, caps } from './body.js';
import { movements, movementByExercise } from './movements.js';

export const ANIMATION_WIDTH = 320;
export const ANIMATION_HEIGHT = 180;
const PADDING = 12;
const MAX_SCALE = 1.05;

/** Animation for an exercise name, or null when none is drawn yet. */
export function getExerciseAnimation(exerciseName) {
  if (!exerciseName) return null;
  const name = exerciseName.toLowerCase().trim();
  const id = movementByExercise[name] || movementByExercise[exerciseAliases[name]];
  return id ? { id, duration: movements[id].duration } : null;
}

// Only these get a contour line. Everything else sits inside them, or (bars) is
// drawn in segments that must not show seams.
const OUTLINED = new Set(['skinShade', 'shirtShade', 'sole', 'shoe', 'shorts', 'shortsShade', 'hair', 'equipment', 'pad']);

const ease = (x) => x * x * (3 - 2 * x);

/** Loop time (0–1) → range of motion (0–1): lower, short pause, return, short pause. */
export function phaseAt(t) {
  const x = ((t % 1) + 1) % 1;
  if (x < 0.42) return ease(x / 0.42);
  if (x < 0.5) return 1;
  if (x < 0.88) return 1 - ease((x - 0.5) / 0.38);
  return 0;
}

const solid = (points) => ({ kind: 'hull', points });
const center = (points) => mul(points.reduce(add, [0, 0, 0]), 1 / points.length);

function box(x0, x1, y0, y1, z0, z1) {
  const pts = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
  return solid(pts);
}

/** Disc lying across z, `t` thick, drawn as a rim with a lighter outer face. */
function disc(at, z, r, t, cam, tone = 'equipment') {
  const near = cam.toward[2] >= 0 ? z + t / 2 : z - t / 2;
  const far = cam.toward[2] >= 0 ? z - t / 2 : z + t / 2;
  const c = (zz) => [at[0], at[1], at[2] + zz];
  return {
    at: c(z),
    layers: [
      { role: tone, pieces: [solid([...ring(c(near), r), ...ring(c(far), r)])] },
      { role: 'equipmentLight', pieces: [solid(ring(c(near), r * 0.72))] },
      { role: tone, pieces: [solid(ring(c(near), r * 0.2, 'z', 12))] },
    ],
  };
}

const rod = (a, b, r, role = 'metal') => ({ at: mix3(a, b, 0.5), layers: [{ role, pieces: [caps(a, r, b, r)] }] });

const PROPS = {
  barbell({ at, plate = 21 }, cam) {
    const z = (v) => [at[0], at[1], v];
    const parts = [];
    for (const s of [1, -1]) {
      parts.push(rod(z(s * 14), z(s * 36), 1.5), rod(z(s * 36), z(s * 53), 1.8), rod(z(s * 55), z(s * 66), 1.8), disc(at, s * 54, plate, 5, cam));
    }
    parts.push(rod(z(-14), z(14), 1.5));
    return parts;
  },
  dumbbell({ at }, cam) {
    const z = (v) => [at[0], at[1], at[2] + v];
    return [disc(at, 8, 6.5, 6, cam), rod(z(-8), z(8), 1.8), disc(at, -8, 6.5, 6, cam)];
  },
  bench({ from, to, y }) {
    const leg = (x) => ({ role: 'equipment', pieces: [box(x - 2, x + 2, 0, y - 6, -11, 11)] });
    return [
      {
        at: [(from + to) / 2, y, 0],
        bias: -500,
        layers: [leg(from + 12), leg(to - 12), { role: 'pad', pieces: [box(from, to, y - 7, y, -14, 14)] }],
      },
    ];
  },
  pullupBar({ y }) {
    return [rod([0, y, -60], [0, y, 60], 2.4)];
  },
};

function buildParts(id, k, cam) {
  const movement = movements[id];
  const pose = movement.pose(k);
  const joints = solvePose(pose);
  const parts = bodyParts(joints, movement.muscles, cam);
  for (const prop of pose.props || []) parts.push(...PROPS[prop.type](prop, cam));
  return { parts, joints, pose };
}

function flatten(p, cam) {
  return [dot(p, cam.right), -dot(p, cam.up)];
}

function bounds(parts, cam, box2 = [Infinity, Infinity, -Infinity, -Infinity]) {
  const grow = (p, r) => {
    const [x, y] = flatten(p, cam);
    box2[0] = Math.min(box2[0], x - r);
    box2[1] = Math.min(box2[1], y - r);
    box2[2] = Math.max(box2[2], x + r);
    box2[3] = Math.max(box2[3], y + r);
  };
  for (const part of parts)
    for (const layer of part.layers)
      for (const s of layer.pieces) {
        if (s.kind === 'hull') s.points.forEach((p) => grow(p, 0));
        else {
          grow(s.a, s.ra);
          grow(s.b, s.rb);
        }
      }
  return box2;
}

// The camera is fixed for the whole loop, so framing is worked out once per movement.
const stages = new Map();
function stageFor(id) {
  if (stages.has(id)) return stages.get(id);
  const { view } = movements[id];
  const cam = makeCamera(view.azimuth, view.pitch);
  let b;
  let low = Infinity;
  for (let i = 0; i <= 10; i++) {
    const { parts, joints } = buildParts(id, i / 10, cam);
    b = bounds(parts, cam, b);
    low = Math.min(low, joints.legL.end[1], joints.legR.end[1]);
  }
  const scale = Math.min(
    MAX_SCALE,
    (ANIMATION_WIDTH - 2 * PADDING) / (b[2] - b[0]),
    (ANIMATION_HEIGHT - 2 * PADDING) / (b[3] - b[1])
  );
  const stage = {
    cam,
    scale,
    dx: ANIMATION_WIDTH / 2 - (scale * (b[0] + b[2])) / 2,
    dy: ANIMATION_HEIGHT - PADDING - scale * b[3],
    grounded: low < 12,
  };
  stages.set(id, stage);
  return stage;
}

/**
 * Shapes for one frame, back to front: [{ role, d }] in a 320×180 box.
 * `role` names what the shape is; the apps decide its color. Shapes with role
 * 'outline' are filled and stroked in one dark tone, giving each part a contour.
 */
export function getAnimationFrame(animation, t) {
  const { cam, scale, dx, dy, grounded } = stageFor(animation.id);
  const { parts, joints } = buildParts(animation.id, phaseAt(t), cam);
  const px = (p) => {
    const [x, y] = flatten(p, cam);
    return [x * scale + dx, y * scale + dy];
  };
  const draw = (s) => {
    if (s.kind === 'hull') return hullPath(s.points.map(px));
    return capsulePath(...px(s.a), s.ra * scale, ...px(s.b), s.rb * scale);
  };

  const shapes = [];
  if (grounded) {
    const mid = center([joints.hips, joints.legL.end, joints.legR.end, joints.chest]);
    shapes.push({ role: 'floor', d: hullPath(ring([mid[0], 0, 0], 46, 'y', 32).map(px)) });
  }
  const depth = (p) => dot(p.at, cam.toward) + (p.bias || 0);
  for (const part of parts.sort((a, b) => depth(a) - depth(b))) {
    const outer = part.layers.filter((l) => OUTLINED.has(l.role)).flatMap((l) => l.pieces);
    if (outer.length) shapes.push({ role: 'outline', d: outer.map(draw).join('') });
    for (const layer of part.layers) shapes.push({ role: layer.role, d: layer.pieces.map(draw).join('') });
  }
  return shapes;
}

/** Joint positions for a frame. Used by tests to check form and limb lengths. */
export function getAnimationJoints(animation, t) {
  const { cam } = stageFor(animation.id);
  const { joints, pose } = buildParts(animation.id, phaseAt(t), cam);
  return { joints, pose };
}
