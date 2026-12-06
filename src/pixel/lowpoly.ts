/**
 * Style low-poly : une goutte en facettes (surface de révolution grossière),
 * éclairée en aplats, triée du fond vers l'avant. Coordonnées dans une boîte 100 × 108.
 */
import { mix } from './color';

export interface Facet {
  fill: string;
  d: string;
}

const LIGHT = (() => {
  const l = [-0.55, -0.7, -0.45];
  const n = Math.hypot(...l);
  return l.map((v) => v / n);
})();

export function lowPolyDrop(base: string, yaw = 0.35): Facet[] {
  const rings = 8;
  const seg = 11;
  type V = [number, number, number];
  const verts: V[] = [[0, -1.08, 0]];
  const ringIdx: number[][] = [];
  for (let i = 1; i < rings; i++) {
    const t = (Math.PI * i) / rings;
    const y = -Math.cos(t);
    const r = Math.sin(t) * ((1 - Math.cos(t)) / 2) ** 0.75 * 0.95;
    const row: number[] = [];
    for (let j = 0; j < seg; j++) {
      const a = (2 * Math.PI * (j + 0.5 * (i % 2))) / seg + yaw;
      verts.push([r * Math.sin(a), y, -r * Math.cos(a)]);
      row.push(verts.length - 1);
    }
    ringIdx.push(row);
  }
  verts.push([0, 1, 0]);
  const bottom = verts.length - 1;
  const tris: [number, number, number][] = [];
  for (let j = 0; j < seg; j++) tris.push([0, ringIdx[0][(j + 1) % seg], ringIdx[0][j]]);
  for (let i = 0; i < ringIdx.length - 1; i++) {
    const A = ringIdx[i];
    const B = ringIdx[i + 1];
    const odd = (i + 1) % 2;
    for (let j = 0; j < seg; j++) {
      const a0 = A[j];
      const a1 = A[(j + 1) % seg];
      const b0 = odd ? B[j] : B[(j - 1 + seg) % seg];
      const b1 = odd ? B[(j + 1) % seg] : B[j];
      tris.push([a0, a1, b1], [a0, b1, b0]);
    }
  }
  const last = ringIdx[ringIdx.length - 1];
  for (let j = 0; j < seg; j++) tris.push([bottom, last[j], last[(j + 1) % seg]]);

  const tilt = 0.22;
  const V = verts.map(([x, y, z]): V => [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)]);
  const S = 100 / 2.4;
  const P = (v: V) => `${(50 + v[0] * S).toFixed(1)} ${(52 + v[1] * S).toFixed(1)}`;
  const faces: { depth: number; fill: string; d: string }[] = [];
  for (const [a, b, c] of tris) {
    const [A, B, C] = [V[a], V[b], V[c]];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const len = Math.hypot(...n) || 1;
    n = n.map((v) => -v / len);
    if (n[2] > 0) continue; // face cachée (la caméra regarde vers +z)
    const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const lvl = Math.round(lit * 5) / 5;
    const fill = lvl >= 0.6 ? mix(base, '#fff1e6', (lvl - 0.6) * 1.1) : mix(base, '#5b2d63', (0.6 - lvl) * 0.75);
    faces.push({ depth: (A[2] + B[2] + C[2]) / 3, fill, d: `M${P(A)}L${P(B)}L${P(C)}Z` });
  }
  faces.sort((p, q) => q.depth - p.depth);
  return faces.map(({ fill, d }) => ({ fill, d }));
}
