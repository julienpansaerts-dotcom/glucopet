import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { loadJson, saveJson } from './storage';

const DAY_MS = 24 * 60 * 60 * 1000;
const REFRESH_MS = 60 * 1000;

export interface Settings {
  scenario: Scenario;
  /** Reproduire le retard de 3 h d'Apple Santé. */
  appleHealthDelay: boolean;
}

const DEFAULT_SETTINGS: Settings = { scenario: 'typical', appleHealthDelay: true };

function makeSource(settings: Settings): GlucoseSource {
  // Plus tard : renvoyer une AppleHealthGlucoseSource ici selon les réglages.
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
  const profileRef = useRef<PetProfile | null>(null);
  profileRef.current = profile;

  // Chargement initial.
  useEffect(() => {
    (async () => {
      const [s, p] = await Promise.all([loadJson<Settings>('settings'), loadJson<PetProfile>('profile')]);
      setSettings({ ...DEFAULT_SETTINGS, ...s });
      setProfile(p ?? newProfile(Date.now()));
    })();
  }, []);

  const source = useMemo(() => (settings ? makeSource(settings) : null), [settings]);

  const refresh = useCallback(async () => {
    if (!source) return;
    const t = Date.now();
    // 14 jours d'historique pour la série de bons jours.
    const r = await source.getReadings(t - 14 * DAY_MS, t);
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
    return () => clearInterval(id);
  }, [refresh]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...(prev ?? DEFAULT_SETTINGS), ...patch };
      saveJson('settings', next);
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
  const last24h = useMemo(() => readings.filter((r) => r.timestamp >= now - DAY_MS), [readings, now]);

  return { settings, profile, state, level, streak, last24h, now, source, updateSettings, rename, reset };
}
