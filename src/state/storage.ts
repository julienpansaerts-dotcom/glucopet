import AsyncStorage from '@react-native-async-storage/async-storage';

/** Lecture/écriture JSON tolérante : si le stockage est indisponible, l'appli continue sans. */
export async function loadJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigateur privé...) : on ignore.
  }
}
