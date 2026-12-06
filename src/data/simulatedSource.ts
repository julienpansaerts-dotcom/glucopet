import type { GlucoseReading, GlucoseSource } from './types';

export type Scenario = 'stable' | 'typical' | 'rollercoaster' | 'low';

export const SCENARIOS: { id: Scenario; label: string; description: string }[] = [
  { id: 'stable', label: 'Bien équilibré', description: 'Peu de variations, presque tout dans la cible.' },
  { id: 'typical', label: 'Journée type', description: 'Pics après les repas, parfois une petite baisse.' },
  { id: 'rollercoaster', label: 'Montagnes russes', description: 'Gros pics et descentes rapides.' },
  { id: 'low', label: 'Tendance basse', description: 'Glycémie plutôt basse, hypos fréquentes.' },
];

interface ScenarioParams {
  base: number;
  mealAmp: [number, number];
  undershoot: number;
  noise: number;
  dipChance: number;
  dipDepth: [number, number];
}

const PARAMS: Record<Scenario, ScenarioParams> = {
  stable: { base: 105, mealAmp: [25, 45], undershoot: 0.15, noise: 4, dipChance: 0.05, dipDepth: [15, 25] },
  typical: { base: 118, mealAmp: [45, 100], undershoot: 0.3, noise: 7, dipChance: 0.35, dipDepth: [35, 55] },
  rollercoaster: { base: 165, mealAmp: [110, 190], undershoot: 0.6, noise: 10, dipChance: 0.6, dipDepth: [50, 80] },
  low: { base: 84, mealAmp: [30, 60], undershoot: 0.45, noise: 6, dipChance: 0.9, dipDepth: [30, 45] },
};

export const INTERVAL_MS = 5 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

/** Hash entier -> [0, 1) déterministe (le passé ne change pas d'un rafraîchissement à l'autre). */
function hash01(...nums: number[]): number {
  let h = 2166136261;
  for (const n of nums) {
    h ^= Math.floor(n) | 0;
    h = Math.imul(h, 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Courbe de réponse type "gamma" : 0 au départ, 1 au pic, retour lent vers 0. */
function response(minutesSince: number, peakMinutes: number): number {
  if (minutesSince <= 0) return 0;
  const x = minutesSince / peakMinutes;
  return x * Math.exp(1 - x);
}

const SCENARIO_SEED: Record<Scenario, number> = { stable: 11, typical: 23, rollercoaster: 37, low: 41 };

/** Valeur simulée à un instant donné : fonction pure du temps et du scénario. */
export function simulatedValue(t: number, scenario: Scenario, seed = 1): number {
  const p = PARAMS[scenario];
  const s = SCENARIO_SEED[scenario] * 1000 + seed;
  const tzOffset = new Date(t).getTimezoneOffset() * MIN_MS;
  const local = t - tzOffset;
  const hourOfDay = (local % DAY_MS) / (60 * MIN_MS);

  // Phénomène de l'aube : légère hausse en fin de nuit.
  let v = p.base + 12 * Math.exp(-((hourOfDay - 6.5) ** 2) / 3);

  // Repas des 2 derniers jours (un repas peut encore agir après minuit).
  const today = Math.floor(local / DAY_MS);
  for (const day of [today - 1, today]) {
    const meals = [7.5, 12.5, 19.5];
    if (hash01(s, day, 99) < 0.5) meals.push(16); // goûter un jour sur deux
    meals.forEach((h, i) => {
      const jitter = (hash01(s, day, i, 1) - 0.5) * 1.5; // ± 45 min
      const mealLocal = day * DAY_MS + (h + jitter) * 60 * MIN_MS;
      const amp = lerp(p.mealAmp[0], p.mealAmp[1], hash01(s, day, i, 2)) * (h === 16 ? 0.5 : 1);
      const since = (local - mealLocal) / MIN_MS;
      v += amp * response(since, 50);
      v -= amp * p.undershoot * response(since - 60, 110);
    });
    // Baisse ponctuelle (activité physique, correction trop forte...).
    if (hash01(s, day, 7) < p.dipChance) {
      const dipH = 9 + hash01(s, day, 8) * 12;
      const depth = lerp(p.dipDepth[0], p.dipDepth[1], hash01(s, day, 9));
      v -= depth * response((local - (day * DAY_MS + dipH * 60 * MIN_MS)) / MIN_MS, 40);
    }
  }

  // Bruit lisse : somme de sinusoïdes de phases fixes.
  for (let k = 1; k <= 3; k++) {
    const period = (17 + k * 23) * MIN_MS;
    v += (p.noise / k) * Math.sin((2 * Math.PI * t) / period + hash01(s, k) * 6.28);
  }

  // Le capteur affiche entre 40 et 400 mg/dL.
  return Math.round(Math.min(400, Math.max(40, v)));
}

export interface SimulatedSourceOptions {
  scenario: Scenario;
  /** Reproduit le retard d'Apple Santé (180 min) ou pas (0). */
  delayMinutes: number;
  /** Fournit "maintenant" (injectable pour les tests). */
  now?: () => number;
  seed?: number;
}

export class SimulatedGlucoseSource implements GlucoseSource {
  readonly id = 'simulated';
  readonly label = 'Données simulées';
  readonly delayMinutes: number;
  private readonly scenario: Scenario;
  private readonly now: () => number;
  private readonly seed: number;

  constructor(opts: SimulatedSourceOptions) {
    this.scenario = opts.scenario;
    this.delayMinutes = opts.delayMinutes;
    this.now = opts.now ?? Date.now;
    this.seed = opts.seed ?? 1;
  }

  async getReadings(fromMs: number, toMs: number): Promise<GlucoseReading[]> {
    const available = this.now() - this.delayMinutes * MIN_MS;
    const end = Math.min(toMs, available);
    const out: GlucoseReading[] = [];
    for (let t = Math.ceil(fromMs / INTERVAL_MS) * INTERVAL_MS; t <= end; t += INTERVAL_MS) {
      // ~1 % de mesures perdues, comme une vraie perte de signal Bluetooth.
      if (hash01(t / INTERVAL_MS, 5) < 0.01) continue;
      out.push({ timestamp: t, mgdl: simulatedValue(t, this.scenario, this.seed) });
    }
    return out;
  }
}
