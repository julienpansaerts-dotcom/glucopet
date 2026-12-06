import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RECIPE_NOTE, type Recipe } from '../content/recipes';
import { localDayIndex, recipeFor, tipsFor } from '../game/coach';
import type { DiabetesStatus, Insight } from '../game/insights';
import { card, font, label, useTheme, type Theme } from '../themes';

const tones = (t: Theme): Record<Insight['tone'], { label: string; icon: string; color: string }> => ({
  attention: { label: 'À noter', icon: '!', color: t.c.serious },
  info: { label: 'Remarque', icon: 'i', color: t.c.series },
  bravo: { label: 'Bravo', icon: '✓', color: t.c.good },
});

function useStyles() {
  const t = useTheme();
  return useMemo(() => makeStyles(t), [t]);
}

const MOMENT: Record<Recipe['moment'], string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  snack: 'En-cas',
};

function RecipeBox({ recipe, status }: { recipe: Recipe; status: DiabetesStatus }) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.recipe}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.recipeHead}>
          {open ? '▾' : '▸'} Idée recette : {recipe.name}
        </Text>
        <Text style={styles.recipeMeta}>
          {MOMENT[recipe.moment]} · {recipe.minutes} min
        </Text>
      </Pressable>
      {open && (
        <View style={{ marginTop: 8 }}>
          <Text style={styles.recipeWhy}>{recipe.why}</Text>
          <Text style={styles.recipeSub}>Ingrédients</Text>
          {recipe.ingredients.map((i) => (
            <Text key={i} style={styles.recipeLine}>
              • {i}
            </Text>
          ))}
          <Text style={styles.recipeSub}>Préparation</Text>
          {recipe.steps.map((s, idx) => (
            <Text key={s} style={styles.recipeLine}>
              {idx + 1}. {s}
            </Text>
          ))}
          {status !== 'none' && <Text style={styles.recipeNote}>{RECIPE_NOTE}</Text>}
        </View>
      )}
    </View>
  );
}

interface Props {
  insights: Insight[];
  status: DiabetesStatus;
  now: number;
  name: string;
}

/** « Le carnet de Glouki » : remarques sur la semaine, conseils généraux et idées de recettes. */
export function CoachCard({ insights, status, now, name }: Props) {
  const t = useTheme();
  const styles = useStyles();
  const TONE = tones(t);
  const day = localDayIndex(now);
  const shownRecipes = new Set<string>();

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Le carnet de {name}</Text>
      <Text style={styles.sub}>Ce que {name} a remarqué sur tes 7 derniers jours</Text>

      {insights.length === 0 && (
        <Text style={styles.empty}>
          {name} a besoin d'au moins une journée complète de données pour repérer tes habitudes. Reviens demain !
        </Text>
      )}

      {insights.map((ins) => {
        const tone = TONE[ins.tone];
        let recipe = recipeFor(ins, day);
        if (recipe && shownRecipes.has(recipe.id)) recipe = null;
        if (recipe) shownRecipes.add(recipe.id);
        return (
          <View key={ins.id} style={styles.item}>
            <View style={styles.toneRow}>
              <View style={[styles.toneDot, { backgroundColor: tone.color }]}>
                <Text style={styles.toneIcon}>{tone.icon}</Text>
              </View>
              <Text style={styles.toneLabel}>{tone.label}</Text>
            </View>
            <Text style={styles.itemTitle}>{ins.title.replace(/Glouki/g, name)}</Text>
            <Text style={styles.facts}>{ins.facts}</Text>
            {tipsFor(ins, status, day).map((t) => (
              <View key={t.id} style={styles.tip}>
                <Text style={styles.tipTitle}>{t.title}</Text>
                <Text style={styles.tipText}>{t.text}</Text>
              </View>
            ))}
            {recipe && <RecipeBox recipe={recipe} status={status} />}
          </View>
        );
      })}

      <Text style={styles.footer}>
        Conseils généraux, inspirés des recommandations de la Fédération Française des Diabétiques, de l'Assurance Maladie
        et de l'American Diabetes Association. Ce n'est pas un avis médical.
      </Text>
    </View>
  );
}

function makeStyles(t: Theme) {
  const c = t.c;
  return StyleSheet.create({
  card: card(t),
  title: { ...font(t, 'title', 17), color: c.text },
  sub: { ...font(t, 'body', 13), color: c.textDim, marginTop: 2, marginBottom: 6 },
  empty: { ...font(t, 'body', 14), color: c.textDim, marginTop: 8, lineHeight: 20 * t.scale },
  item: { borderTopWidth: t.borderWidth ? 2 : 1, borderTopColor: t.borderWidth ? c.border : c.grid, borderStyle: t.id === 'riso' ? 'dashed' : 'solid', paddingTop: 12, marginTop: 12 },
  toneRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  toneDot: { width: 18, height: 18, borderRadius: t.radius ? 9 : 0, alignItems: 'center', justifyContent: 'center' },
  toneIcon: { color: '#fff', fontSize: 11, fontWeight: '800' },
  toneLabel: label(t, 12),
  itemTitle: { ...font(t, 'strong', 15), color: c.text },
  facts: { ...font(t, 'body', 13), color: c.textDim, marginTop: 3, lineHeight: 18 * t.scale },
  tip: { backgroundColor: c.surfaceAlt, borderRadius: Math.min(12, t.radius), padding: 10, marginTop: 8 },
  tipTitle: { ...font(t, 'strong', 14), color: c.text },
  tipText: { ...font(t, 'body', 14), color: c.text, marginTop: 2, lineHeight: 20 * t.scale },
  recipe: { borderWidth: t.borderWidth ? 2 : 1, borderColor: t.borderWidth ? c.border : c.grid, borderRadius: Math.min(12, t.radius), padding: 10, marginTop: 8 },
  recipeHead: { ...font(t, 'strong', 14), color: t.id === 'cozy' || t.id === 'voxel' ? c.text : t.id === 'lcd' ? c.text : c.accent },
  recipeMeta: { ...font(t, 'body', 12), color: c.textDim, marginTop: 2 },
  recipeWhy: { ...font(t, 'body', 13), fontStyle: t.fonts.body ? 'normal' : 'italic', color: c.text, marginBottom: 6 },
  recipeSub: { ...font(t, 'strong', 13), color: c.text, marginTop: 6, marginBottom: 2 },
  recipeLine: { ...font(t, 'body', 13), color: c.text, lineHeight: 19 * t.scale },
  recipeNote: { ...font(t, 'body', 12), color: c.textDim, marginTop: 8, lineHeight: 17 * t.scale },
  footer: { ...font(t, 'body', 11), color: c.textDim, marginTop: 14, lineHeight: 16 * t.scale },
});
}
