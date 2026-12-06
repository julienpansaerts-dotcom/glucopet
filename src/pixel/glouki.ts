/**
 * Glouki en pixel art : grilles 20 × 20, une lettre par pixel.
 * o contour · b corps · s ombre · h reflet · e yeux/bouche · k joues · w blanc · z « Zzz » · d goutte · . vide
 * Les mêmes grilles servent aux styles LCD, pixel cosy et voxel (extrudées en 3D).
 */
import type { Expression } from '../game/petEngine';

export const GRID = 20;
export type Grid = string[];

type Cells = Map<string, string>;
const key = (x: number, y: number) => `${x},${y}`;

function bodyMask(): Set<string> {
  const m = new Set<string>();
  const cx = 10;
  const cy = 12.6;
  const r = 6.9;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let inside = (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
      if (py >= 1.2 && py <= cy) {
        const t = (py - 1.2) / (cy - 1.2);
        if (Math.abs(px - cx) <= r * t ** 1.15) inside = true;
      }
      if (inside) m.add(key(x, y));
    }
  }
  return m;
}

function baseBody(): Cells {
  const m = bodyMask();
  const out: Cells = new Map();
  for (const k of m) {
    const [x, y] = k.split(',').map(Number);
    const edge = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dy]) => !m.has(key(x + dx, y + dy)));
    out.set(k, edge ? 'o' : 'b');
  }
  for (const [k, v] of out) {
    if (v !== 'b') continue;
    const [x, y] = k.split(',').map(Number);
    const d = Math.hypot(x + 0.5 - 10, y + 0.5 - 12.6);
    const ang = Math.atan2(y + 0.5 - 12.6, x + 0.5 - 10);
    if (d > 4.6 && ang > 0.6 && ang < 2.9) out.set(k, 's');
  }
  for (const [x, y] of [
    [7, 6],
    [7, 7],
    [6, 8],
  ]) {
    if (out.get(key(x, y)) === 'b') out.set(key(x, y), 'h');
  }
  return out;
}

function egg(): Cells {
  const out: Cells = new Map();
  const cx = 10;
  const cy = 11.5;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const inside = ((x + 0.5 - cx) / 6.2) ** 2 + ((y + 0.5 - cy) / 7.6) ** 2 <= 1;
      if (inside) out.set(key(x, y), 'h');
    }
  }
  for (const [k] of out) {
    const [x, y] = k.split(',').map(Number);
    const edge = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dy]) => !out.has(key(x + dx, y + dy)));
    if (edge) out.set(k, 'o');
  }
  // Fêlure en zigzag et taches.
  for (const [x, y] of [
    [5, 11],
    [6, 10],
    [7, 11],
    [8, 10],
    [9, 11],
    [10, 10],
    [11, 11],
    [12, 10],
    [13, 11],
    [14, 10],
  ]) {
    if (out.has(key(x, y))) out.set(key(x, y), 'o');
  }
  for (const [x, y] of [
    [7, 14],
    [8, 14],
    [7, 15],
    [12, 6],
    [13, 7],
  ]) {
    out.set(key(x, y), 'b');
  }
  return out;
}

function face(expression: Expression): Cells {
  if (expression === 'egg') return egg();
  const s = baseBody();
  const put = (pts: number[][], c = 'e') => pts.forEach(([x, y]) => s.set(key(x, y), c));
  const L = 6;
  const R = 12;
  const ey = 11;
  switch (expression) {
    case 'happy':
      put([
        [L - 1, ey + 1],
        [L, ey],
        [L + 1, ey],
        [L + 2, ey + 1],
      ]);
      put([
        [R - 1, ey + 1],
        [R, ey],
        [R + 1, ey],
        [R + 2, ey + 1],
      ]);
      put([
        [8, 14],
        [9, 15],
        [10, 15],
        [11, 14],
      ]);
      put(
        [
          [5, 13],
          [14, 13],
        ],
        'k',
      );
      break;
    case 'calm':
      put([
        [L, ey],
        [L + 1, ey],
        [L, ey + 1],
        [L + 1, ey + 1],
      ]);
      put([
        [R, ey],
        [R + 1, ey],
        [R, ey + 1],
        [R + 1, ey + 1],
      ]);
      put(
        [
          [L + 1, ey],
          [R + 1, ey],
        ],
        'w',
      );
      put([
        [9, 14],
        [10, 14],
      ]);
      put(
        [
          [5, 13],
          [14, 13],
        ],
        'k',
      );
      break;
    case 'dizzy':
      for (const X of [6, 11]) {
        put([
          [X, ey - 1],
          [X + 2, ey - 1],
          [X + 1, ey],
          [X, ey + 1],
          [X + 2, ey + 1],
        ]);
      }
      put([
        [8, 15],
        [9, 14],
        [10, 15],
        [11, 14],
      ]);
      break;
    case 'sleepy':
      put([
        [L - 1, ey + 1],
        [L, ey + 1],
        [L + 1, ey + 1],
        [L + 2, ey + 1],
      ]);
      put([
        [R - 1, ey + 1],
        [R, ey + 1],
        [R + 1, ey + 1],
        [R + 2, ey + 1],
      ]);
      put([
        [9, 14],
        [10, 14],
      ]);
      put(
        [
          [15, 2],
          [16, 2],
          [17, 2],
          [16, 3],
          [15, 4],
          [16, 4],
          [17, 4],
          [18, 0],
          [19, 0],
          [19, 1],
          [18, 1],
        ],
        'z',
      );
      break;
    case 'sluggish':
      // « Assoiffé » : paupières lourdes, bouche ouverte, goutte de sueur.
      put([
        [L - 1, ey],
        [L, ey],
        [L + 1, ey],
        [L + 2, ey],
        [L, ey + 1],
        [L + 1, ey + 1],
      ]);
      put([
        [R - 1, ey],
        [R, ey],
        [R + 1, ey],
        [R + 2, ey],
        [R, ey + 1],
        [R + 1, ey + 1],
      ]);
      put([
        [9, 14],
        [10, 14],
        [9, 15],
        [10, 15],
      ]);
      put(
        [
          [16, 7],
          [16, 8],
          [15, 8],
          [17, 8],
          [16, 9],
        ],
        'd',
      );
      break;
  }
  return s;
}

const cache = new Map<Expression, Grid>();

/** La grille de Glouki pour une expression (mise en cache). */
export function gloukiGrid(expression: Expression): Grid {
  let g = cache.get(expression);
  if (!g) {
    const cells = face(expression);
    g = Array.from({ length: GRID }, (_, y) => Array.from({ length: GRID }, (_, x) => cells.get(key(x, y)) ?? '.').join(''));
    cache.set(expression, g);
  }
  return g;
}

/**
 * Convertit une grille en un tracé SVG par couleur (suites de pixels horizontales),
 * pour dessiner un sprite avec quelques <Path> seulement.
 */
export function gridToPaths(grid: Grid, palette: Record<string, string>): { fill: string; d: string }[] {
  const byColor = new Map<string, string>();
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      const fill = palette[c];
      if (!fill) {
        x++;
        continue;
      }
      let end = x;
      while (end + 1 < row.length && row[end + 1] === c) end++;
      const w = end - x + 1;
      byColor.set(fill, (byColor.get(fill) ?? '') + `M${x} ${y}h${w}v1h-${w}z`);
      x = end + 1;
    }
  });
  return [...byColor].map(([fill, d]) => ({ fill, d }));
}
