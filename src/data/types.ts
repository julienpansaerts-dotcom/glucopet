/** Une mesure de glycémie, quelle que soit sa source (simulateur, Apple Santé...). */
export interface GlucoseReading {
  /** Horodatage en millisecondes (epoch). */
  timestamp: number;
  /** Valeur en mg/dL. */
  mgdl: number;
}

/**
 * Une source de données de glycémie. Le reste de l'appli ne dépend que de
 * cette interface : on peut brancher le simulateur aujourd'hui, Apple Santé demain.
 */
export interface GlucoseSource {
  readonly id: string;
  readonly label: string;
  /**
   * Retard typique des données (en minutes). L'appli Dexcom écrit dans
   * Apple Santé avec environ 3 h de décalage.
   */
  readonly delayMinutes: number;
  /** Renvoie les mesures entre `fromMs` et `toMs`, triées par date croissante. */
  getReadings(fromMs: number, toMs: number): Promise<GlucoseReading[]>;
}
