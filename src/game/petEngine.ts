import type { GlucoseReading } from '../data/types';

// Seuils standards (consensus international sur le temps dans la cible).
export const VERY_LOW = 54;
export const TARGET_LOW = 70;
export const TARGET_HIGH = 180;
export const VERY_HIGH = 250;

const MIN_MS = 60 * 1000;
const HOUR_MS = 60 * MIN_MS;
const DAY_MS = 24 * HOUR_MS;

export type Zone = 'veryLow' | 'low' | 'inRange' | 'high' | 'veryHigh';
export type Trend = 'risingFast' | 'rising' | 'flat' | 'falling' | 'fallingFast' | 'unknown';
export type Expression = 'happy' | 'calm' | 'dizzy' | 'sluggish' | 'sleepy' | 'egg';

export function zoneOf(mgdl: number): Zone {
  if (mgdl < VERY_LOW) return 'veryLow';
  if (mgdl < TARGET_LOW) return 'low';
  if (mgdl <= TARGET_HIGH) return 'inRange';
  if (mgdl <= VERY_HIGH) return 'high';
  return 'veryHigh';
}

/** Tendance d'après la pente sur les ~15 dernières minutes (mg/dL par minute). */
export function computeTrend(readings: GlucoseReading[]): Trend {
  const last = readings[readings.length - 1];
  if (!last) return 'unknown';
  const window = readings.filter((r) => last.timestamp - r.timestamp <= 20 * MIN_MS);
  const first = window[0];
  if (!first || first === last || last.timestamp - first.timestamp < 10 * MIN_MS) return 'unknown';
  const slope = (last.mgdl - first.mgdl) / ((last.timestamp - first.timestamp) / MIN_MS);
  if (slope >= 2) return 'risingFast';
  if (slope >= 1) return 'rising';
  if (slope <= -2) return 'fallingFast';
  if (slope <= -1) return 'falling';
  return 'flat';
}

export interface ZoneBreakdown {
  veryLow: number;
  low: number;
  inRange: number;
  high: number;
  veryHigh: number;
  /** Nombre de mesures utilisées. */
  count: number;
}

/** Part de chaque zone (0..1) parmi les mesures fournies. */
export function zoneBreakdown(readings: GlucoseReading[]): ZoneBreakdown {
  const b: ZoneBreakdown = { veryLow: 0, low: 0, inRange: 0, high: 0, veryHigh: 0, count: readings.length };
  if (!readings.length) return b;
  for (const r of readings) b[zoneOf(r.mgdl)]++;
  for (const z of ['veryLow', 'low', 'inRange', 'high', 'veryHigh'] as const) b[z] /= readings.length;
  return b;
}

