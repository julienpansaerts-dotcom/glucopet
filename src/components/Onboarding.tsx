import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DiabetesStatus } from '../game/insights';
import { colors } from '../theme';
import { DiabetesPicker } from './DiabetesPicker';
import { Pet } from './Pet';

interface Props {
  visible: boolean;
  defaultName: string;
  onDone: (name: string, diabetes: DiabetesStatus) => void;
}

/** Écran d'accueil au premier lancement : nom de la créature et question sur le diabète. */
export function Onboarding({ visible, defaultName, onDone }: Props) {
  const [name, setName] = useState(defaultName);
  const [diabetes, setDiabetes] = useState<DiabetesStatus | null>(null);

  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Pet expression="happy" energy={80} size={150} />
        </View>
        <Text style={styles.title}>Bienvenue !</Text>
        <Text style={styles.text}>
          Voici ta créature. Elle vit au rythme de ta glycémie : plus ta courbe est stable, plus elle est en forme.
        </Text>

        <Text style={styles.section}>Comment veux-tu l'appeler ?</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} maxLength={20} accessibilityLabel="Nom de la créature" />

        <Text style={styles.section}>Es-tu diabétique ?</Text>
        <Text style={styles.small}>Ta réponse reste sur ton téléphone. Elle sert seulement à adapter les conseils.</Text>
        <DiabetesPicker value={diabetes} onChange={setDiabetes} />

        <View style={styles.warning}>
          <Text style={styles.warningText}>
            GlucoPet est un jeu, pas un dispositif médical. Ses conseils sont généraux et ne remplacent pas l'avis de ton
            médecin. Pour les alertes et toute décision de traitement, utilise l'appli Dexcom.
          </Text>
        </View>

        <Pressable
          onPress={() => diabetes && onDone(name.trim() || defaultName, diabetes)}
          disabled={!diabetes}
          style={[styles.button, !diabetes && styles.buttonDisabled]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !diabetes }}
        >
          <Text style={styles.buttonText}>{diabetes ? "C'est parti !" : 'Réponds à la question pour continuer'}</Text>
        </Pressable>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 48, paddingBottom: 48, maxWidth: 520, width: '100%', alignSelf: 'center' },
  hero: { alignItems: 'center' },
  title: { fontSize: 30, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', marginTop: 8 },
  text: { fontSize: 16, color: colors.textPrimary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  section: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginTop: 28, marginBottom: 8 },
  small: { fontSize: 13, color: colors.textSecondary, marginBottom: 10 },
  input: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: colors.grid },
  warning: { backgroundColor: '#fff4e0', borderRadius: 12, padding: 14, marginTop: 20 },
  warningText: { fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
  button: { backgroundColor: colors.accent, borderRadius: 14, padding: 16, marginTop: 24, alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#d9c7cc' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
