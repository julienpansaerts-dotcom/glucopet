/**
 * Style voxel : la grille pixel de Glouki est extrudée en cubes (plus épaisse au centre),
 * puis dessinée en projection oblique (face avant + dessus + côté droit), du fond vers l'avant.
 */
import { mix } from './color';
import type { Grid } from './glouki';

export type Voxels = Map<string, string>;
const k3 = (x: number, y: number, z: number) => `${x},${y},${z}`;
const BODY = 'bsohekw';

export function voxelize(grid: Grid, maxDepth = 3): Voxels {
  const body = new Set<string>();
  grid.forEach((row, y) => [...row].forEach((c, x) => BODY.includes(c) && body.add(`${x},${y}`)));
  const dist = (x: number, y: number) => {
    for (let r = 1; r < 6; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          if (Math.abs(dx) + Math.abs(dy) <= r && !body.has(`${x + dx},${y + dy}`)) return r;
        }
      }
    }
    return 6;
  };
  const vox: Voxels = new Map();
  grid.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (BODY.includes(c)) {
        const t = Math.min(maxDepth, dist(x, y));
        for (let z = -t; z < t; z++) {
          // Seule la face avant porte le visage ; l'intérieur est du corps.
          vox.set(k3(x, y, z), z === -t ? c : c === 's' ? 's' : 'b');
        }
      } else if (c === 'z' || c === 'd') {
        vox.set(k3(x, y, -2), c);
      }
    }),
  );
  return vox;
}

/** Une petite île d'herbe avec des fleurs, pour la scène voxel. */
export function voxelIsland(): Voxels {
  const vox: Voxels = new Map();
  for (let x = -4; x < 24; x++) {
    for (let z = -6; z < 6; z++) {
      vox.set(k3(x, 0, z), 'G');
      vox.set(k3(x, 1, z), 'D');
      vox.set(k3(x, 2, z), 'D');
    }
  }
  for (const [fx, fz, c] of [
    [-1, -5, 'Y'],
    [19, -4, 'P'],
    [21, 2, 'P'],
    [1, 3, 'Y'],
  ] as const) {
    vox.set(k3(fx, -1, fz), 'T');
    vox.set(k3(fx, -2, fz), c);
  }
  return vox;
}

export interface VoxelDrawing {
  width: number;
  height: number;
  /** Décalage de l'origine (x = 0, y = 0, z = 0) dans le dessin. */
  originX: number;
  originY: number;
  paths: { fill: string; d: string }[];
}

/** Projette les voxels (1 unité = 1 cube). k = profondeur apparente. */
export function drawVoxels(vox: Voxels, palette: Record<string, string>, k = 0.4): VoxelDrawing {
  const pts = [...vox.keys()].map((s) => s.split(',').map(Number) as [number, number, number]);
  const proj = (x: number, y: number, z: number): [number, number] => [x + k * z, y - k * z];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y, z] of pts) {
    minX = Math.min(minX, proj(x, 0, z)[0]);
    maxX = Math.max(maxX, proj(x + 1, 0, z + 1)[0]);
    minY = Math.min(minY, proj(0, y, z + 1)[1]);
    maxY = Math.max(maxY, proj(0, y + 1, z)[1]);
  }
  pts.sort((a, b) => b[2] - a[2] || b[1] - a[1] || a[0] - b[0]);
  const items: [string, string][] = [];
  const poly = (corners: [number, number, number][], fill: string) => {
    const d =
      'M' +
      corners
        .map((c) => {
          const [px, py] = proj(...c);
          return `${+(px - minX).toFixed(2)} ${+(py - minY).toFixed(2)}`;
        })
        .join('L') +
      'Z';
    items.push([fill, d]);
  };
  for (const [x, y, z] of pts) {
    const c = palette[vox.get(k3(x, y, z))!] ?? '#ff00ff';
    if (!vox.has(k3(x, y - 1, z)))
      poly(
        [
          [x, y, z],
          [x + 1, y, z],
          [x + 1, y, z + 1],
          [x, y, z + 1],
        ],
        mix(c, '#ffffff', 0.28),
      );
    if (!vox.has(k3(x + 1, y, z)))
      poly(
        [
          [x + 1, y, z],
          [x + 1, y + 1, z],
          [x + 1, y + 1, z + 1],
          [x + 1, y, z + 1],
        ],
        mix(c, '#2a1030', 0.22),
      );
    if (!vox.has(k3(x, y, z - 1)))
      poly(
        [
          [x, y, z],
          [x + 1, y, z],
          [x + 1, y + 1, z],
          [x, y + 1, z],
        ],
        c,
      );
  }
  // Regroupe les polygones consécutifs de même couleur (l'ordre de dessin est conservé).
  const paths: { fill: string; d: string }[] = [];
  for (const [fill, d] of items) {
    const last = paths[paths.length - 1];
    if (last && last.fill === fill) last.d += d;
    else paths.push({ fill, d });
  }
  return { width: maxX - minX, height: maxY - minY, originX: -minX, originY: -minY, paths };
}
