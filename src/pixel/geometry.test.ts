/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gloukiGrid } from './glouki';
import { drawVoxels, voxelIsland, voxelize } from './voxel';
import { lowPolyDrop } from './lowpoly';
import { mix } from './color';

test('mix interpole deux couleurs', () => {
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(mix('#ff0000', '#0000ff', 0), '#ff0000');
});

test('le voxel Glouki est plus épais au centre qu’au bord', () => {
  const vox = voxelize(gloukiGrid('happy'));
  const depthAt = (x: number, y: number) => [...vox.keys()].filter((k) => k.startsWith(`${x},${y},`)).length;
  assert.ok(depthAt(10, 12) > depthAt(4, 12));
  assert.ok(depthAt(4, 12) >= 2);
});

test('le dessin voxel a des dimensions positives et des tracés', () => {
  const d = drawVoxels(voxelize(gloukiGrid('calm')), { b: '#ff9a8b', s: '#f27e73', o: '#ec7468', h: '#ffd2c4', e: '#3b2140', k: '#ff5c8a', w: '#ffffff' });
  assert.ok(d.width > 14 && d.height > 16, `${d.width} × ${d.height}`);
  assert.ok(d.paths.length > 10);
  assert.ok(!d.paths.some((p) => p.fill === '#ff00ff'), 'couleur manquante dans la palette');
  const island = drawVoxels(voxelIsland(), { G: '#7ccf5a', D: '#a8754a', T: '#5a9e4b', P: '#ff9ad5', Y: '#ffe066' });
  assert.ok(island.width > 28);
});

test('la goutte low-poly a des facettes visibles et plusieurs tons', () => {
  const f = lowPolyDrop('#ff9a8b');
  assert.ok(f.length > 40);
  assert.ok(new Set(f.map((x) => x.fill)).size >= 3);
});
