import { TIPS, highsAdvice, lowsAdvice, type Tip } from '../content/tips';
import { recipeOfTheDay, type Recipe } from '../content/recipes';
import type { DiabetesStatus, Insight } from './insights';

export interface ShownTip {
  id: string;
  title: string;
  text: string;
}

const show = (t: Tip, status: DiabetesStatus): ShownTip => ({
  id: t.id,
  title: t.title,
  text: t.insulinNote && (status === 'insulin' || status === 'unspecified') ? `${t.text} ${t.insulinNote}` : t.text,
});

/** Choisit 2 conseils parmi une liste, en changeant chaque jour. */
function rotate(ids: string[], dayIndex: number, count = 2): string[] {
  const start = ((dayIndex % ids.length) + ids.length) % ids.length;
  return Array.from({ length: Math.min(count, ids.length) }, (_, i) => ids[(start + i) % ids.length]);
}

/** Conseils adaptés à une remarque et à la situation (diabète ou non). */
export function tipsFor(insight: Insight, status: DiabetesStatus, dayIndex: number): ShownTip[] {
  const pick = (ids: string[]) => ids.map((id) => show(TIPS[id], status));
  switch (insight.kind) {
    case 'lows':
      return [{ id: 'lows', title: 'Bon à savoir', text: lowsAdvice(status, !!insight.night) }];
    case 'highs':
      return [{ id: 'highs', title: 'À surveiller', text: highsAdvice(status) }, ...pick(rotate(['drinks', 'pairCarbs', 'wholeGrains'], dayIndex, 1))];
    case 'mealSpike':
      return pick(
        insight.meal === 'breakfast'
          ? ['savoryBreakfast', ...rotate(['pairCarbs', 'drinks', 'wholeGrains'], dayIndex, 1)]
          : rotate(['foodOrder', 'walkAfterMeal', 'wholeGrains', 'pairCarbs'], dayIndex),
      );
    case 'variability':
      return pick(['regularMeals', 'sleep']);
    case 'dawn':
      return pick(['dawn']);
    case 'great':
      return pick(['keepGoing']);
  }
}

/** Une idée de recette liée à la remarque (aucune pour les basses : ce n'est pas un traitement). */
export function recipeFor(insight: Insight, dayIndex: number): Recipe | null {
  switch (insight.kind) {
    case 'mealSpike':
      return recipeOfTheDay(insight.meal ?? null, dayIndex);
    case 'highs':
    case 'variability':
      return recipeOfTheDay(dayIndex % 2 ? 'lunch' : 'dinner', dayIndex);
    case 'great':
      return recipeOfTheDay(null, dayIndex);
    default:
      return null;
  }
}

/** Numéro du jour local, pour faire tourner conseils et recettes. */
export function localDayIndex(t: number): number {
  const d = new Date(t);
  return Math.floor((t - d.getTimezoneOffset() * 60_000) / 86_400_000);
}
