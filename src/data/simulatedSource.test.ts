/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS, SimulatedGlucoseSource, simulatedValue } from './simulatedSource';
import { zoneBreakdown } from '../game/petEngine';

const HOUR = 3_600_000;
const NOW = new Date(2026, 11, 6, 14, 2).getTime();

test('les valeurs sont déterministes et dans la plage du capteur', () => {
  for (const { id } of SCENARIOS) {
    for (let t = NOW - 48 * HOUR; t < NOW; t += 5 * 60_000) {
      const v = simulatedValue(t, id);
      assert.equal(v, simulatedValue(t, id));
      assert.ok(v >= 40 && v <= 400);
    }
  }
});

test('le retard Apple Santé est respecté', async () => {
  const src = new SimulatedGlucoseSource({ scenario: 'typical', delayMinutes: 180, now: () => NOW });
  const r = await src.getReadings(NOW - 24 * HOUR, NOW);
  assert.ok(r.length > 230 && r.length <= 253);
  assert.ok(r[r.length - 1].timestamp <= NOW - 3 * HOUR);
  for (let i = 1; i < r.length; i++) assert.ok(r[i].timestamp > r[i - 1].timestamp);
});

test('les scénarios ont des profils différents', async () => {
  const tir = async (scenario: 'stable' | 'rollercoaster' | 'low') => {
    const src = new SimulatedGlucoseSource({ scenario, delayMinutes: 0, now: () => NOW });
    return zoneBreakdown(await src.getReadings(NOW - 7 * 24 * HOUR, NOW));
  };
  const stable = await tir('stable');
  const coaster = await tir('rollercoaster');
  const low = await tir('low');
  assert.ok(stable.inRange > 0.9, `stable ${stable.inRange}`);
  assert.ok(coaster.inRange < stable.inRange);
  assert.ok(coaster.high + coaster.veryHigh > 0.15);
  assert.ok(low.low + low.veryLow > 0.04);
});
