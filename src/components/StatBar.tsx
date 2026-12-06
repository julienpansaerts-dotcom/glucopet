import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface Props {
  label: string;
  value: number;
  max?: number;
  hint?: string;
  valueText?: string;
}

export function StatBar({ label, value, max = 100, hint, valueText }: Props) {
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <View style={styles.row} accessibilityLabel={`${label} : ${valueText ?? Math.round(value)}`}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{valueText ?? Math.round(value)}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  value: { fontSize: 14, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 4, backgroundColor: '#f0e6e0', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.accent },
  hint: { fontSize: 11, color: colors.textSecondary, marginTop: 3 },
});
