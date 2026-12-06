import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GlucoseChart } from './src/components/GlucoseChart';
import { StatBar } from './src/components/StatBar';
import { SettingsSheet } from './src/components/SettingsSheet';
import { CoachCard } from './src/components/CoachCard';
import { Onboarding } from './src/components/Onboarding';
import { Scene } from './src/components/Scene';
import { usePet } from './src/state/usePet';
import type { Trend, Zone } from './src/game/petEngine';
import { FONT_ASSETS } from './src/fonts';
import { THEMES, ThemeProvider, buttonBox, buttonText, card, font, label, type Theme } from './src/themes';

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
const zoneInfo = (t: Theme): Record<Zone, { label: string; icon: string; color: string }> => ({
  veryLow: { label: 'Très bas', icon: '‼', color: t.c.critical },
  low: { label: 'Bas', icon: '!', color: t.c.serious },
  inRange: { label: 'Dans la cible', icon: '✓', color: t.c.good },
  high: { label: 'Haut', icon: '!', color: t.c.warning },
  veryHigh: { label: 'Très haut', icon: '‼', color: t.c.serious },
});

const TINTS = {
  mood: { light: '#ff9bb4', dark: '#ff7a9c' },
  energy: { light: '#ffd27a', dark: '#ffbb47' },
  health: { light: '#b4e07f', dark: '#7ccf5a' },
  xp: { light: '#c9b9e6', dark: '#9c86c9' },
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
  const [hug, setHug] = useState(0);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const carnetY = useRef(0);
  const { state, profile, level, settings, source } = pet;
  const t = THEMES[settings?.style ?? 'classic'];
  const styles = useMemo(() => makeStyles(t), [t]);

  if (!state || !profile || !level || !settings || !source) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={t.c.accent} />
      </View>
    );
  }

  const zone = state.zone ? zoneInfo(t)[state.zone] : null;
  const classic = t.id === 'classic';
  const streakText =
    pet.streak > 0
      ? classic
        ? `  ·  🔥 ${pet.streak} jour${pet.streak > 1 ? 's' : ''} au top`
        : `  ·  série ${pet.streak} j`
      : '';

  return (
    <ThemeProvider value={t}>
      <StatusBar style={t.statusBar} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View style={{ flexShrink: 1 }}>
              <Text style={styles.name}>{profile.name}</Text>
              <Text style={styles.headerSub}>
                Niveau {level.level}
                {streakText}
              </Text>
            </View>
            {classic && (
              <Pressable onPress={() => setSettingsOpen(true)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Réglages">
                <Text style={styles.gear}>⚙︎</Text>
              </Pressable>
            )}
          </View>

          {pet.error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{pet.error}</Text>
            </View>
          )}

          <Scene expression={state.expression} energy={state.energy} message={state.message} hug={hug} />

          <View style={card(t)}>
            {state.latest && zone ? (
              <View style={styles.readingRow}>
                <View style={{ flexShrink: 1 }}>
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

          <View style={card(t)}>
            <StatBar label="Humeur" value={state.mood} tint={TINTS.mood} hint="Temps dans la cible sur les 6 dernières heures" />
            <StatBar label="Énergie" value={state.energy} tint={TINTS.energy} hint="Stabilité de la glycémie sur 24 h" />
            <StatBar label="Santé" value={state.health} tint={TINTS.health} hint="Temps dans la cible sur 24 h (les hypos comptent double)" />
            <StatBar
              label={`Expérience · niveau ${level.level}`}
              value={level.current}
              max={level.next}
              tint={TINTS.xp}
              valueText={`${level.current} / ${level.next} XP`}
              hint="+1 XP par mesure dans la cible, +2 entre 80 et 140"
            />
          </View>

          <View onLayout={(e) => (carnetY.current = e.nativeEvent.layout.y)}>
            <CoachCard insights={pet.insights} status={settings.diabetes ?? 'unspecified'} now={pet.now} name={profile.name} />
          </View>

          <View style={card(t)}>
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

        {t.actionBar && (
          <SafeAreaView edges={['bottom']} style={styles.actionBar}>
            <Pressable style={styles.action} onPress={() => setHug((h) => h + 1)} accessibilityRole="button" accessibilityLabel="Faire un câlin">
              <Text style={buttonText(t)}>Câlin</Text>
            </Pressable>
            <Pressable
              style={styles.action}
              onPress={() => scrollRef.current?.scrollTo({ y: Math.max(0, carnetY.current - 12), animated: true })}
              accessibilityRole="button"
              accessibilityLabel="Aller au carnet"
            >
              <Text style={buttonText(t)}>Carnet</Text>
            </Pressable>
            <Pressable style={styles.action} onPress={() => setSettingsOpen(true)} accessibilityRole="button" accessibilityLabel="Réglages">
              <Text style={buttonText(t)}>Réglages</Text>
            </Pressable>
          </SafeAreaView>
        )}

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
    </ThemeProvider>
  );
}

export default function App() {
  // Si une police ne charge pas, on continue avec la police système.
  const [loaded, error] = useFonts(FONT_ASSETS);
  return (
    <SafeAreaProvider>
      {loaded || error ? (
        <Home />
      ) : (
        <View style={[stylesBase.center, { backgroundColor: THEMES.classic.c.bg }]}>
          <ActivityIndicator color={THEMES.classic.c.accent} />
        </View>
      )}
    </SafeAreaProvider>
  );
}

const stylesBase = StyleSheet.create({ center: { flex: 1, alignItems: 'center', justifyContent: 'center' } });

function makeStyles(t: Theme) {
  const c = t.c;
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.bg },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg },
    content: { padding: 16, paddingBottom: t.actionBar ? 24 : 40, maxWidth: 520, width: '100%', alignSelf: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    name: { ...font(t, 'title', 28), color: c.onBg },
    headerSub: { ...font(t, 'body', 13), color: c.onBgDim, marginTop: 2 },
    sub: { ...font(t, 'body', 13), color: c.textDim, marginTop: 2 },
    gear: { fontSize: 28, color: c.onBgDim },
    cardTitle: { ...font(t, 'strong', 15), color: c.text },
    readingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
    reading: { ...font(t, 'num', 40), color: c.text, fontVariant: ['tabular-nums'] },
    unit: { ...font(t, 'body', 15), color: c.textDim },
    arrow: { fontSize: 28, fontWeight: '700', color: c.text },
    zonePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: t.id === 'classic' ? '#f6f6f6' : c.surfaceAlt,
      borderRadius: t.radius ? 999 : 0,
      borderWidth: t.borderWidth ? 2 : 0,
      borderColor: c.border,
      paddingVertical: 6,
      paddingHorizontal: 10,
    },
    zoneDot: { width: 20, height: 20, borderRadius: t.radius ? 10 : 0, alignItems: 'center', justifyContent: 'center' },
    zoneIcon: { color: '#fff', fontSize: 12, fontWeight: '800' },
    zoneText: { ...label(t, 14), color: c.text },
    note: { ...font(t, 'body', 12), color: c.textDim, marginTop: 10, lineHeight: 17 * t.scale },
    chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8, gap: 8 },
    errorBox: { backgroundColor: '#fdecec', borderRadius: 12, padding: 12, marginBottom: 12 },
    errorText: { color: '#191919', fontSize: 13 },
    disclaimer: { ...font(t, 'body', 12), color: c.onBgDim, textAlign: 'center', marginTop: 8, lineHeight: 17 * t.scale, paddingHorizontal: 12 },
    actionBar: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, backgroundColor: c.bg },
    action: { ...buttonBox(t), flex: 1, marginBottom: 6 },
  });
}
