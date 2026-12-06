import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg';
import type { Expression } from '../game/petEngine';
import { gridToPaths, type Grid } from '../pixel/glouki';
import { drawVoxels, voxelIsland } from '../pixel/voxel';
import { CLASSIC_SCENE_BG, font, useTheme, type Theme } from '../themes';
import { voxelDrawing } from './pets/arts';
import { Pet } from './pets/Pet';

interface Props {
  expression: Expression;
  energy: number;
  message: string;
  hug: number;
}

const W = 342;

// ---------- Décor pixel cosy ----------
const CLOUD: Grid = ['....wwww......', '..wwwwwwww....', '.wwwwwwwwwww..', 'wwwwwwwwwwwwww', 'bwwwwwwwwwwwwb', '.bbbbbbbbbbbb.'];
const FLOWER: Grid = ['..p..', 'pyp..', '.p...', '..g..', '..gg.', '..g..'];
const HILLS: Grid = (() => {
  const rows: string[] = [];
  for (let y = 0; y < 14; y++) {
    let row = '';
    for (let x = 0; x < 57; x++) {
      const top = 5 + Math.round(2.2 * Math.sin(x / 6) + 1.3 * Math.sin(x / 2.7 + 1));
      if (y >= 9) row += (x * 7 + y * 3) % 11 ? 'g' : 'G';
      else if (y >= top) row += (x + y) % 9 ? 'h' : 'H';
      else row += '.';
    }
    rows.push(row);
  }
  return rows;
})();
const STARS: [number, number][] = [
  [30, 30],
  [80, 60],
  [140, 24],
  [200, 70],
  [250, 36],
  [300, 80],
  [56, 110],
  [180, 120],
  [320, 20],
];

