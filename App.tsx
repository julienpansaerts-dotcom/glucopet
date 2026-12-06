import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Pet } from './src/components/Pet';
import { GlucoseChart } from './src/components/GlucoseChart';
import { StatBar } from './src/components/StatBar';
import { SettingsSheet } from './src/components/SettingsSheet';
import { CoachCard } from './src/components/CoachCard';
import { Onboarding } from './src/components/Onboarding';
import { usePet } from './src/state/usePet';
import type { Expression, Trend, Zone } from './src/game/petEngine';
import { colors } from './src/theme';

const TREND_ARROW: Record<Trend, string> = {
  risingFast: '⇈',
  rising: '↑',
  flat: '→',
  falling: '↓',
  fallingFast: '⇊',
  unknown: '',
};
const TREND_LABEL: Record<Trend, string> = {
  risingFast: 'monte vite',
  rising: 'monte',
  flat: 'stable',
  falling: 'descend',
  fallingFast: 'descend vite',
  unknown: 'tendance inconnue',
};

// Couleur d'état toujours doublée d'une icône et d'un libellé.
const ZONE_INFO: Record<Zone, { label: string; icon: string; color: string }> = {
  veryLow: { label: 'Très bas', icon: '‼', color: colors.critical },
  low: { label: 'Bas', icon: '!', color: colors.serious },
  inRange: { label: 'Dans la cible', icon: '✓', color: colors.good },
  high: { label: 'Haut', icon: '!', color: colors.warning },
  veryHigh: { label: 'Très haut', icon: '‼', color: colors.serious },
};

const SCENE_BG: Record<Expression, string> = {
  happy: '#fff1e8',
  calm: '#f6f1ea',
  dizzy: '#f3eefb',
  sluggish: '#fdf3e1',
  sleepy: '#e9edf6',
  egg: '#f6f1ea',
};

function formatAge(minutes: number): string {
  if (minutes < 60) return `il y a ${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `il y a ${h} h ${String(m).padStart(2, '0')}`;
}

function Home() {
  const pet = usePet();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { state, profile, level, settings, source } = pet;

  if (!state || !profile || !level || !settings || !source) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const zone = state.zone ? ZONE_INFO[state.zone] : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{profile.name}</Text>
            <Text style={styles.sub}>
              Niveau {level.level}
              {pet.streak > 0 ? `  ·  🔥 ${pet.streak} jour${pet.streak > 1 ? 's' : ''} au top` : ''}
            </Text>
          </View>
          <Pressable onPress={() => setSettingsOpen(true)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Réglages">
            <Text style={styles.gear}>⚙︎</Text>
          </Pressable>
        </View>

        {pet.error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{pet.error}</Text>
          </View>
        )}

        <View style={[styles.scene, { backgroundColor: SCENE_BG[state.expression] }]}>
          <Pet expression={state.expression} energy={state.energy} />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{state.message}</Text>
          </View>
        </View>

        <View style={styles.card}>
          {state.latest && zone ? (
            <View style={styles.readingRow}>
              <View>
                <Text style={styles.reading} accessibilityLabel={`${state.latest.mgdl} milligrammes par décilitre, ${TREND_LABEL[state.trend]}`}>
                  {state.latest.mgdl}
                  <Text style={styles.unit}> mg/dL </Text>
                  <Text style={styles.arrow}>{TREND_ARROW[state.trend]}</Text>
                </Text>
                <Text style={styles.sub}>
                  {formatAge(state.dataAgeMinutes ?? 0)} · {TREND_LABEL[state.trend]}
                </Text>
              </View>
              <View style={styles.zonePill}>
                <View style={[styles.zoneDot, { backgroundColor: zone.color }]}>
                  <Text style={styles.zoneIcon}>{zone.icon}</Text>
                </View>
                <Text style={styles.zoneText}>{zone.label}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.sub}>Aucune mesure pour l'instant.</Text>
          )}
          {source.delayMinutes > 0 && (
            <Text style={styles.note}>
              Apple Santé reçoit les mesures Dexcom avec ~{Math.round(source.delayMinutes / 60)} h de retard : {profile.name} vit
              donc un peu dans le passé.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <StatBar label="Humeur" value={state.mood} hint="Temps dans la cible sur les 6 dernières heures" />
          <StatBar label="Énergie" value={state.energy} hint="Stabilité de la glycémie sur 24 h" />
          <StatBar label="Santé" value={state.health} hint="Temps dans la cible sur 24 h (les hypos comptent double)" />
          <StatBar
            label={`Expérience · niveau ${level.level}`}
            value={level.current}
            max={level.next}
            valueText={`${level.current} / ${level.next} XP`}
            hint="+1 XP par mesure dans la cible, +2 entre 80 et 140"
          />
        </View>

        <CoachCard insights={pet.insights} status={settings.diabetes ?? 'unspecified'} now={pet.now} name={profile.name} />

        <View style={styles.card}>
          <View style={styles.chartHeader}>
            <Text style={styles.cardTitle}>Glycémie, dernières 24 h</Text>
            <Text style={styles.sub}>Cible : {Math.round(state.tir24h.inRange * 100)} %</Text>
          </View>
          <GlucoseChart readings={pet.last24h} now={pet.now} delayMinutes={source.delayMinutes} />
          <Text style={styles.note}>
            {source.label} · Bande claire = cible 70–180 mg/dL · Touche la courbe pour voir une valeur.
          </Text>
        </View>

        <Text style={styles.disclaimer}>
          GlucoPet est un jeu, pas un dispositif médical. Pour les alertes et toute décision de traitement, utilise
          l'appli Dexcom officielle.
        </Text>
      </ScrollView>

      <Onboarding
        visible={settings.diabetes === null}
        defaultName={profile.name}
        onDone={(name, diabetes) => {
          pet.rename(name);
          pet.updateSettings({ diabetes });
        }}
      />

      <SettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        name={profile.name}
        onChange={pet.updateSettings}
        onRename={pet.rename}
        onReset={pet.reset}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Home />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40, maxWidth: 520, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  sub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  gear: { fontSize: 28, color: colors.textSecondary },
  scene: { borderRadius: 24, alignItems: 'center', paddingTop: 16, paddingBottom: 16, paddingHorizontal: 16, marginBottom: 12 },
  bubble: { backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, marginTop: 8, alignSelf: 'stretch' },
  bubbleText: { fontSize: 15, color: colors.textPrimary, textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  readingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reading: { fontSize: 40, fontWeight: '800', color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  unit: { fontSize: 15, fontWeight: '500', color: colors.textSecondary },
  arrow: { fontSize: 30, fontWeight: '700', color: colors.textPrimary },
  zonePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#f6f6f6', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 10 },
  zoneDot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  zoneIcon: { color: '#fff', fontSize: 12, fontWeight: '800' },
  zoneText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  note: { fontSize: 12, color: colors.textSecondary, marginTop: 10, lineHeight: 17 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
  errorBox: { backgroundColor: '#fdecec', borderRadius: 12, padding: 12, marginBottom: 12 },
  errorText: { color: colors.textPrimary, fontSize: 13 },
  disclaimer: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 17, paddingHorizontal: 12 },
});
