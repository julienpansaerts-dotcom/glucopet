import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { createAppleHealthSource } from '../data/appleHealth';
import { SimulatedGlucoseSource, type Scenario } from '../data/simulatedSource';
import type { GlucoseReading, GlucoseSource } from '../data/types';
import {
  computePetState,
  creditXp,
  goodDayStreak,
  levelFromXp,
  newProfile,
  type PetProfile,
  type PetState,
} from '../game/petEngine';
import { analyzeWeek, type DiabetesStatus } from '../game/insights';
import { loadJson, saveJson } from './storage';
import { isStyleId, type StyleId } from '../themes';

const DAY_MS = 24 * 60 * 60 * 1000;
const REFRESH_MS = 60 * 1000;

export type SourceId = 'simulated' | 'appleHealth';

export interface Settings {
  source: SourceId;
  scenario: Scenario;
  /** Reproduire le retard de 3 h d'Apple Santé. */
  appleHealthDelay: boolean;
  /** Réponse à « Es-tu diabétique ? » ; null = pas encore demandé (écran d'accueil). */
  diabetes: DiabetesStatus | null;
  /** Style graphique de l'appli. */
  style: StyleId;
}

const DEFAULT_SETTINGS: Settings = { source: 'simulated', scenario: 'typical', appleHealthDelay: true, diabetes: null, style: 'classic' };

function makeSource(settings: Settings): GlucoseSource {
  if (settings.source === 'appleHealth') {
    const apple = createAppleHealthSource();
    if (apple) return apple;
    // Apple Santé indisponible (Expo Go, web…) : on retombe sur le simulateur.
  }
  return new SimulatedGlucoseSource({
    scenario: settings.scenario,
    delayMinutes: settings.appleHealthDelay ? 180 : 0,
  });
}

export function usePet() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [profile, setProfile] = useState<PetProfile | null>(null);
  const [readings, setReadings] = useState<GlucoseReading[]>([]);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const profileRef = useRef<PetProfile | null>(null);
  profileRef.current = profile;

  // Chargement initial.
  useEffect(() => {
    (async () => {
      const [s, p] = await Promise.all([loadJson<Settings>('settings'), loadJson<PetProfile>('profile')]);
      const merged = { ...DEFAULT_SETTINGS, ...s };
      if (!isStyleId(merged.style)) merged.style = 'classic';
      setSettings(merged);
      setProfile(p ?? newProfile(Date.now()));
    })();
  }, []);

  // La source ne dépend que de ces réglages (changer de style ne relit pas les données).
  const sourceKey = settings ? `${settings.source}|${settings.scenario}|${settings.appleHealthDelay}` : null;
  const source = useMemo(
    () => (settings ? makeSource(settings) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sourceKey],
  );

  const refresh = useCallback(async () => {
    if (!source) return;
    const t = Date.now();
    let r: GlucoseReading[];
    try {
      // 14 jours d'historique pour la série de bons jours.
      r = await source.getReadings(t - 14 * DAY_MS, t);
      setError(null);
    } catch (e) {
      setError(`Lecture impossible (${source.label}) : ${e instanceof Error ? e.message : String(e)}`);
      return;
    }
    setNow(t);
    setReadings(r);
    const p = profileRef.current;
    if (p) {
      const credited = creditXp(p, r);
      if (credited !== p) {
        setProfile(credited);
        saveJson('profile', credited);
      }
    }
  }, [source]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, REFRESH_MS);
    // Rafraîchir dès que l'appli revient au premier plan.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [refresh]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...(prev ?? DEFAULT_SETTINGS), ...patch };
      saveJson('settings', next);
      if (prev && next.source !== prev.source) {
        // Nouvelle source = nouvelle vie : l'XP gagnée sur des données simulées ne compte pas.
        const p = newProfile(Date.now(), profileRef.current?.name);
        setProfile(p);
        saveJson('profile', p);
      }
      return next;
    });
  }, []);

  const rename = useCallback((name: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = { ...prev, name };
      saveJson('profile', next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    const p = newProfile(Date.now(), profileRef.current?.name);
    const credited = creditXp(p, readings);
    setProfile(credited);
    saveJson('profile', credited);
  }, [readings]);

  const state: PetState | null = useMemo(
    () => (profile && source ? computePetState(readings, now, source.delayMinutes, profile.name) : null),
    [readings, now, source, profile],
  );
  const level = profile ? levelFromXp(profile.xp) : null;
  const streak = useMemo(() => goodDayStreak(readings, now), [readings, now]);
  const insights = useMemo(() => analyzeWeek(readings), [readings]);
  const last24h = useMemo(() => readings.filter((r) => r.timestamp >= now - DAY_MS), [readings, now]);

  return { settings, profile, state, level, streak, last24h, insights, now, source, error, updateSettings, rename, reset };
}
