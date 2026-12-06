/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeWeek, lowEpisodes, maxRise } from './insights';
import { SimulatedGlucoseSource, SCENARIOS } from '../data/simulatedSource';
import { RECIPES, recipeOfTheDay } from '../content/recipes';
import { TIPS, highsAdvice, lowsAdvice } from '../content/tips';
import { tipsFor } from './coach';

const MIN = 60_000;
const NOW = new Date(2026, 11, 6, 15, 0).getTime();
const flat = (days: number, mgdl: number) =>
  Array.from({ length: days * 288 }, (_, i) => ({ timestamp: NOW - (days * 288 - i) * 5 * MIN, mgdl }));

test('plus forte hausse', () => {
  const r = [120, 100, 110, 180, 90, 130].map((mgdl, i) => ({ timestamp: i, mgdl }));
  assert.deepEqual(maxRise(r), { rise: 80, peak: 180 });
});

test('épisodes bas de 15 min minimum', () => {
  const r = [100, 65, 60, 62, 100, 65, 100].map((mgdl, i) => ({ timestamp: i * 5 * MIN, mgdl }));
  assert.deepEqual(lowEpisodes(r), [{ start: 5 * MIN, min: 60 }]);
});

test('pas de remarque sans assez de données', () => {
  assert.deepEqual(analyzeWeek(flat(0.5, 100)), []);
});

test('une semaine parfaite donne un bravo', () => {
  const ins = analyzeWeek(flat(7, 105));
  assert.deepEqual(ins.map((i) => i.kind), ['great']);
});

test('des pics répétés au déjeuner sont repérés', () => {
  const r = flat(7, 100).map((x) => {
    const d = new Date(x.timestamp);
    const h = d.getHours() + d.getMinutes() / 60;
    return h >= 12.5 && h < 13.5 ? { ...x, mgdl: 190 } : x;
  });
  const spike = analyzeWeek(r).find((i) => i.kind === 'mealSpike');
  assert.equal(spike?.meal, 'lunch');
  assert.match(spike!.facts, /\+90 mg\/dL/);
});

test('chaque scénario simulé produit des remarques cohérentes', async () => {
  for (const { id } of SCENARIOS) {
    const src = new SimulatedGlucoseSource({ scenario: id, delayMinutes: 180, now: () => NOW });
    const ins = analyzeWeek(await src.getReadings(NOW - 14 * 24 * 60 * MIN, NOW));
    assert.ok(ins.length > 0 && ins.length <= 4, `${id}: ${ins.length}`);
    for (const i of ins) {
      assert.ok(i.title && i.facts, `${id}: texte vide`);
      // Toujours au moins un conseil, quel que soit le statut.
      for (const s of ['none', 'noInsulin', 'insulin', 'unspecified'] as const) assert.ok(tipsFor(i, s, 0).length > 0);
    }
    if (id === 'low') assert.ok(ins.some((i) => i.kind === 'lows'));
    if (id === 'stable') assert.ok(ins.some((i) => i.kind === 'great'));
  }
});

test('contenu : conseils et recettes', () => {
  assert.ok(Object.keys(TIPS).length >= 8);
  for (const m of ['breakfast', 'lunch', 'dinner', 'snack'] as const) {
    assert.equal(recipeOfTheDay(m, 3).moment, m);
    assert.equal(recipeOfTheDay(m, -1).moment, m);
  }
  assert.ok(RECIPES.every((r) => r.ingredients.length && r.steps.length));
  // Jamais de consigne de dose ou de quantité de sucre à prendre.
  const all = [lowsAdvice('insulin', true), lowsAdvice('none', false), highsAdvice('insulin'), ...Object.values(TIPS).map((t) => t.text + (t.insulinNote ?? ''))].join(' ');
  assert.doesNotMatch(all, /\b\d+\s*(g|grammes?|unités?|UI)\b/i);
});
