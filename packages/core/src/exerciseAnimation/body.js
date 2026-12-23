import { add, sub, mul, dot, norm, mix3, perpendicular } from './geometry.js';

// Draws the figure as an illustrated person. Every body part is a chain of
// spheres ("stations") along a bone, so contours like the calf or shoulder come
// from real 3D volume and stay correct from any camera angle.

export const caps = (a, ra, b, rb) => ({ kind: 'capsule', a, ra, b, rb });
const Z = (v) => [0, 0, v];

/** Adds a curve point between each pair of stations so contours don't look faceted. */
function smooth(st) {
  const out = [st[0]];
  for (let i = 1; i < st.length; i++) {
    const [p0, p1, p2, p3] = [st[Math.max(0, i - 2)], st[i - 1], st[i], st[Math.min(st.length - 1, i + 1)]];
    const mid = (a, b, c, d) => (9 * (b + c) - a - d) / 16;
    out.push({ at: [0, 1, 2].map((k) => mid(p0.at[k], p1.at[k], p2.at[k], p3.at[k])), r: mid(p0.r, p1.r, p2.r, p3.r) }, p2);
  }
  return out;
}
const chain = (stations) => {
  const st = stations.length > 2 ? smooth(stations) : stations;
  return st.slice(1).map((s, i) => caps(st[i].at, st[i].r, s.at, s.r));
};

/** Stations [position along bone 0–1, radius, offset toward `dir`] → spheres. */
const alongBone = (a, b, dir, list) =>
  list.map(([s, r, off = 0]) => ({ at: add(mix3(a, b, s), mul(dir, off)), r }));

const UPPER_ARM = [[0, 7.1], [0.2, 6.6, -0.2], [0.45, 5.6, -0.5], [0.72, 4.8, -0.3], [1, 4.1]];
const FOREARM = [[0, 4.1], [0.2, 4.9, 0.5], [0.45, 4.3, 0.3], [0.86, 2.8]];
const THIGH = [[0, 9.8, -0.8], [0.25, 9.2, 0.5], [0.55, 7.7, 0.8], [0.85, 6, 0.3], [1, 5.6]];
const SHANK = [[0, 5.5], [0.14, 5.3, 0.6], [0.32, 5.9, 1.7], [0.55, 4.7, 1.1], [0.82, 3.4, 0.2], [1, 3.4]];

// Torso cross-sections: [height above hips, half width, radius, forward offset].
const TORSO = [[0, 7, 9.2, 0], [9, 6.6, 8.6, 0], [19, 5.4, 8, 0.2], [30, 7.6, 9.1, 0.6], [39, 9.2, 9.6, 0.9], [46, 9.5, 8, 0]];

function torsoPieces(j, sections, grow = 0) {
  return [-1, 0, 1].flatMap((side) =>
    chain(
      sections.map(([u, w, r, f]) => ({
        at: add(j.hips, add(mul(j.up, u), add(mul(j.front, f), Z(side * w)))),
        r: r + grow,
      }))
    )
  );
}

/** Base shape in the shadow tone plus a smaller copy pushed toward the light. */
function shaded(role, pieces, light, size = 0.74) {
  const lit = (p, r) => add(p, mul(light, r * (0.96 - size)));
  return [
    { role: `${role}Shade`, pieces },
    { role, pieces: pieces.map((c) => caps(lit(c.a, c.ra), c.ra * size, lit(c.b, c.rb), c.rb * size)) },
  ];
}

const muscleOn = (a, b, dir, list, n = dir) => ({ n, pieces: chain(alongBone(a, b, dir, list)) });

