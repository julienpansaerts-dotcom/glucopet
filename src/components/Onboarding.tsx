import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DiabetesStatus } from '../game/insights';
import { buttonBox, buttonText, font, useTheme, type Theme } from '../themes';
import { DiabetesPicker } from './DiabetesPicker';
import { Pet } from './pets/Pet';

interface Props {
  visible: boolean;
  defaultName: string;
  onDone: (name: string, diabetes: DiabetesStatus) => void;
}

/** Écran d'accueil au premier lancement : nom de la créature et question sur le diabète. */
export function Onboarding({ visible, defaultName, onDone }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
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

function makeStyles(t: Theme) {
  const c = t.c;
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.bg },
    content: { padding: 24, paddingTop: 48, paddingBottom: 48, maxWidth: 520, width: '100%', alignSelf: 'center' },
    hero: { alignItems: 'center' },
    title: { ...font(t, 'title', 30), color: c.onBg, textAlign: 'center', marginTop: 8 },
    text: { ...font(t, 'body', 16), color: c.onBg, textAlign: 'center', marginTop: 8, lineHeight: 22 * t.scale },
    section: { ...font(t, 'strong', 17), color: c.onBg, marginTop: 28, marginBottom: 8 },
    small: { ...font(t, 'body', 13), color: c.onBgDim, marginBottom: 10 },
    input: { ...font(t, 'body', 16), color: c.text, backgroundColor: c.surface, borderRadius: Math.min(12, t.radius), padding: 14, borderWidth: Math.max(1, t.borderWidth), borderColor: t.borderWidth ? c.border : c.grid },
    warning: { backgroundColor: c.surfaceAlt, borderRadius: Math.min(12, t.radius), padding: 14, marginTop: 20, borderWidth: t.borderWidth, borderColor: c.border },
    warningText: { ...font(t, 'body', 13), color: c.text, lineHeight: 19 * t.scale },
    button: { ...buttonBox(t), marginTop: 24, padding: 16 },
    buttonDisabled: { opacity: 0.45 },
    buttonText: buttonText(t),
  });
}
