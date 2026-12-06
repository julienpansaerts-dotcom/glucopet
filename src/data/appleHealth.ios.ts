import type { GlucoseReading, GlucoseSource } from './types';

type HealthKitModule = typeof import('@kingstinct/react-native-healthkit');

const GLUCOSE = 'HKQuantityTypeIdentifierBloodGlucose' as const;

let cached: HealthKitModule | null | undefined;

/**
 * Chargement paresseux : dans Expo Go, le module natif n'existe pas et l'import
 * planterait. Ici on renvoie simplement null et l'appli reste en mode simulé.
 */
function healthKit(): HealthKitModule | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@kingstinct/react-native-healthkit') as HealthKitModule;
    cached = mod.isHealthDataAvailable() ? mod : null;
  } catch {
    cached = null;
  }
  return cached;
}

export function isAppleHealthSupported(): boolean {
  return healthKit() !== null;
}

/**
 * Demande l'accès en lecture à la glycémie. iOS n'indique jamais si la lecture a
 * été refusée : en cas de refus, les requêtes renvoient simplement zéro mesure.
 */
export async function requestAppleHealthAccess(): Promise<boolean> {
  const hk = healthKit();
  if (!hk) return false;
  try {
    return await hk.requestAuthorization({ toRead: [GLUCOSE] });
  } catch {
    return false;
  }
}

class AppleHealthGlucoseSource implements GlucoseSource {
  readonly id = 'appleHealth';
  readonly label = 'Apple Santé';
  /** L'appli Dexcom écrit dans Santé avec environ 3 h de retard. */
  readonly delayMinutes = 180;

  constructor(private readonly hk: HealthKitModule) {}

  async getReadings(fromMs: number, toMs: number): Promise<GlucoseReading[]> {
    const samples = await this.hk.queryQuantitySamples(GLUCOSE, {
      limit: 0, // 0 = toutes les mesures de la période
      ascending: true,
      unit: 'mg/dL',
      filter: { date: { startDate: new Date(fromMs), endDate: new Date(toMs) } },
    });
    // Dédoublonnage par minute (une même mesure peut être écrite deux fois).
    const byMinute = new Map<number, GlucoseReading>();
    for (const s of samples) {
      const timestamp = new Date(s.startDate).getTime();
      byMinute.set(Math.round(timestamp / 60_000), { timestamp, mgdl: Math.round(s.quantity) });
    }
    return [...byMinute.values()].sort((a, b) => a.timestamp - b.timestamp);
  }
}

export function createAppleHealthSource(): GlucoseSource | null {
  const hk = healthKit();
  return hk ? new AppleHealthGlucoseSource(hk) : null;
}
