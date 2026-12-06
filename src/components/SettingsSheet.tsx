import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { isAppleHealthSupported, requestAppleHealthAccess } from '../data/appleHealth';
import { SCENARIOS } from '../data/simulatedSource';
import type { Settings } from '../state/usePet';
import { colors } from '../theme';
import { DiabetesPicker } from './DiabetesPicker';

interface Props {
  visible: boolean;
  onClose: () => void;
  settings: Settings;
  name: string;
  onChange: (patch: Partial<Settings>) => void;
  onRename: (name: string) => void;
  onReset: () => void;
}

export function SettingsSheet({ visible, onClose, settings, name, onChange, onRename, onReset }: Props) {
  const [draftName, setDraftName] = useState(name);
  const [confirmReset, setConfirmReset] = useState(false);
  const [healthNote, setHealthNote] = useState<string | null>(null);
  const appleSupported = isAppleHealthSupported();
  const simulated = settings.source === 'simulated';

  const chooseAppleHealth = async () => {
    if (!appleSupported) return;
    await requestAppleHealthAccess();
    // iOS ne dit pas si la lecture est refusée : on l'explique au cas où.
    setHealthNote(
      "Si aucune mesure n'apparaît : Réglages iPhone > Santé > Accès aux données > GlucoPet, active « Glycémie ». Et dans l'appli Dexcom, active le partage vers Santé.",
    );
    onChange({ source: 'appleHealth' });
  };

  const close = () => {
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== name) onRename(trimmed);
    setConfirmReset(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <ScrollView style={styles.sheet} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Réglages</Text>
          <Pressable onPress={close} hitSlop={12} accessibilityRole="button">
            <Text style={styles.done}>OK</Text>
          </Pressable>
        </View>

        <Text style={styles.section}>Ta créature</Text>
        <TextInput
          value={draftName}
          onChangeText={setDraftName}
          onSubmitEditing={close}
          style={styles.input}
          maxLength={20}
          placeholder="Son nom"
          accessibilityLabel="Nom de la créature"
        />

        <Text style={styles.section}>Es-tu diabétique ?</Text>
        <DiabetesPicker value={settings.diabetes} onChange={(diabetes) => onChange({ diabetes })} />
        <Text style={styles.note}>Sert uniquement à adapter les conseils du carnet. Reste sur ton téléphone.</Text>

        <Text style={styles.section}>Source des données</Text>
        <Pressable
          onPress={() => onChange({ source: 'simulated' })}
          style={[styles.option, simulated && styles.optionSelected]}
          accessibilityRole="radio"
          accessibilityState={{ selected: simulated }}
        >
          <Text style={styles.optionTitle}>{simulated ? '● ' : '○ '}Données simulées</Text>
          <Text style={styles.optionDesc}>Pour tester le jeu sans capteur.</Text>
        </Pressable>
        <Pressable
          onPress={chooseAppleHealth}
          disabled={!appleSupported}
          style={[styles.option, !simulated && styles.optionSelected, !appleSupported && styles.optionDisabled]}
          accessibilityRole="radio"
          accessibilityState={{ selected: !simulated, disabled: !appleSupported }}
        >
          <Text style={styles.optionTitle}>{!simulated ? '● ' : '○ '}Apple Santé (Dexcom ONE+)</Text>
          <Text style={styles.optionDesc}>
            {appleSupported
              ? 'Tes vraies mesures, avec environ 3 h de retard.'
              : "Indisponible ici : il faut l'appli installée via TestFlight (pas Expo Go ni le web)."}
          </Text>
        </Pressable>
        {healthNote && !simulated && <Text style={styles.note}>{healthNote}</Text>}
        <Text style={styles.note}>Changer de source remet l'XP et le niveau à zéro.</Text>

        {simulated && (
          <>
            <Text style={styles.section}>Scénario simulé</Text>
            {SCENARIOS.map((s) => {
              const selected = s.id === settings.scenario;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => onChange({ scenario: s.id })}
                  style={[styles.option, selected && styles.optionSelected]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                >
                  <Text style={styles.optionTitle}>
                    {selected ? '● ' : '○ '}
                    {s.label}
                  </Text>
                  <Text style={styles.optionDesc}>{s.description}</Text>
                </Pressable>
              );
            })}

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>Simuler le retard d'Apple Santé</Text>
                <Text style={styles.optionDesc}>L'appli Dexcom écrit dans Santé avec environ 3 h de décalage.</Text>
              </View>
              <Switch value={settings.appleHealthDelay} onValueChange={(v) => onChange({ appleHealthDelay: v })} />
            </View>
          </>
        )}

        <Text style={styles.section}>Zone de danger</Text>
        <Pressable
          onPress={() => {
            if (confirmReset) {
              onReset();
              setConfirmReset(false);
            } else setConfirmReset(true);
          }}
          style={styles.reset}
          accessibilityRole="button"
        >
          <Text style={styles.resetText}>{confirmReset ? 'Confirmer : tout recommencer ?' : 'Recommencer à zéro (XP et niveau)'}</Text>
        </Pressable>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.background, padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary },
  done: { fontSize: 17, fontWeight: '600', color: colors.accent },
  section: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, textTransform: 'uppercase', marginTop: 22, marginBottom: 8 },
  input: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: colors.grid },
  option: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 2, borderColor: 'transparent' },
  optionSelected: { borderColor: colors.accent },
  optionDisabled: { opacity: 0.5 },
  optionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  optionDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginTop: 8 },
  note: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 6, lineHeight: 17 },
  reset: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.critical },
  resetText: { color: colors.critical, fontWeight: '600', textAlign: 'center' },
});
