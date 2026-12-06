/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computePetState,
  computeTrend,
  creditXp,
  goodDayStreak,
  levelFromXp,
  newProfile,
  zoneBreakdown,
  zoneOf,
} from './petEngine';
import type { GlucoseReading } from '../data/types';

const MIN = 60_000;
const series = (end: number, values: number[]): GlucoseReading[] =>
  values.map((mgdl, i) => ({ timestamp: end - (values.length - 1 - i) * 5 * MIN, mgdl }));

test('zones', () => {
  assert.equal(zoneOf(50), 'veryLow');
  assert.equal(zoneOf(65), 'low');
  assert.equal(zoneOf(70), 'inRange');
  assert.equal(zoneOf(180), 'inRange');
  assert.equal(zoneOf(200), 'high');
  assert.equal(zoneOf(300), 'veryHigh');
});

test('tendance', () => {
  const now = Date.now();
  assert.equal(computeTrend(series(now, [100, 100, 101, 100])), 'flat');
  assert.equal(computeTrend(series(now, [100, 107, 114, 121])), 'rising');
  assert.equal(computeTrend(series(now, [160, 145, 130, 115])), 'fallingFast');
  assert.equal(computeTrend(series(now, [100])), 'unknown');
  assert.equal(computeTrend([]), 'unknown');
});

test('répartition par zone', () => {
  const b = zoneBreakdown(series(Date.now(), [60, 100, 120, 200]));
  assert.equal(b.low, 0.25);
  assert.equal(b.inRange, 0.5);
  assert.equal(b.high, 0.25);
  assert.equal(b.count, 4);
});

test("l'XP ne compte chaque mesure qu'une fois", () => {
  const now = Date.now();
  const p0 = newProfile(now);
  const r = series(now, [100, 150, 200, 60]);
  const p1 = creditXp(p0, r);
  assert.equal(p1.xp, 2 + 1);
  assert.equal(creditXp(p1, r), p1);
});

test('niveaux', () => {
  assert.deepEqual(levelFromXp(0), { level: 1, current: 0, next: 150 });
  assert.equal(levelFromXp(150).level, 2);
  assert.equal(levelFromXp(149).level, 1);
});

test('série de bons jours', () => {
  const now = new Date(2026, 11, 6, 15, 0).getTime();
  const mk = (from: Date, n: number, mgdl: number) =>
    Array.from({ length: n }, (_, i) => ({ timestamp: from.getTime() + i * 5 * MIN, mgdl }));
  const readings = [
    ...mk(new Date(2026, 11, 3), 288, 250), // mauvais jour
    ...mk(new Date(2026, 11, 4), 288, 110),
    ...mk(new Date(2026, 11, 5), 288, 110),
    ...mk(new Date(2026, 11, 6), 150, 110), // aujourd'hui, non compté
  ];
  assert.equal(goodDayStreak(readings, now), 2);
});

test('expression de la créature', () => {
  const now = Date.now();
  const delay = 180;
  const at = now - delay * MIN;
  assert.equal(computePetState([], now, delay, 'X').expression, 'egg');
  assert.equal(computePetState(series(at, Array(72).fill(110)), now, delay, 'X').expression, 'happy');
  assert.equal(computePetState(series(at, [...Array(70).fill(110), 62, 58]), now, delay, 'X').expression, 'dizzy');
  assert.equal(computePetState(series(at, [...Array(70).fill(110), 210, 220]), now, delay, 'X').expression, 'sluggish');
  assert.equal(computePetState(series(now - 6 * 60 * MIN, Array(72).fill(110)), now, delay, 'X').expression, 'sleepy');
  const flat = computePetState(series(at, Array(288).fill(110)), now, delay, 'X');
  assert.equal(flat.mood, 100);
  assert.equal(flat.energy, 100);
});
