/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRID, gloukiGrid, gridToPaths } from './glouki';
import type { Expression } from '../game/petEngine';

const ALL: Expression[] = ['happy', 'calm', 'dizzy', 'sluggish', 'sleepy', 'egg'];

test('chaque expression donne une grille 20 × 20', () => {
  for (const e of ALL) {
    const g = gloukiGrid(e);
    assert.equal(g.length, GRID);
    for (const row of g) assert.equal(row.length, GRID);
  }
});

test('les expressions sont toutes différentes', () => {
  const seen = new Set(ALL.map((e) => gloukiGrid(e).join('\n')));
  assert.equal(seen.size, ALL.length);
});

test('la goutte a un contour et des yeux', () => {
  const g = gloukiGrid('happy').join('');
  assert.ok(g.includes('o'));
  assert.ok(g.includes('e'));
  // Pointe en haut, centrée.
  assert.equal(gloukiGrid('happy')[2], '.........oo.........');
});

test('gridToPaths regroupe les pixels par couleur', () => {
  const paths = gridToPaths(['ab', 'aa'], { a: '#000', b: '#fff' });
  assert.deepEqual(paths, [
    { fill: '#000', d: 'M0 0h1v1h-1zM0 1h2v1h-2z' },
    { fill: '#fff', d: 'M1 0h1v1h-1z' },
  ]);
});
