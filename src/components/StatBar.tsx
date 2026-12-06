import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { font, label as labelStyle, useTheme, type Theme } from '../themes';

interface Props {
  label: string;
  value: number;
  max?: number;
  hint?: string;
  valueText?: string;
  /** Couleur propre à la jauge (styles low-poly et voxel). */
  tint?: { light: string; dark: string };
}

const HEART_FULL = { o: 'M1 0h2v1h1v-1h2v1h1v3h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-3h1z', r: 'M1 1h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1h-1z' };
// Moitié gauche du cœur remplie.
const HEART_HALF_FILL = 'M1 1h2v1h-2zM1 2h2.5v2h-2.5zM2 4h1.5v1h-1.5zM3 5h0.5v1h-0.5z';

function Heart({ fill }: { fill: 0 | 0.5 | 1 }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 7 7">
      <Path fill="#3b2140" d={HEART_FULL.o} />
      <Path fill="#f3dfc8" d={HEART_FULL.r} />
      {fill === 1 && <Path fill="#ff5c8a" d={HEART_FULL.r} />}
      {fill === 0.5 && <Path fill="#ff5c8a" d={HEART_HALF_FILL} />}
      {fill > 0 && <Path fill="#ffd0dc" d="M1 1h1v1h-1z" />}
    </Svg>
  );
}

function Track({ t, pct, tint }: { t: Theme; pct: number; tint?: Props['tint'] }) {
  switch (t.bar) {
    case 'blocks': {
      const n = Math.round(pct * 10);
      return (
        <View style={styles.row}>
          {Array.from({ length: 10 }, (_, i) => (
            <View key={i} style={[styles.block, { backgroundColor: i < n ? t.c.text : 'transparent', borderColor: t.c.text }]} />
          ))}
        </View>
      );
    }
    case 'hearts': {
      const halves = Math.round(pct * 10);
      return (
        <View style={[styles.row, { gap: 3 }]}>
          {Array.from({ length: 5 }, (_, i) => (
            <Heart key={i} fill={halves >= (i + 1) * 2 ? 1 : halves === i * 2 + 1 ? 0.5 : 0} />
          ))}
        </View>
      );
    }
    case 'voxel': {
      const n = Math.round(pct * 10);
      const on = tint?.dark ?? t.c.accent;
      return (
        <View style={[styles.row, { gap: 4 }]}>
          {Array.from({ length: 10 }, (_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 14,
                maxWidth: 22,
                backgroundColor: i < n ? on : '#e3dcf0',
                boxShadow: `2px 2px 0px ${i < n ? t.c.border : '#c9bfdc'}`,
              }}
            />
          ))}
        </View>
      );
    }
    case 'riso':
      return (
        <View style={[styles.risoTrack, { borderColor: t.c.border }]}>
          <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: t.c.accent, opacity: 0.9 }} />
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            {Array.from({ length: 60 }, (_, i) => (
              <Line key={i} x1={3 + i * 5} y1={14} x2={9 + i * 5} y2={0} stroke={t.c.border} strokeWidth={1.4} opacity={i * 5 < pct * 300 ? 0.5 : 0} />
            ))}
          </Svg>
        </View>
      );
    case 'facets': {
      const light = tint?.light ?? '#ff9bb4';
      const dark = tint?.dark ?? t.c.accent;
      return (
        <View style={[styles.facetTrack, { backgroundColor: '#eadfe8' }]}>
          <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: dark }}>
            <View style={{ height: '50%', backgroundColor: light }} />
          </View>
        </View>
      );
    }
    default:
      return (
        <View style={[styles.smoothTrack, { backgroundColor: t.id === 'classic' ? '#f0e6e0' : t.c.surfaceAlt }]}>
          <View style={[styles.smoothFill, { width: `${pct * 100}%`, backgroundColor: t.c.accent }]} />
        </View>
      );
  }
}

export function StatBar({ label, value, max = 100, hint, valueText, tint }: Props) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(1, value / max));
  const shown = valueText ?? String(Math.round(value));
  return (
    <View style={styles.wrap} accessibilityLabel={`${label} : ${shown}`}>
      <View style={styles.header}>
        <Text style={[t.id === 'classic' ? font(t, 'strong', 14) : labelStyle(t, 14), { color: t.c.text }]}>{label}</Text>
        <Text style={[font(t, 'body', 14), { color: t.c.text, fontVariant: ['tabular-nums'] }]}>{shown}</Text>
      </View>
      <Track t={t} pct={pct} tint={tint} />
      {hint && <Text style={[font(t, 'body', 11), { color: t.c.textDim, marginTop: 3 }]}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 },
  row: { flexDirection: 'row', gap: 3 },
  block: { flex: 1, height: 12, borderWidth: 2 },
  smoothTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  smoothFill: { height: 8, borderRadius: 4 },
  risoTrack: { height: 16, borderWidth: 2, overflow: 'hidden' },
  facetTrack: { height: 14, borderRadius: 5, overflow: 'hidden' },
});
