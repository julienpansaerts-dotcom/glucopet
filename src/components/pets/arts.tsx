import { Platform } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Expression } from '../../game/petEngine';
import { gloukiGrid, gridToPaths } from '../../pixel/glouki';
import { lowPolyDrop } from '../../pixel/lowpoly';
import { drawVoxels, voxelize, type VoxelDrawing } from '../../pixel/voxel';
import type { StyleId } from '../../themes';
import { ClassicArt } from './ClassicPet';

interface ArtProps {
  expression: Expression;
  size: number;
}

// Bords nets pour les pixels (le web le comprend ; sur iOS les tracés tombent déjà sur des entiers).
const CRISP = Platform.OS === 'web' ? ({ shapeRendering: 'crispEdges' } as object) : {};

export const LCD_PALETTE: Record<string, string> = {
  o: '#1f2d22',
  b: '#a9bb8c',
  s: '#7f9668',
  h: '#d5e0bd',
  e: '#1f2d22',
  w: '#d5e0bd',
  k: '#7f9668',
  z: '#1f2d22',
  d: '#1f2d22',
};
export const COZY_PALETTE: Record<string, string> = {
  o: '#3b2140',
  b: '#ff9a8b',
  s: '#e0665f',
  h: '#ffd9cc',
  e: '#3b2140',
  w: '#ffffff',
  k: '#ff5c8a',
  z: '#ffffff',
  d: '#6ad0ff',
};
const VOXEL_PALETTE: Record<string, string> = {
  b: '#ff9a8b',
  s: '#f27e73',
  o: '#ec7468',
  h: '#ffd2c4',
  e: '#3b2140',
  k: '#ff5c8a',
  w: '#ffffff',
  z: '#ffffff',
  d: '#5cc8ff',
};

export function PixelArt({ expression, size, palette }: ArtProps & { palette: Record<string, string> }) {
  const paths = gridToPaths(gloukiGrid(expression), palette);
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" {...CRISP}>
      {paths.map((p) => (
        <Path key={p.fill} fill={p.fill} d={p.d} />
      ))}
    </Svg>
  );
}

// ---------- Risographie : deux encres, repérage décalé ----------
const PINK = '#ff48b0';
const BLUE = '#0078bf';
const DROP = 'M100 18 C 128 62 168 98 168 142 C 168 184 138 212 100 212 C 62 212 32 184 32 142 C 32 98 72 62 100 18 Z';
const EGG = 'M100 30 C 146 30 166 100 166 140 C 166 184 136 212 100 212 C 64 212 34 184 34 140 C 34 100 54 30 100 30 Z';

function RisoFace({ expression }: { expression: Expression }) {
  const line = { stroke: BLUE, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  switch (expression) {
    case 'happy':
      return (
        <G>
          <Path d="M70 132 q8 -12 16 0 M114 132 q8 -12 16 0 M82 160 q18 18 36 0" {...line} />
          <Circle cx={62} cy={152} r={9} fill={BLUE} opacity={0.45} />
          <Circle cx={138} cy={152} r={9} fill={BLUE} opacity={0.45} />
        </G>
      );
    case 'calm':
      return (
        <G>
          <Circle cx={78} cy={132} r={8} fill={BLUE} />
          <Circle cx={122} cy={132} r={8} fill={BLUE} />
          <Path d="M88 160 q12 8 24 0" {...line} />
        </G>
      );
    case 'dizzy':
      return <Path d="M68 122 l18 18 M86 122 l-18 18 M114 122 l18 18 M132 122 l-18 18 M80 168 q10 -10 20 0 q10 10 20 0" {...line} />;
    case 'sleepy':
      return (
        <G>
          <Path d="M68 134 h20 M112 134 h20 M140 58 h22 l-22 24 h22" {...line} />
          <Circle cx={100} cy={166} r={7} fill={BLUE} />
        </G>
      );
    case 'sluggish':
      return (
        <G>
          <Circle cx={78} cy={132} r={8} fill={BLUE} />
          <Circle cx={122} cy={132} r={8} fill={BLUE} />
          <Path d="M84 168 h32" {...line} />
          <Path d="M150 96 c6 10 10 16 10 22 a10 10 0 0 1 -20 0 c0 -6 4 -12 10 -22z" fill={BLUE} />
        </G>
      );
    case 'egg':
      return <Path d="M44 128 l14 -10 14 10 14 -10 14 10 14 -10 14 10 14 -10 12 8" {...line} />;
  }
}

export function RisoArt({ expression, size, offset = 6 }: ArtProps & { offset?: number }) {
  const shape = expression === 'egg' ? EGG : DROP;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 230">
      <Path d={shape} fill={PINK} />
      <G transform={`translate(${offset} ${-offset * 0.6})`} opacity={0.88}>
        <Path d={shape} fill="none" stroke={BLUE} strokeWidth={7} strokeLinejoin="round" />
        <RisoFace expression={expression} />
      </G>
    </Svg>
  );
}