function PixelSprite({ grid, palette, x, y, unit }: { grid: Grid; palette: Record<string, string>; x: number; y: number; unit: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${unit})`}>
      {gridToPaths(grid, palette).map((p) => (
        <Path key={p.fill} fill={p.fill} d={p.d} />
      ))}
    </G>
  );
}

function CozyBackdrop({ h, night }: { h: number; night: boolean }) {
  const cloud = night ? { w: '#5a6aa0', b: '#46558a' } : { w: '#ffffff', b: '#d7eef8' };
  const hills = night
    ? { h: '#3f6f5a', H: '#36614f', g: '#2f5a3a', G: '#284d31' }
    : { h: '#8fd18a', H: '#7bc47f', g: '#5a9e4b', G: '#4a8a3d' };
  return (
    <>
      <Rect width={W} height={h} fill={night ? '#2b3a67' : '#9fd8ef'} />
      {night && STARS.map(([x, y]) => <Rect key={`${x}-${y}`} x={x} y={y} width={4} height={4} fill="#fff6c4" />)}
      {night && <Rect x={270} y={26} width={24} height={24} fill="#fff6c4" />}
      <PixelSprite grid={CLOUD} palette={cloud} x={26} y={20} unit={6} />
      <PixelSprite grid={CLOUD} palette={cloud} x={250} y={56} unit={4} />
      <PixelSprite grid={HILLS} palette={hills} x={0} y={h - 84} unit={6} />
      <PixelSprite grid={FLOWER} palette={{ p: '#ff9ad5', y: '#ffe066', g: '#3f7f35' }} x={30} y={h - 66} unit={6} />
    </>
  );
}

// ---------- Décor LCD ----------
function LcdBackdrop({ h }: { h: number }) {
  return (
    <>
      <Defs>
        <Pattern id="lcdgrid" width={4} height={4} patternUnits="userSpaceOnUse">
          <Line x1={0} y1={0} x2={4} y2={0} stroke="#a9bb8c" strokeWidth={0.7} />
          <Line x1={0} y1={0} x2={0} y2={4} stroke="#a9bb8c" strokeWidth={0.7} />
        </Pattern>
      </Defs>
      <Rect width={W} height={h} fill="#b7c79a" />
      <Rect width={W} height={h} fill="url(#lcdgrid)" opacity={0.6} />
      <Rect x={0} y={h - 24} width={W} height={4} fill="#8fa576" />
    </>
  );
}

// ---------- Décor risographie ----------
const GRAIN: [number, number][] = Array.from({ length: 60 }, (_, i) => [(i * 37) % 48, (i * 53 + (i % 7) * 11) % 48]);
function RisoBackdrop({ h }: { h: number }) {
  return (
    <>
      <Defs>
        <Pattern id="halftone" width={9} height={9} patternUnits="userSpaceOnUse">
          <Circle cx={4.5} cy={4.5} r={2.3} fill="#ff48b0" />
        </Pattern>
        <Pattern id="grain" width={48} height={48} patternUnits="userSpaceOnUse">
          {GRAIN.map(([x, y], i) => (
            <Rect key={i} x={x} y={y} width={1} height={1} fill="#5a4a3a" />
          ))}
        </Pattern>
      </Defs>
      <Rect width={W} height={h} fill="#f3eee4" />
      <Circle cx={90} cy={90} r={72} fill="#0078bf" opacity={0.16} />
      <Rect x={W - 110} y={h - 120} width={90} height={90} fill="url(#halftone)" opacity={0.75} />
      <Rect width={W} height={h} fill="url(#grain)" opacity={0.35} />
    </>
  );
}

// ---------- Décor low-poly ----------
function LowPolyBackdrop() {
  return (
    <>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ffc4a8" />
          <Stop offset="1" stopColor="#d8c2f0" />
        </LinearGradient>
      </Defs>
      <Rect width={W} height={300} fill="url(#sky)" />
      <Path d="M266 44 L284 34 L302 44 L302 64 L284 74 L266 64 Z" fill="#fff3c4" />
      <Path d="M266 44 L284 34 L284 54 Z" fill="#ffffff" opacity={0.6} />
      <Path d="M0 190 L40 140 L78 176 L120 120 L170 180 L210 136 L262 182 L300 150 L342 186 L342 300 L0 300 Z" fill="#b7a3dc" />
      <Path d="M40 140 L58 186 L78 176 Z M120 120 L132 190 L170 180 Z M210 136 L222 188 L262 182 Z M300 150 L310 192 L342 186 Z" fill="#9c86c9" />
      <Path d="M28 236 L80 212 L170 206 L262 214 L316 236 L262 258 L170 266 L80 258 Z" fill="#9ed36a" />
      <Path d="M28 236 L80 212 L120 236 Z M170 206 L262 214 L210 232 Z M262 258 L316 236 L262 238 Z M80 258 L170 266 L120 244 Z" fill="#86c25a" />
      <Path d="M80 212 L170 206 L120 236 Z M262 214 L316 236 L262 238 Z" fill="#b4e07f" />
      <Path d="M28 236 L80 258 L110 290 L70 278 Z" fill="#b07a55" />
      <Path d="M80 258 L170 266 L150 298 L110 290 Z" fill="#9a6646" />
      <Path d="M170 266 L262 258 L226 292 L150 298 Z" fill="#b07a55" />
      <Path d="M262 258 L316 236 L282 276 L226 292 Z" fill="#8a5a3e" />
      <Path d="M278 214 L288 150 L300 214 Z" fill="#4f9e5a" />
      <Path d="M288 150 L300 214 L290 214 Z" fill="#3d8549" />
      <Path d="M270 190 L288 120 L306 190 Z" fill="#5bb36a" />
      <Path d="M288 120 L306 190 L292 190 Z" fill="#479a56" />
      <Path d="M286 214 h6 v14 h-6 Z" fill="#8a5a3e" />
      <Path d="M50 238 L62 226 L76 232 L72 246 L56 248 Z" fill="#c9c2d6" />
      <Path d="M62 226 L76 232 L66 240 Z" fill="#e4dfee" />
      <Path d="M113 240 a58 10 0 1 0 116 0 a58 10 0 1 0 -116 0" fill="#4a3b52" opacity={0.18} />
    </>
  );
}

// ---------- Décor voxel ----------
function VoxelBackdrop({ h }: { h: number }) {
  const cloud = (x: number, y: number, w: number) => (
    <G key={`${x}`}>
      <Rect x={x + 4} y={y + 4} width={w} height={14} fill="#b9dcf5" />
      <Rect x={x + w / 4} y={y - 12} width={w / 2} height={12} fill="#ffffff" />
      <Rect x={x} y={y} width={w} height={14} fill="#ffffff" />
    </G>
  );
  return (
    <>
      <Rect width={W} height={h} fill="#9fd3f5" />
      {cloud(24, 34, 70)}
      {cloud(262, 64, 50)}
    </>
  );
}

const ISLAND = drawVoxels(voxelIsland(), { G: '#7ccf5a', D: '#a8754a', T: '#5a9e4b', P: '#ff9ad5', Y: '#ffe066' });

function VoxelIsland({ unit }: { unit: number }) {
  return (
    <Svg width={ISLAND.width * unit} height={ISLAND.height * unit} viewBox={`0 0 ${ISLAND.width} ${ISLAND.height}`}>
      {ISLAND.paths.map((p, i) => (
        <Path key={i} fill={p.fill} d={p.d} />
      ))}
    </Svg>
  );
}

function Backdrop({ t, h, expression }: { t: Theme; h: number; expression: Expression }) {
  const viewH = t.id === 'lowpoly' ? 300 : h;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox={`0 0 ${W} ${viewH}`} preserveAspectRatio="xMidYMax slice">
      {t.id === 'lcd' && <LcdBackdrop h={h} />}
      {t.id === 'cozy' && <CozyBackdrop h={h} night={expression === 'sleepy'} />}
      {t.id === 'riso' && <RisoBackdrop h={h} />}
      {t.id === 'lowpoly' && <LowPolyBackdrop />}
      {t.id === 'voxel' && <VoxelBackdrop h={h} />}
    </Svg>
  );
}

function Bubble({ message }: { message: string }) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.bubble,
        {
          backgroundColor: t.c.bubble,
          borderRadius: t.id === 'classic' ? 16 : t.radius,
          borderWidth: t.id === 'voxel' ? 3 : 0,
          borderColor: t.c.border,
        },
        t.id === 'voxel' || t.id === 'lowpoly' ? { boxShadow: t.shadow } : null,
        t.id === 'riso' ? { transform: [{ rotate: '-1deg' }] } : null,
      ]}
    >
      <Text style={[font(t, 'body', 16), { color: t.c.bubbleText, textAlign: t.id === 'classic' ? 'center' : 'left', lineHeight: font(t, 'body', 16).fontSize! * 1.3 }]}>
        {message}
      </Text>
      {t.id === 'cozy' && <Text style={[styles.more, { color: t.c.accent }]}>▼</Text>}
    </View>
  );
}

/** La scène de Glouki : décor du style choisi, créature animée et bulle de message. */
export function Scene({ expression, energy, message, hug }: Props) {
  const t = useTheme();

  if (t.id === 'classic') {
    return (
      <View style={[styles.classic, { backgroundColor: CLASSIC_SCENE_BG[expression] }]}>
        <Pet expression={expression} energy={energy} hug={hug} />
        <Bubble message={message} />
      </View>
    );
  }

  const { height, petSize } = t.scene;
  let petBottom = t.scene.petBottom;
  let island = null;
  if (t.id === 'voxel') {
    // Glouki posé sur l'île : même taille de cube pour les deux dessins.
    const ref = voxelDrawing('happy');
    const unit = petSize / ref.height;
    const islandBottom = 6;
    const contact = islandBottom + (ISLAND.height - ISLAND.originY) * unit;
    petBottom = contact - (ref.height - 19 - ref.originY) * unit;
    island = (
      <View style={[styles.centerAbs, { bottom: islandBottom }]} pointerEvents="none">
        <VoxelIsland unit={unit} />
      </View>
    );
  }

  return (
    <View style={{ marginBottom: 14 }}>
      <View
        style={[
          styles.frame,
          {
            height,
            borderRadius: t.radius,
            borderWidth: t.id === 'riso' || t.id === 'lowpoly' ? 0 : t.borderWidth,
            borderColor: t.id === 'lcd' ? '#1f2d22' : t.c.border,
          },
          t.shadow && t.id !== 'riso' ? { boxShadow: t.shadow } : null,
        ]}
      >
        <View style={[StyleSheet.absoluteFill, { borderRadius: t.radius, overflow: 'hidden' }]}>
          <Backdrop t={t} h={height} expression={expression} />
          {island}
          <View style={[styles.centerAbs, { bottom: petBottom }]}>
            <Pet expression={expression} energy={energy} size={petSize} hug={hug} />
          </View>
        </View>
      </View>
      <Bubble message={message} />
    </View>
  );
}

const styles = StyleSheet.create({
  classic: { borderRadius: 24, alignItems: 'center', padding: 16, marginBottom: 12 },
  frame: { position: 'relative' },
  centerAbs: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bubble: { paddingVertical: 10, paddingHorizontal: 14, marginTop: 10, alignSelf: 'stretch' },
  more: { position: 'absolute', right: 10, bottom: 4, fontSize: 12 },
});
