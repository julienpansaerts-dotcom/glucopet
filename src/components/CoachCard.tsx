import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RECIPE_NOTE, type Recipe } from '../content/recipes';
import { localDayIndex, recipeFor, tipsFor } from '../game/coach';
import type { DiabetesStatus, Insight } from '../game/insights';
import { colors } from '../theme';

const TONE: Record<Insight['tone'], { label: string; icon: string; color: string }> = {
  attention: { label: 'À noter', icon: '!', color: colors.serious },
  info: { label: 'Remarque', icon: 'i', color: colors.series },
  bravo: { label: 'Bravo', icon: '✓', color: colors.good },
};

const MOMENT: Record<Recipe['moment'], string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  snack: 'En-cas',
};

function RecipeBox({ recipe, status }: { recipe: Recipe; status: DiabetesStatus }) {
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

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, marginBottom: 12 },
  title: { fontSize: 17, fontWeight: '800', color: colors.textPrimary },
  sub: { fontSize: 13, color: colors.textSecondary, marginTop: 2, marginBottom: 6 },
  empty: { fontSize: 14, color: colors.textSecondary, marginTop: 8, lineHeight: 20 },
  item: { borderTopWidth: 1, borderTopColor: colors.grid, paddingTop: 12, marginTop: 12 },
  toneRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  toneDot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  toneIcon: { color: '#fff', fontSize: 11, fontWeight: '800' },
  toneLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  itemTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  facts: { fontSize: 13, color: colors.textSecondary, marginTop: 3, lineHeight: 18 },
  tip: { backgroundColor: '#f7f3ef', borderRadius: 12, padding: 10, marginTop: 8 },
  tipTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  tipText: { fontSize: 14, color: colors.textPrimary, marginTop: 2, lineHeight: 20 },
  recipe: { borderWidth: 1, borderColor: colors.grid, borderRadius: 12, padding: 10, marginTop: 8 },
  recipeHead: { fontSize: 14, fontWeight: '700', color: colors.accent },
  recipeMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  recipeWhy: { fontSize: 13, fontStyle: 'italic', color: colors.textPrimary, marginBottom: 6 },
  recipeSub: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginTop: 6, marginBottom: 2 },
  recipeLine: { fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
  recipeNote: { fontSize: 12, color: colors.textSecondary, marginTop: 8, lineHeight: 17 },
  footer: { fontSize: 11, color: colors.textSecondary, marginTop: 14, lineHeight: 16 },
});