const TORSO_MUSCLES = {
  chest: (j) =>
    [1, -1].map((s) => ({
      n: norm(add(j.front, Z(s * 0.35))),
      pieces: chain([
        { at: add(j.chest, add(mul(j.up, -11), add(mul(j.front, 6.6), Z(s * 4.6)))), r: 4.4 },
        { at: add(j.chest, add(mul(j.up, -9.5), add(mul(j.front, 5.8), Z(s * 9)))), r: 5 },
        { at: add(j.chest, add(mul(j.up, -5), add(mul(j.front, 3.6), Z(s * 13.5)))), r: 3.6 },
      ]),
    })),
  lats: (j) =>
    [1, -1].map((s) => ({
      n: norm(add(mul(j.front, -1), Z(s * 0.5))),
      pieces: chain([
        { at: add(j.chest, add(mul(j.up, -8), add(mul(j.front, -4), Z(s * 12)))), r: 4.6 },
        { at: add(j.chest, add(mul(j.up, -15), add(mul(j.front, -5), Z(s * 9.5)))), r: 5.6 },
        { at: add(j.chest, add(mul(j.up, -31), add(mul(j.front, -5), Z(s * 4.2)))), r: 2.4 },
      ]),
    })),
};
const ARM_MUSCLES = {
  biceps: (a) => muscleOn(a.root, a.joint, mul(a.side, -1), [[0.3, 2.4, 2.4], [0.55, 3.7, 2.5], [0.84, 1.9, 1.8]]),
  triceps: (a) => muscleOn(a.root, a.joint, a.side, [[0.2, 2.6, 2.4], [0.45, 3.6, 2.4], [0.8, 1.8, 2]]),
};
const LEG_MUSCLES = {
  quads: (l) => muscleOn(l.root, l.joint, l.side, [[0.36, 4.6, 3.6], [0.6, 5, 3.2], [0.88, 2.8, 2.6]]),
  glutes: (l) => {
    const n = norm(add(mul(l.side, -1), Z(Math.sign(l.root[2]) * 0.9)));
    return muscleOn(l.root, l.joint, n, [[-0.03, 5.8, 4.2], [0.14, 5.4, 4.2]]);
  },
};

function headLayers(j, cam, light) {
  const at = (u, f, z = 0) => add(j.head, add(mul(j.headUp, u), add(mul(j.headFront, f), Z(z))));
  const facing = dot(j.headFront, cam.toward);
  const skull = caps(at(2.5, -0.6), 9.2, at(1, 1.2), 8.6);
  const jaw = caps(at(-2, 2), 7.4, at(-7.2, 4.2), 4.4);
  const nose = caps(at(-0.5, 9.4), 1.2, at(-2.4, 10.6), 1.5);
  const head = shaded('skin', [skull, jaw, nose], light, 0.8);
  const hair = {
    role: 'hair',
    pieces: [
      caps(at(6.2, -1.5), 8.4, at(3.4, -4.4), 8.2),
      caps(at(3.4, -4.4), 8.2, at(-2.6, -5.2), 5.6),
      caps(at(8.4, 2, -3), 4.8, at(8.4, 2, 3), 4.8),
    ],
  };
  // Hair wraps the skull; from the front the face is laid back over it.
  const layers = [...head, hair];
  if (facing > 0) layers.push({ role: 'skin', pieces: [caps(at(-0.4, 4.6), 5.6, at(-6.4, 4.8), 3.8), nose] });
  for (const s of [1, -1]) {
    const eyeN = norm(add(j.headFront, Z(s * 0.45)));
    if (dot(eyeN, cam.toward) > 0.12) {
      layers.push({
        role: 'hair',
        pieces: [
          caps(at(0.9, 8.9, s * 3.5), 0.95, at(0.2, 8.9, s * 3.5), 0.95),
          caps(at(3.4, 9, s * 2.4), 0.55, at(3.5, 8.2, s * 5), 0.5),
        ],
      });
    }
    if (dot(Z(s), cam.toward) > 0.25) {
      layers.push({ role: 'skinShade', pieces: [caps(at(0.8, -1.2, s * 8.8), 2.1, at(-1.8, -0.8, s * 8.6), 1.4)] });
    }
  }
  if (facing > 0.3) layers.push({ role: 'skinShade', pieces: [caps(at(-5.6, 8.4, -1.7), 0.6, at(-5.6, 8.4, 1.7), 0.6)] });
  return layers;
}

