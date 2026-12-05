import { clamp01 } from '../../../utils/math.js';

export { clamp01 };
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 4);
export const lerp = (a, b, t) => a + (b - a) * t;
export const phase = (t, [a, b]) => clamp01((t - a) / (b - a));
export const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
// Distance from a point to a rectangle's edge (0 inside it).
export const rectDistance = (p, r) => Math.hypot(
  Math.max(r.x - p.x, 0, p.x - (r.x + r.w)),
  Math.max(r.y - p.y, 0, p.y - (r.y + r.h))
);
