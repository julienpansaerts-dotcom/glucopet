import { Pressable, Text, View } from 'react-native';
import type { DiabetesStatus } from '../game/insights';
import { font, optionBox, useTheme } from '../themes';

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
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup">
      {DIABETES_OPTIONS.map((o) => {
        const selected = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            style={optionBox(t, selected)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Text style={[font(t, 'strong', 15), { color: t.c.text }]}>
              {selected ? '● ' : '○ '}
              {o.label}
            </Text>
            <Text style={[font(t, 'body', 13), { color: t.c.textDim, marginTop: 2 }]}>{o.hint}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
