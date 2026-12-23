import { add, sub, mul, norm, rad, solveLimb } from './geometry.js';

export const BONES = {
  shank: 42,
  thigh: 42,
  torso: 50,
  upperArm: 29,
  forearm: 26,
  hipWidth: 9,
  shoulderWidth: 18,
};

/** Torso axes for a forward lean in degrees (0 upright, 90 face-down, -90 on the back). */
export function torsoAxes(lean) {
  const a = rad(lean);
  return { up: [Math.sin(a), Math.cos(a), 0], front: [Math.cos(a), -Math.sin(a), 0] };
}

/** World position of a point given in torso space: `u` cm up from the hips, `f` cm forward, `z` sideways. */
export function onTorso(pose, u, f, z = 0) {
  const { up, front } = torsoAxes(pose.lean);
  return add([pose.hip[0], pose.hip[1], z], add(mul(up, u), mul(front, f)));
}

export const shoulderOf = (pose, side) => onTorso(pose, BONES.torso, 0, side * BONES.shoulderWidth);

/**
 * Hand position from arm angles, for moves where the elbow leads (curls, raises).
 * Angles are degrees from straight down, positive forward; `flare` swings the arm out sideways.
 */
export function handFromAngles(pose, side, upperDeg, foreDeg, flare = 0) {
  const dir = (deg) => {
    const a = rad(deg);
    const o = rad(flare);
    return [Math.sin(a) * Math.cos(o), -Math.cos(a) * Math.cos(o), side * Math.sin(o)];
  };
  const elbow = add(shoulderOf(pose, side), mul(dir(upperDeg), BONES.upperArm));
  return add(elbow, mul(dir(foreDeg), BONES.forearm));
}

const mirror = (v, side) => [v[0], v[1], v[2] * side];

/** Resolves a pose into joint positions. Sides: L = +z, R = -z. */
export function solvePose(pose) {
  const { up, front } = torsoAxes(pose.lean);
  const hips = [pose.hip[0], pose.hip[1], 0];
  const chest = add(hips, mul(up, BONES.torso));
  const neckAxes = torsoAxes(pose.lean + (pose.nod || 0));
  const head = add(add(chest, mul(up, 5)), mul(neckAxes.up, 17));
  const limbs = {};
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    const foot = pose.feet[name];
    const toe = rad(pose.toeOut ?? 12);
    const tilt = rad(foot.tilt || 0); // positive = toes down
    limbs[`leg${name}`] = {
      ...solveLimb(
        add(hips, [0, 0, side * BONES.hipWidth]),
        foot.at,
        BONES.thigh,
        BONES.shank,
        mirror(pose.kneePole || [1, 0, 0.15], side)
      ),
      toeDir: norm([Math.cos(toe) * Math.cos(tilt), -Math.sin(tilt), side * Math.sin(toe) * Math.cos(tilt)]),
    };
    limbs[`arm${name}`] = solveLimb(
      shoulderOf(pose, side),
      pose.hands[name],
      BONES.upperArm,
      BONES.forearm,
      mirror(pose.elbowPole || [-1, -0.3, 0.2], side)
    );
  }
  return { hips, chest, head, up, front, headUp: neckAxes.up, headFront: neckAxes.front, ...limbs };
}

/** Same hand or foot position on both sides, `z` cm out from the midline. */
export const both = (x, y, z) => ({ L: [x, y, z], R: [x, y, -z] });
export const feet = (x, y, z, tilt = 0) => ({ L: { at: [x, y, z], tilt }, R: { at: [x, y, -z], tilt } });
export const reachOf = (limb) => sub(limb.end, limb.root);
