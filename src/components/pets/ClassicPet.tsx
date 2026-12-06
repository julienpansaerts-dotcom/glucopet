import Svg, { Circle, Ellipse, G, Path, Text as SvgText } from 'react-native-svg';
import type { Expression } from '../../game/petEngine';

const INK = '#3a2430';
const BODY = '#ffb4a2';
const BODY_SHADE = '#f39a86';
const CHEEK = '#ff8fa3';

function Eyes({ expression }: { expression: Expression }) {
  const stroke = { stroke: INK, strokeWidth: 5, strokeLinecap: 'round' as const, fill: 'none' };
  switch (expression) {
    case 'happy':
      return (
        <G>
          <Path d="M64 130 Q75 116 86 130" {...stroke} />
          <Path d="M114 130 Q125 116 136 130" {...stroke} />
        </G>
      );
    case 'sleepy':
      return (
        <G>
          <Path d="M64 126 Q75 136 86 126" {...stroke} />
          <Path d="M114 126 Q125 136 136 126" {...stroke} />
        </G>
      );
    case 'dizzy':
      return (
        <G>
          {[75, 125].map((cx) => (
            <G key={cx}>
              <Circle cx={cx} cy={126} r={10} stroke={INK} strokeWidth={3.5} fill="none" />
              <Circle cx={cx + 2} cy={126} r={4} stroke={INK} strokeWidth={3.5} fill="none" />
            </G>
          ))}
        </G>
      );
    case 'sluggish':
      return (
        <G>
          {[75, 125].map((cx) => (
            <G key={cx}>
              <Path d={`M${cx - 11} 124 A11 11 0 0 0 ${cx + 11} 124 Z`} fill={INK} />
              <Path d={`M${cx - 13} 123 L${cx + 13} 123`} {...stroke} />
            </G>
          ))}
        </G>
      );
    default:
      return (
        <G>
          {[75, 125].map((cx) => (
            <G key={cx}>
              <Circle cx={cx} cy={126} r={9} fill={INK} />
              <Circle cx={cx + 3} cy={122} r={3} fill="#fff" />
            </G>
          ))}
        </G>
      );
  }
}

function Mouth({ expression }: { expression: Expression }) {
  const stroke = { stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' as const, fill: 'none' };
  switch (expression) {
    case 'happy':
      return <Path d="M84 152 Q100 172 116 152 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
    case 'calm':
      return <Path d="M90 154 Q100 162 110 154" {...stroke} />;
    case 'dizzy':
      return <Path d="M84 158 Q92 150 100 158 Q108 166 116 158" {...stroke} />;
    case 'sluggish':
      return <Ellipse cx={100} cy={160} rx={8} ry={10} fill={INK} />;
    case 'sleepy':
      return <Ellipse cx={100} cy={157} rx={5} ry={4} fill={INK} />;
    default:
      return null;
  }
}

function Extras({ expression }: { expression: Expression }) {
  switch (expression) {
    case 'dizzy':
      return (
        <G fill="#f2a600">
          <Path d="M40 60 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" />
          <Path d="M150 52 l3 7 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1z" />
        </G>
      );
    case 'sluggish':
      // Goutte de sueur + verre d'eau imaginaire : il a soif.
      return <Path d="M160 95 Q168 108 160 114 Q152 108 160 95 Z" fill="#7cc4f2" />;
    case 'sleepy':
      return (
        <G>
          <SvgText x={140} y={60} fontSize={26} fontWeight="bold" fill={INK}>Z</SvgText>
          <SvgText x={163} y={40} fontSize={18} fontWeight="bold" fill={INK}>z</SvgText>
        </G>
      );
    default:
      return null;
  }
}

/** Un œuf (avant la première donnée). */
function Egg() {
  return (
    <G>
      <Ellipse cx={100} cy={130} rx={58} ry={72} fill="#fff4e6" stroke={INK} strokeWidth={4} />
      <Path d="M58 128 l14 -10 12 12 14 -12 12 12 14 -12 14 10" stroke={INK} strokeWidth={4} fill="none" strokeLinejoin="round" />
      <Circle cx={80} cy={160} r={8} fill={BODY} />
      <Circle cx={120} cy={95} r={6} fill={BODY} />
    </G>
  );
}

/** Glouki d'origine : goutte lisse en SVG. */
export function ClassicArt({ expression, size }: { expression: Expression; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 215">
      <Ellipse cx={100} cy={208} rx={55} ry={6} fill="#000" opacity={0.08} />
      {expression === 'egg' ? (
        <Egg />
      ) : (
        <G>
          {/* Corps en forme de goutte */}
          <Path d="M100 22 C128 62 168 96 168 136 A68 68 0 0 1 32 136 C32 96 72 62 100 22 Z" fill={BODY} stroke={INK} strokeWidth={4} />
          <Path d="M52 150 A50 50 0 0 0 100 196" stroke={BODY_SHADE} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Ellipse cx={78} cy={84} rx={7} ry={12} fill="#fff" opacity={0.6} transform="rotate(30 78 84)" />
          <Ellipse cx={58} cy={146} rx={10} ry={6} fill={CHEEK} opacity={0.7} />
          <Ellipse cx={142} cy={146} rx={10} ry={6} fill={CHEEK} opacity={0.7} />
          <Eyes expression={expression} />
          <Mouth expression={expression} />
          <Extras expression={expression} />
        </G>
      )}
    </Svg>
  );
}