/** Body parts for the current joints: [{ at, layers: [{ role, pieces }] }]. */
export function bodyParts(j, muscles, cam) {
  // Light comes from above, slightly to the left of the camera.
  const light = norm(add(mul(cam.up, 0.75), mul(cam.right, -0.55)));
  const pick = (table, arg) =>
    muscles
      .filter((m) => table[m])
      .flatMap((m) => table[m](arg))
      .filter((m) => dot(m.n, cam.toward) > -0.3)
      .map((m) => ({ role: 'muscle', pieces: m.pieces }));
  const up = (u, f = 0, z = 0) => add(j.hips, add(mul(j.up, u), add(mul(j.front, f), Z(z))));

  const collar = [1, -1].map((s) => caps(up(55, -0.5, s * 2.5), 4.6, up(49.5, 0, s * 14.5), 5.6));
  const neck = caps(up(50), 5.4, add(j.head, add(mul(j.headUp, -6), mul(j.headFront, -1))), 5);
  const straps = [1, -1].map((s) => caps(up(43, 1, s * 7.6), 8.2, up(51.6, 0, s * 8.2), 4.4));
  const parts = [
    {
      at: mix3(j.hips, j.chest, 0.55),
      layers: [
        ...shaded('skin', [...torsoPieces(j, TORSO), ...collar, neck], light, 0.8),
        ...shaded('shirt', [...torsoPieces(j, TORSO.slice(0, 5), 0.5), ...straps], light, 0.82),
        ...pick(TORSO_MUSCLES, j),
        { role: 'shorts', pieces: torsoPieces(j, [[-2, 6.6, 9.4, 0], [6, 6.8, 9.5, 0]], 0.6) },
      ],
    },
    { at: j.head, layers: headLayers(j, cam, light) },
  ];

  const torsoDepth = dot(mix3(j.hips, j.chest, 0.5), cam.toward);
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? 1 : -1;
    const leg = j[`leg${side}`];
    const arm = j[`arm${side}`];
    const far = (limb) => dot(mix3(limb.root, limb.joint, 0.4), cam.toward) < torsoDepth - 4;

    const calf = perpendicular(mul(leg.side, -1), norm(sub(leg.end, leg.joint)));
    const heel = add(leg.end, add(mul(leg.toeDir, -4), [0, -2.2, 0]));
    const toe = add(heel, mul(leg.toeDir, 17.5));
    parts.push({
      at: mix3(leg.root, leg.joint, 0.7),
      layers: [
        ...shaded(
          'skin',
          [...chain(alongBone(leg.root, leg.joint, leg.side, THIGH)), ...chain(alongBone(leg.joint, leg.end, calf, SHANK))],
          light
        ),
        ...pick({ quads: LEG_MUSCLES.quads }, leg),
        {
          role: far(leg) ? 'shortsShade' : 'shorts',
          pieces: chain(alongBone(leg.root, leg.joint, leg.side, [[0, 10.6, -0.8], [0.22, 10.2, 0.4], [0.4, 9.9, 0.5]])),
        },
        ...pick({ glutes: LEG_MUSCLES.glutes }, leg),
        { role: 'sock', pieces: [caps(mix3(leg.joint, leg.end, 0.86), 3.8, leg.end, 3.9)] },
        { role: 'sole', pieces: [caps(add(heel, [0, -1.4, 0]), 4, add(toe, [0, -1.1, 0]), 3.1)] },
        {
          role: 'shoe',
          pieces: [caps(heel, 4.2, mix3(heel, toe, 0.45), 4.3), caps(mix3(heel, toe, 0.45), 4.3, toe, 3.1)],
        },
      ],
    });

    const foreAxis = norm(sub(arm.end, arm.joint));
    const outer = perpendicular(Z(s), foreAxis);
    const wrist = mix3(arm.joint, arm.end, 0.86);
    const knuckles = add(arm.end, mul(foreAxis, 1.6));
    parts.push({
      at: mix3(arm.root, arm.joint, 0.8),
      layers: [
        ...shaded(
          'skin',
          [...chain(alongBone(arm.root, arm.joint, arm.side, UPPER_ARM)), ...chain(alongBone(arm.joint, arm.end, outer, FOREARM))],
          light
        ),
        ...shaded(
          'skin',
          [
            caps(wrist, 3, knuckles, 4.1),
            caps(add(arm.end, Z(-s * 2.6)), 1.7, add(knuckles, add(Z(-s * 2.8), mul(foreAxis, 1.4))), 1.5),
          ],
          light,
          0.8
        ),
        ...pick(ARM_MUSCLES, arm),
      ],
    });
  }
  return parts;
}
