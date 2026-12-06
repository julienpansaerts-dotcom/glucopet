import type { GlucoseSource } from './types';

/**
 * Version par défaut (web, Android) : Apple Santé n'existe pas.
 * La vraie implémentation est dans appleHealth.ios.ts (choisie automatiquement sur iPhone).
 */
export function isAppleHealthSupported(): boolean {
  return false;
}

export async function requestAppleHealthAccess(): Promise<boolean> {
  return false;
}

export function createAppleHealthSource(): GlucoseSource | null {
  return null;
}