// ---------- Low-poly ----------
const facetsCache = new Map<string, ReturnType<typeof lowPolyDrop>>();
function facets(base: string) {
  let f = facetsCache.get(base);
  if (!f) facetsCache.set(base, (f = lowPolyDrop(base)));
  return f;
}
const hexa = (x: number, y: number, r: number) =>
  'M' + Array.from({ length: 6 }, (_, i) => `${(x + r * Math.cos((Math.PI / 3) * i + 0.3)).toFixed(1)} ${(y + r * Math.sin((Math.PI / 3) * i + 0.3)).toFixed(1)}`).join('L') + 'Z';

function LowPolyFace({ expression }: { expression: Expression }) {
  const ink = '#3b2140';
  const line = { stroke: ink, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const cheeks = (
    <G fill="#ff5c8a">
      <Path d={hexa(26, 66, 4.5)} />
      <Path d={hexa(74, 66, 4.5)} />
    </G>
  );
  switch (expression) {
    case 'happy':
      return (
        <G>
          <Path d="M30 58 L36 52 L42 58 M58 58 L64 52 L70 58 M41 68 L47 74 L53 74 L59 68" {...line} />
          {cheeks}
        </G>
      );
    case 'calm':
      return (
        <G>
          <Path d={hexa(36, 56, 4)} fill={ink} />
          <Path d={hexa(64, 56, 4)} fill={ink} />
          <Path d="M44 70 L50 73 L56 70" {...line} />
          {cheeks}
        </G>
      );
    case 'dizzy':
      return <Path d="M31 51 l10 10 m0 -10 l-10 10 M59 51 l10 10 m0 -10 l-10 10 M40 72 l5 -4 l5 4 l5 -4 l5 4" {...line} />;
    case 'sleepy':
      return <Path d="M30 56 h12 M58 56 h12 M46 71 h8 M76 18 h10 l-10 10 h10" {...line} />;
    case 'sluggish':
      return (
        <G>
          <Path d={hexa(36, 56, 4)} fill={ink} />
          <Path d={hexa(64, 56, 4)} fill={ink} />
          <Path d="M43 71 h14" {...line} />
          <Path d="M82 32 l6 10 l-6 6 l-6 -6z" fill="#5cc8ff" />
        </G>
      );
    case 'egg':
      return <Path d="M22 62 l7 -6 7 6 7 -6 7 6 7 -6 7 6 7 -6 7 6" {...line} />;
  }
}

export function LowPolyArt({ expression, size }: ArtProps) {
  const list = facets(expression === 'egg' ? '#fff0dc' : '#ff9a8b');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 108">
      {list.map((f, i) => (
        <Path key={i} fill={f.fill} stroke={f.fill} strokeWidth={0.6} strokeLinejoin="round" d={f.d} />
      ))}
      <LowPolyFace expression={expression} />
    </Svg>
  );
}

// ---------- Voxel ----------
const voxelCache = new Map<Expression, VoxelDrawing>();
export function voxelDrawing(expression: Expression): VoxelDrawing {
  let d = voxelCache.get(expression);
  if (!d) voxelCache.set(expression, (d = drawVoxels(voxelize(gloukiGrid(expression)), VOXEL_PALETTE)));
  return d;
}

export function VoxelArt({ expression, size }: ArtProps) {
  const d = voxelDrawing(expression);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${d.width} ${d.height}`} preserveAspectRatio="xMidYMax meet" {...CRISP}>
      {d.paths.map((p, i) => (
        <Path key={i} fill={p.fill} d={p.d} />
      ))}
    </Svg>
  );
}

/** Dessine Glouki dans le style demandé (sans animation). */
export function PetArt({ style, expression, size, offset }: ArtProps & { style: StyleId; offset?: number }) {
  switch (style) {
    case 'lcd':
      return <PixelArt expression={expression} size={size} palette={LCD_PALETTE} />;
    case 'cozy':
      return <PixelArt expression={expression} size={size} palette={COZY_PALETTE} />;
    case 'riso':
      return <RisoArt expression={expression} size={size} offset={offset} />;
    case 'lowpoly':
      return <LowPolyArt expression={expression} size={size} />;
    case 'voxel':
      return <VoxelArt expression={expression} size={size} />;
    default:
      return <ClassicArt expression={expression} size={size} />;
  }
}