/** Coefficient de variation (%) : mesure de la stabilité. < 36 % est considéré stable. */
export function coefficientOfVariation(readings: GlucoseReading[]): number | null {
  if (readings.length < 12) return null;
  const mean = readings.reduce((s, r) => s + r.mgdl, 0) / readings.length;
  const variance = readings.reduce((s, r) => s + (r.mgdl - mean) ** 2, 0) / readings.length;
  return (Math.sqrt(variance) / mean) * 100;
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

export interface PetProfile {
  name: string;
  bornAt: number;
  xp: number;
  /** Horodatage de la dernière mesure déjà comptée dans l'XP. */
  lastCreditedAt: number;
}

export function newProfile(now: number, name = 'Glouki'): PetProfile {
  // On compte les dernières 24 h pour que la créature ne démarre pas à zéro.
  return { name, bornAt: now, xp: 0, lastCreditedAt: now - DAY_MS };
}

/** +1 XP par mesure dans la cible (12 par heure max), +2 si la zone est en plus très stable. */
export function creditXp(profile: PetProfile, readings: GlucoseReading[]): PetProfile {
  const fresh = readings.filter((r) => r.timestamp > profile.lastCreditedAt);
  if (!fresh.length) return profile;
  let gained = 0;
  for (const r of fresh) {
    if (zoneOf(r.mgdl) === 'inRange') gained += r.mgdl >= 80 && r.mgdl <= 140 ? 2 : 1;
  }
  return { ...profile, xp: profile.xp + gained, lastCreditedAt: fresh[fresh.length - 1].timestamp };
}

/** Niveau : il faut de plus en plus d'XP pour monter. Niveau 1 à 0 XP. */
export function levelFromXp(xp: number): { level: number; current: number; next: number } {
  let level = 1;
  let floor = 0;
  let step = 150;
  while (xp >= floor + step) {
    floor += step;
    level++;
    step = Math.round(step * 1.25);
  }
  return { level, current: xp - floor, next: step };
}

/** Début du jour local contenant `t`. */
function startOfLocalDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Nombre de jours complets consécutifs (en partant d'hier) avec au moins 70 %
 * du temps dans la cible et assez de données (≥ 70 % des 288 mesures).
 */
export function goodDayStreak(readings: GlucoseReading[], now: number, maxDays = 30): number {
  let streak = 0;
  let dayEnd = startOfLocalDay(now);
  for (let i = 0; i < maxDays; i++) {
    const dayStart = startOfLocalDay(dayEnd - 1);
    const day = readings.filter((r) => r.timestamp >= dayStart && r.timestamp < dayEnd);
    if (day.length < 288 * 0.7 || zoneBreakdown(day).inRange < 0.7) break;
    streak++;
    dayEnd = dayStart;
  }
  return streak;
}

export interface PetState {
  expression: Expression;
  /** Humeur : temps dans la cible sur les 6 dernières heures de données. */
  mood: number;
  /** Énergie : stabilité (coefficient de variation) sur 24 h. */
  energy: number;
  /** Santé : temps dans la cible sur 24 h, les hypos pèsent double. */
  health: number;
  latest: GlucoseReading | null;
  trend: Trend;
  zone: Zone | null;
  /** Âge de la dernière mesure, en minutes. */
  dataAgeMinutes: number | null;
  tir24h: ZoneBreakdown;
  message: string;
}

/**
 * Calcule l'état de la créature à partir des mesures des dernières 24 h (au moins).
 * `expectedDelayMinutes` : retard normal de la source (Apple Santé ≈ 180 min),
 * pour ne pas considérer la créature "endormie" à cause de ce retard.
 */
export function computePetState(
  readings: GlucoseReading[],
  now: number,
  expectedDelayMinutes: number,
  name: string,
): PetState {
  const latest = readings[readings.length - 1] ?? null;
  const dataAgeMinutes = latest ? Math.round((now - latest.timestamp) / MIN_MS) : null;
  const ref = latest?.timestamp ?? now;
  const last6h = readings.filter((r) => ref - r.timestamp < 6 * HOUR_MS);
  const last24h = readings.filter((r) => ref - r.timestamp < DAY_MS);
  const tir6 = zoneBreakdown(last6h);
  const tir24h = zoneBreakdown(last24h);

  const mood = last6h.length ? clamp(Math.round(tir6.inRange * 100)) : 50;
  const cv = coefficientOfVariation(last24h);
  // CV ≤ 20 % : pleine énergie ; ≥ 45 % : à plat.
  const energy = cv === null ? 50 : clamp(Math.round(100 - ((cv - 20) / 25) * 100));
  const health = last24h.length
    ? clamp(Math.round(100 * (tir24h.inRange - (tir24h.low + tir24h.veryLow) * 1.0 - tir24h.veryLow) + 10))
    : 50;

  const trend = computeTrend(readings);
  const zone = latest ? zoneOf(latest.mgdl) : null;
  const stale = dataAgeMinutes === null || dataAgeMinutes > expectedDelayMinutes + 30;

  let expression: Expression;
  let message: string;
  if (!latest) {
    expression = 'egg';
    message = `${name} attend ses premières données pour éclore…`;
  } else if (stale) {
    expression = 'sleepy';
    message = `${name} s'est endormi·e : pas de nouvelles données depuis un moment.`;
  } else if (zone === 'veryLow' || zone === 'low') {
    expression = 'dizzy';
    message = `${name} a la tête qui tourne… Un petit en-cas lui ferait du bien.`;
  } else if (zone === 'veryHigh' || zone === 'high') {
    expression = 'sluggish';
    message = `${name} se sent tout·e lourd·e et a très soif.`;
  } else if (mood >= 70) {
    expression = 'happy';
    message = trend === 'flat' ? `${name} est en pleine forme et tout calme !` : `${name} est en pleine forme !`;
  } else {
    expression = 'calm';
    message = `${name} se remet doucement de ses émotions.`;
  }

  return { expression, mood, energy, health, latest, trend, zone, dataAgeMinutes, tir24h, message };
}
