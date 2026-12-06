import type { GlucoseReading } from '../data/types';
import { TARGET_HIGH, TARGET_LOW, coefficientOfVariation, zoneBreakdown } from './petEngine';

export type DiabetesStatus = 'none' | 'noInsulin' | 'insulin' | 'unspecified';

export type MealWindow = 'breakfast' | 'lunch' | 'dinner';
export type InsightKind = 'lows' | 'highs' | 'mealSpike' | 'variability' | 'dawn' | 'great';

export interface Insight {
  id: string;
  kind: InsightKind;
  tone: 'attention' | 'info' | 'bravo';
  /** Phrase dite par la créature. */
  title: string;
  /** Les faits observés, chiffrés. */
  facts: string;
  meal?: MealWindow;
  /** Pour les basses : au moins un épisode la nuit. */
  night?: boolean;
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const MEAL_LABEL: Record<MealWindow, string> = {
  breakfast: 'le petit-déjeuner',
  lunch: 'le déjeuner',
  dinner: 'le dîner',
};

/** Créneaux horaires des repas (heures locales). */
const MEALS: Record<MealWindow, [number, number]> = {
  breakfast: [6, 10],
  lunch: [11.5, 14.5],
  dinner: [18.5, 21.5],
};

function atLocalHour(dayStart: number, hour: number): number {
  const d = new Date(dayStart);
  d.setHours(Math.floor(hour), Math.round((hour % 1) * 60), 0, 0);
  return d.getTime();
}

function startOfLocalDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const between = (r: GlucoseReading[], from: number, to: number) => r.filter((x) => x.timestamp >= from && x.timestamp < to);

/** Plus forte hausse (mg/dL) dans la série : max de r[j] - r[i] avec i < j. */
export function maxRise(readings: GlucoseReading[]): { rise: number; peak: number } {
  let low = Infinity;
  let best = { rise: 0, peak: 0 };
  for (const r of readings) {
    low = Math.min(low, r.mgdl);
    if (r.mgdl - low > best.rise) best = { rise: r.mgdl - low, peak: r.mgdl };
  }
  return best;
}

/** Épisodes bas : au moins 15 min (3 mesures) consécutives sous 70 mg/dL. */
export function lowEpisodes(readings: GlucoseReading[]): { start: number; min: number }[] {
  const out: { start: number; min: number }[] = [];
  let run: GlucoseReading[] = [];
  const flush = () => {
    if (run.length >= 3) out.push({ start: run[0].timestamp, min: Math.min(...run.map((r) => r.mgdl)) });
    run = [];
  };
  for (const r of readings) {
    const prev = run[run.length - 1];
    if (r.mgdl < TARGET_LOW) {
      if (prev && r.timestamp - prev.timestamp > 15 * MIN) flush();
      run.push(r);
    } else flush();
  }
  flush();
  return out;
}

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
// Formatage manuel : ne dépend pas du support Intl du moteur JavaScript du téléphone.
const fmtDay = (t: number) => {
  const d = new Date(t);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
const fmtTime = (t: number) => {
  const d = new Date(t);
  return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Analyse rétrospective des 7 derniers jours de données disponibles.
 * Renvoie au plus `max` remarques, les plus importantes d'abord.
 */
export function analyzeWeek(readings: GlucoseReading[], max = 4): Insight[] {
  const last = readings[readings.length - 1];
  if (!last) return [];
  const end = last.timestamp;
  const week = readings.filter((r) => r.timestamp > end - 7 * DAY);
  if (week.length < 288 * 0.7) return []; // moins d'une journée de données
  const insights: Insight[] = [];

  // 1. Valeurs basses
  const lows = lowEpisodes(week);
  if (lows.length) {
    const latest = lows[lows.length - 1];
    const night = lows.some((l) => new Date(l.start).getHours() < 6);
    const n = lows.length;
    insights.push({
      id: 'lows',
      kind: 'lows',
      tone: 'attention',
      night,
      title: n > 1 ? 'Glouki a eu quelques coups de mou cette semaine.' : 'Glouki a eu un coup de mou.',
      facts: `${n} passage${n > 1 ? 's' : ''} sous ${TARGET_LOW} mg/dL en 7 jours. Le dernier : ${fmtDay(latest.start)} vers ${fmtTime(latest.start)}, jusqu'à ${latest.min} mg/dL.${night ? (n > 1 ? ' Certains ont eu lieu la nuit.' : " C'était la nuit.") : ''}`,
    });
  }

  // 2. Valeurs hautes fréquentes
  const zones = zoneBreakdown(week);
  const above = zones.high + zones.veryHigh;
  if (above >= 0.05) {
    insights.push({
      id: 'highs',
      kind: 'highs',
      tone: 'attention',
      title: 'Glouki a souvent eu trop chaud cette semaine.',
      facts: `${Math.round(above * 100)} % du temps au-dessus de ${TARGET_HIGH} mg/dL sur 7 jours.`,
    });
  }

  // 3. Pics après les repas
  const spikes: { meal: MealWindow; days: number; total: number; avgRise: number; maxPeak: number }[] = [];
  for (const meal of Object.keys(MEALS) as MealWindow[]) {
    const [h0, h1] = MEALS[meal];
    let days = 0;
    let total = 0;
    let riseSum = 0;
    let maxPeak = 0;
    for (let day = startOfLocalDay(end); day > end - 8 * DAY; day -= DAY) {
      const from = atLocalHour(day, h0) - 30 * MIN;
      const to = atLocalHour(day, h1) + 2 * HOUR;
      if (to > end || from < end - 7 * DAY) continue;
      const span = between(week, from, to);
      if (span.length < ((to - from) / (5 * MIN)) * 0.7) continue; // trop de trous
      total++;
      const { rise, peak } = maxRise(span);
      if (rise >= 50 && peak >= 150) {
        days++;
        riseSum += rise;
        maxPeak = Math.max(maxPeak, peak);
      }
    }
    if (total >= 2 && days >= 2 && days / total >= 0.5) {
      spikes.push({ meal, days, total, avgRise: Math.round(riseSum / days), maxPeak });
    }
  }
  spikes.sort((a, b) => b.avgRise - a.avgRise);
  for (const s of spikes) {
    insights.push({
      id: `mealSpike-${s.meal}`,
      kind: 'mealSpike',
      tone: 'info',
      meal: s.meal,
      title: `Glouki fait des bonds après ${MEAL_LABEL[s.meal]}.`,
      facts: `${s.days} jour${s.days > 1 ? 's' : ''} sur ${s.total}, +${s.avgRise} mg/dL en moyenne (jusqu'à ${s.maxPeak}) dans les 2 h.`,
    });
  }

  // 4. Variabilité
  const cv = coefficientOfVariation(week);
  if (cv !== null && cv > 36) {
    insights.push({
      id: 'variability',
      kind: 'variability',
      tone: 'info',
      title: 'Glouki a le tournis à force de monter et descendre.',
      facts: `Variabilité de ${Math.round(cv)} % sur 7 jours (on parle de glycémie stable sous 36 %).`,
    });
  }

  // 5. Phénomène de l'aube
  const dawnRises: number[] = [];
  for (let day = startOfLocalDay(end); day > end - 8 * DAY; day -= DAY) {
    const night = between(week, atLocalHour(day, 3), atLocalHour(day, 4));
    const morning = between(week, atLocalHour(day, 6), atLocalHour(day, 7));
    if (night.length >= 8 && morning.length >= 8) {
      const avg = (r: GlucoseReading[]) => r.reduce((s, x) => s + x.mgdl, 0) / r.length;
      dawnRises.push(avg(morning) - avg(night));
    }
  }
  if (dawnRises.length >= 2) {
    const avgDawn = dawnRises.reduce((a, b) => a + b, 0) / dawnRises.length;
    if (avgDawn >= 15) {
      insights.push({
        id: 'dawn',
        kind: 'dawn',
        tone: 'info',
        title: 'Glouki se réveille avant toi.',
        facts: `+${Math.round(avgDawn)} mg/dL en moyenne entre 3 h et 7 h du matin.`,
      });
    }
  }

  // 6. Bravo
  if (!lows.length && zones.inRange >= 0.9 && cv !== null && cv < 25) {
    insights.push({
      id: 'great',
      kind: 'great',
      tone: 'bravo',
      title: 'Glouki est au top cette semaine !',
      facts: `${Math.round(zones.inRange * 100)} % du temps dans la cible et une glycémie très stable (${Math.round(cv)} %).`,
    });
  }

  return insights.slice(0, max);
}
