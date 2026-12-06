import { useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, Path, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import type { GlucoseReading } from '../data/types';
import { TARGET_HIGH, TARGET_LOW } from '../game/petEngine';
import { font, useTheme } from '../themes';

const HEIGHT = 170;
const PAD = { left: 30, right: 10, top: 10, bottom: 22 };
const HOUR_MS = 3_600_000;
const GAP_MS = 15 * 60_000;
// Sur le web, le SVG utilise une police à empattements par défaut.
const SYSTEM_FONT = Platform.OS === 'web' ? 'system-ui, -apple-system, sans-serif' : undefined;

interface Props {
  readings: GlucoseReading[];
  now: number;
  delayMinutes: number;
}

const fmtTime = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** Courbe de glycémie des dernières 24 h, avec la plage cible et la zone de retard. */
export function GlucoseChart({ readings, now, delayMinutes }: Props) {
  const t = useTheme();
  const colors = { grid: t.c.grid, targetBand: t.c.band, textSecondary: t.c.textDim, series: t.c.series, surface: t.c.surface, textPrimary: t.c.text };
  const FONT = t.fonts.body ?? SYSTEM_FONT;
  const tick = t.fonts.body ? Math.round(10 * t.scale) : 10;
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<GlucoseReading | null>(null);

  const from = now - 24 * HOUR_MS;
  const yMax = Math.max(300, Math.ceil(Math.max(0, ...readings.map((r) => r.mgdl)) / 50) * 50);
  const yMin = 40;
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (t: number) => PAD.left + ((t - from) / (now - from)) * plotW;
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;

  const path = useMemo(() => {
    let d = '';
    let prev: GlucoseReading | null = null;
    for (const r of readings) {
      const cmd = !prev || r.timestamp - prev.timestamp > GAP_MS ? 'M' : 'L';
      d += `${cmd}${x(r.timestamp).toFixed(1)} ${y(r.mgdl).toFixed(1)} `;
      prev = r;
    }
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readings, width, now, yMax]);

  // Graduations toutes les 6 h, alignées sur l'heure locale.
  const ticks = useMemo(() => {
    const out: number[] = [];
    const d = new Date(from);
    d.setMinutes(0, 0, 0);
    d.setHours(Math.ceil((d.getHours() + 1) / 6) * 6);
    for (let t = d.getTime(); t <= now; t += 6 * HOUR_MS) out.push(t);
    return out;
  }, [from, now]);

  const onTouch = (e: GestureResponderEvent) => {
    if (!readings.length || plotW <= 0) return;
    const t = from + ((e.nativeEvent.locationX - PAD.left) / plotW) * (now - from);
    let best = readings[0];
    for (const r of readings) if (Math.abs(r.timestamp - t) < Math.abs(best.timestamp - t)) best = r;
    setHover(best);
  };

  const last = readings[readings.length - 1];
  const delayStart = now - delayMinutes * 60_000;
  const tooltipLeft = hover ? Math.min(Math.max(x(hover.timestamp) - 60, 0), width - 120) : 0;

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={onTouch}
      onResponderMove={onTouch}
      onResponderRelease={() => setHover(null)}
      accessibilityLabel={`Courbe de glycémie des dernières 24 heures${last ? `, dernière valeur ${last.mgdl} mg/dL` : ''}`}
    >
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          <Defs>
            <Pattern id="hatch" width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <Line x1={0} y1={0} x2={0} y2={6} stroke={colors.grid} strokeWidth={2} />
            </Pattern>
          </Defs>
          {/* Plage cible 70–180 */}
          <Rect x={PAD.left} y={y(TARGET_HIGH)} width={plotW} height={y(TARGET_LOW) - y(TARGET_HIGH)} fill={colors.targetBand} />
          {[TARGET_LOW, TARGET_HIGH].map((v) => (
            <Line key={v} x1={PAD.left} x2={PAD.left + plotW} y1={y(v)} y2={y(v)} stroke={colors.grid} strokeWidth={1} strokeDasharray="4 4" />
          ))}
          {[TARGET_LOW, TARGET_HIGH, yMax].map((v) => (
            <SvgText key={v} x={PAD.left - 5} y={y(v) + 4} fontSize={tick} fontFamily={FONT} fill={colors.textSecondary} textAnchor="end">
              {v}
            </SvgText>
          ))}
          {/* Zone pas encore disponible (retard Apple Santé) */}
          {delayMinutes > 0 && (
            <>
              <Rect x={x(delayStart)} y={PAD.top} width={x(now) - x(delayStart)} height={plotH} fill="url(#hatch)" opacity={0.7} />
              <SvgText x={(x(delayStart) + x(now)) / 2} y={PAD.top + 14} fontSize={tick} fontFamily={FONT} fill={colors.textSecondary} textAnchor="middle">
                retard {Math.round(delayMinutes / 60)} h
              </SvgText>
            </>
          )}
          {ticks.map((t) => (
            <SvgText key={t} x={x(t)} y={HEIGHT - 6} fontSize={tick} fontFamily={FONT} fill={colors.textSecondary} textAnchor="middle">
              {String(new Date(t).getHours()).padStart(2, '0')}h
            </SvgText>
          ))}
          <Path d={path} stroke={colors.series} strokeWidth={t.steps ? 3 : 2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {last && <Circle cx={x(last.timestamp)} cy={y(last.mgdl)} r={4.5} fill={colors.series} stroke={colors.surface} strokeWidth={2} />}
          {hover && (
            <>
              <Line x1={x(hover.timestamp)} x2={x(hover.timestamp)} y1={PAD.top} y2={PAD.top + plotH} stroke={colors.textSecondary} strokeWidth={1} />
              <Circle cx={x(hover.timestamp)} cy={y(hover.mgdl)} r={5} fill={colors.series} stroke={colors.surface} strokeWidth={2} />
            </>
          )}
        </Svg>
      )}
      {hover && (
        <View style={[styles.tooltip, { left: tooltipLeft, backgroundColor: t.c.text, borderRadius: Math.min(8, t.radius) }]} pointerEvents="none">
          <Text style={[styles.tooltipValue, font(t, 'strong', 13), { color: t.c.surface }]}>{hover.mgdl} mg/dL</Text>
          <Text style={[styles.tooltipTime, font(t, 'body', 11), { color: t.c.surface }]}>{fmtTime(hover.timestamp)}</Text>
        </View>
      )}
      {!readings.length && <Text style={[styles.empty, font(t, 'body', 14), { color: t.c.textDim }]}>Pas encore de données sur 24 h</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  tooltip: {
    position: 'absolute',
    top: -6,
    width: 120,
    paddingVertical: 4,
    alignItems: 'center',
  },
  tooltipValue: { color: '#fff' },
  tooltipTime: { color: '#ddd', opacity: 0.85 },
  empty: { position: 'absolute', top: HEIGHT / 2 - 10, width: '100%', textAlign: 'center' },
});
