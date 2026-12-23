// Small 3D vector + SVG path helpers for the exercise mannequin.
// World axes: x = where the figure faces, y = up, z = the figure's left. Units ≈ cm.

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => {
  const l = len(a);
  return l < 1e-9 ? [0, 0, 0] : mul(a, 1 / l);
};
export const mix = (a, b, k) => a + (b - a) * k;
export const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const rad = (deg) => (deg * Math.PI) / 180;

/** Component of `v` perpendicular to unit vector `axis`, normalized. */
export function perpendicular(v, axis) {
  const p = sub(v, mul(axis, dot(v, axis)));
  if (len(p) > 1e-6) return norm(p);
  // Pole is parallel to the limb: any stable perpendicular will do.
  return Math.abs(axis[1]) < 0.9 ? perpendicular([0, 1, 0], axis) : perpendicular([1, 0, 0], axis);
}

/**
 * Two-bone IK: elbow/knee position for a limb from `root` to `target`,
 * bending toward `pole`. An out-of-reach target is pulled in, never stretched to.
 */
export function solveLimb(root, target, upper, lower, pole) {
  const axis = norm(sub(target, root));
  const reach = Math.min(Math.max(len(sub(target, root)), Math.abs(upper - lower) + 0.01), upper + lower - 0.01);
  const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
  const out = Math.sqrt(Math.max(0, upper * upper - along * along));
  const side = perpendicular(pole, axis);
  return {
    root,
    joint: add(root, add(mul(axis, along), mul(side, out))),
    end: add(root, mul(axis, reach)),
    side,
  };
}

/** Orthographic camera. az 0 = pure side view; positive swings toward the figure's front. */
export function makeCamera(azimuth, pitch) {
  const a = rad(azimuth);
  const p = rad(pitch);
  const right = [Math.cos(a), 0, -Math.sin(a)];
  const toward = [Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)];
  const up = [-Math.sin(a) * Math.sin(p), Math.cos(p), -Math.cos(a) * Math.sin(p)];
  return { right, toward, up };
}

const f = (n) => Math.round(n * 10) / 10;

/** Outline around two circles (a limb seen as a solid). Always clockwise so pieces can share one path. */
export function capsulePath(x1, y1, r1, x2, y2, r2) {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (d <= Math.abs(r1 - r2) + 0.01) {
    const [x, y, r] = r1 >= r2 ? [x1, y1, r1] : [x2, y2, r2];
    return `M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x + r)} ${f(y)}A${f(r)} ${f(r)} 0 1 1 ${f(x - r)} ${f(y)}Z`;
  }
  const a = Math.atan2(y2 - y1, x2 - x1);
  const b = Math.acos((r1 - r2) / d);
  const at = (x, y, r, t) => `${f(x + r * Math.cos(t))} ${f(y + r * Math.sin(t))}`;
  const [big1, big2] = b < Math.PI / 2 ? [1, 0] : [0, 1];
  return (
    `M${at(x1, y1, r1, a + b)}A${f(r1)} ${f(r1)} 0 ${big1} 1 ${at(x1, y1, r1, a - b)}` +
    `L${at(x2, y2, r2, a - b)}A${f(r2)} ${f(r2)} 0 ${big2} 1 ${at(x2, y2, r2, a + b)}Z`
  );
}

/** Convex silhouette of projected points: enough for benches, plates and floor shadows. */
export function hullPath(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  const hull = [...half(pts), ...half(pts.reverse())];
  return `M${hull.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
}

/** Points on a circle around `center`, in the plane perpendicular to a coordinate axis. */
export function ring(center, r, axis = 'z', n = 24) {
  return Array.from({ length: n }, (_, i) => {
    const c = r * Math.cos((i / n) * 2 * Math.PI);
    const s = r * Math.sin((i / n) * 2 * Math.PI);
    if (axis === 'x') return add(center, [0, c, s]);
    if (axis === 'y') return add(center, [c, 0, s]);
    return add(center, [c, s, 0]);
  });
}
