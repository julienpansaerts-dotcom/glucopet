import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DiabetesStatus } from '../game/insights';
import { colors } from '../theme';

export const DIABETES_OPTIONS: { id: DiabetesStatus; label: string; hint: string }[] = [
  { id: 'none', label: 'Non', hint: 'Je porte un capteur par curiosité.' },
  { id: 'noInsulin', label: 'Oui, sans insuline', hint: 'Régime, activité ou comprimés.' },
  { id: 'insulin', label: 'Oui, avec insuline', hint: 'Stylo, pompe…' },
  { id: 'unspecified', label: 'Je préfère ne pas répondre', hint: 'Les conseils resteront très généraux.' },
];

interface Props {
  value: DiabetesStatus | null;
  onChange: (v: DiabetesStatus) => void;
}

export function DiabetesPicker({ value, onChange }: Props) {
  return (
    <View accessibilityRole="radiogroup">
      {DIABETES_OPTIONS.map((o) => {
        const selected = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            style={[styles.option, selected && styles.selected]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text style={styles.label}>
              {selected ? '● ' : '○ '}
              {o.label}
            </Text>
            <Text style={styles.hint}>{o.hint}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  option: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 2, borderColor: 'transparent' },
  selected: { borderColor: colors.accent },
  label: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  hint: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
});
