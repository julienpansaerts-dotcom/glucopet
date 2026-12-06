/** Mélange deux couleurs #rrggbb (w = 0 → a, w = 1 → b). */
export function mix(a: string, b: string, w: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const t = Math.max(0, Math.min(1, w));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
