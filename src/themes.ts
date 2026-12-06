import { createContext, useContext } from 'react';
import type { TextStyle, ViewStyle } from 'react-native';
import type { Expression } from './game/petEngine';

export type StyleId = 'classic' | 'lcd' | 'cozy' | 'riso' | 'lowpoly' | 'voxel';
export type FontRole = 'title' | 'body' | 'strong' | 'num';
export type BarKind = 'smooth' | 'blocks' | 'hearts' | 'riso' | 'facets' | 'voxel';

export interface Theme {
  id: StyleId;
  label: string;
  description: string;
  statusBar: 'light' | 'dark';
  c: {
    bg: string;
    /** Texte posé directement sur le fond (en-tête). */
    onBg: string;
    onBgDim: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    text: string;
    textDim: string;
    accent: string;
    series: string;
    band: string;
    grid: string;
    bubble: string;
    bubbleText: string;
    // Couleurs d'état : toujours accompagnées d'une icône et d'un libellé.
    good: string;
    warning: string;
    serious: string;
    critical: string;
  };
  /** Familles de polices (absentes = police système avec graisse). */
  fonts: Partial<Record<FontRole, string>>;
  scale: number;
  numScale: number;
  radius: number;
  borderWidth: number;
  shadow?: string;
  upper: boolean;
  bar: BarKind;
  button: { bg: string; text: string; border: string; shadow?: string; radius: number };
  /** Barre « Câlin · Carnet · Réglages » en bas de l'écran. */
  actionBar: boolean;
  /** Animation par à-coups (pixel) ou fluide. */
  steps: boolean;
  scene: { height: number; petSize: number; petBottom: number };
}

export const CLASSIC_SCENE_BG: Record<Expression, string> = {
  happy: '#fff1e8',
  calm: '#f6f1ea',
  dizzy: '#f3eefb',
  sluggish: '#fdf3e1',
  sleepy: '#e9edf6',
  egg: '#f6f1ea',
};

const STATUS = { good: '#0aac23', warning: '#fbb315', serious: '#f18a59', critical: '#dc3c3d' };

export const THEMES: Record<StyleId, Theme> = {
  classic: {
    id: 'classic',
    label: 'Classique',
    description: 'Le style d’origine, tout doux.',
    statusBar: 'dark',
    c: {
      bg: '#fdf7f2',
      onBg: '#191919',
      onBgDim: '#666666',
      surface: '#ffffff',
      surfaceAlt: '#f7f3ef',
      border: '#e3e3e3',
      text: '#191919',
      textDim: '#666666',
      accent: '#e0457b',
      series: '#257de0',
      band: '#eef6ef',
      grid: '#e3e3e3',
      bubble: '#ffffff',
      bubbleText: '#191919',
      ...STATUS,
    },
    fonts: {},
    scale: 1,
    numScale: 1,
    radius: 20,
    borderWidth: 0,
    upper: false,
    bar: 'smooth',
    button: { bg: '#e0457b', text: '#ffffff', border: '#e0457b', radius: 14 },
    actionBar: false,
    steps: false,
    scene: { height: 0, petSize: 220, petBottom: 0 },
  },
  lcd: {
    id: 'lcd',
    label: 'A · Écran LCD',
    description: 'Console de poche des années 90, 4 tons de vert.',
    statusBar: 'light',
    c: {
      bg: '#2a2f2b',
      onBg: '#d5e0bd',
      onBgDim: '#9fb08a',
      surface: '#b7c79a',
      surfaceAlt: '#a9bb8c',
      border: '#1f2d22',
      text: '#1f2d22',
      textDim: '#3f573d',
      accent: '#8a3b3b',
      series: '#1f2d22',
      band: '#a3b68a',
      grid: '#8fa576',
      bubble: '#1f2d22',
      bubbleText: '#d5e0bd',
      good: '#2f5a2c',
      warning: '#7a5d12',
      serious: '#7a3f1f',
      critical: '#8a3b3b',
    },
    fonts: { title: 'VT323', body: 'VT323', strong: 'VT323', num: 'VT323' },
    scale: 1.3,
    numScale: 1.3,
    radius: 4,
    borderWidth: 3,
    upper: true,
    bar: 'blocks',
    button: { bg: '#8a3b3b', text: '#efe6cf', border: '#5e2525', shadow: '0px 3px 0px #1a1d1b', radius: 999 },
    actionBar: true,
    steps: true,
    scene: { height: 270, petSize: 210, petBottom: 26 },
  },
  cozy: {
    id: 'cozy',
    label: 'B · Pixel cosy',
    description: 'Petit jeu indé : paysage en pixels et cœurs.',
    statusBar: 'dark',
    c: {
      bg: '#fdf0d5',
      onBg: '#3b2140',
      onBgDim: '#6b4f73',
      surface: '#fff3e0',
      surfaceAlt: '#ffe6c7',
      border: '#3b2140',
      text: '#3b2140',
      textDim: '#6b4f73',
      accent: '#ffb347',
      series: '#3b2140',
      band: '#d9f0c8',
      grid: '#e7c9a3',
      bubble: '#3b2140',
      bubbleText: '#fff3e0',
      good: '#4f8f41',
      warning: '#d9961a',
      serious: '#d9653a',
      critical: '#c8323c',
    },
    fonts: { title: 'Silkscreen', body: 'PixelifySans', strong: 'PixelifySans600', num: 'Silkscreen' },
    scale: 1.05,
    numScale: 1,
    radius: 0,
    borderWidth: 3,
    shadow: '4px 4px 0px #e7c9a3',
    upper: false,
    bar: 'hearts',
    button: { bg: '#ffb347', text: '#3b2140', border: '#3b2140', shadow: '3px 3px 0px #e08a1e', radius: 0 },
    actionBar: true,
    steps: true,
    scene: { height: 280, petSize: 200, petBottom: 40 },
  },
  riso: {
    id: 'riso',
    label: 'C · Risographie',
    description: 'Affiche imprimée : deux encres, papier crème.',
    statusBar: 'dark',
    c: {
      bg: '#f3eee4',
      onBg: '#0067a6',
      onBgDim: '#4d7fb0',
      surface: '#f8f4ec',
      surfaceAlt: '#fde3f1',
      border: '#0078bf',
      text: '#0067a6',
      textDim: '#4d7fb0',
      accent: '#ff48b0',
      series: '#0078bf',
      band: '#ffd6ec',
      grid: '#b9cde0',
      bubble: '#ff48b0',
      bubbleText: '#ffffff',
      good: '#0078bf',
      warning: '#c77a00',
      serious: '#e0398f',
      critical: '#c2185b',
    },
    fonts: { title: 'BagelFatOne', body: 'DMMono', strong: 'DMMono500', num: 'BagelFatOne' },
    scale: 0.95,
    numScale: 1.15,
    radius: 0,
    borderWidth: 2,
    shadow: '4px 4px 0px rgba(255,72,176,0.55)',
    upper: true,
    bar: 'riso',
    button: { bg: '#f3eee4', text: '#0078bf', border: '#0078bf', shadow: '3px 3px 0px #ff48b0', radius: 999 },
    actionBar: true,
    steps: false,
    scene: { height: 290, petSize: 220, petBottom: 18 },
  },
  lowpoly: {
    id: 'lowpoly',
    label: 'E · 3D low-poly',
    description: 'Créature en facettes sur son île flottante.',
    statusBar: 'dark',
    c: {
      bg: '#f6eadf',
      onBg: '#4a3b52',
      onBgDim: '#7d6c86',
      surface: '#ffffff',
      surfaceAlt: '#fff7ec',
      border: '#eadfe8',
      text: '#4a3b52',
      textDim: '#7d6c86',
      accent: '#ff7a9c',
      series: '#e0577c',
      band: '#e3f3cf',
      grid: '#eadfe8',
      bubble: '#ffffff',
      bubbleText: '#4a3b52',
      good: '#4f9e3a',
      warning: '#e09a1a',
      serious: '#e06a3a',
      critical: '#d0344a',
    },
    fonts: { title: 'Fredoka700', body: 'Fredoka', strong: 'Fredoka600', num: 'Fredoka700' },
    scale: 1,
    numScale: 1.05,
    radius: 12,
    borderWidth: 0,
    shadow: '0px 3px 0px #e6d3c4',
    upper: false,
    bar: 'facets',
    button: { bg: '#ff7a9c', text: '#ffffff', border: '#ff7a9c', shadow: '0px 4px 0px #d9587a', radius: 12 },
    actionBar: true,
    steps: false,
    scene: { height: 290, petSize: 176, petBottom: 52 },
  },
  voxel: {
    id: 'voxel',
    label: 'F · Voxel 3D',
    description: 'Glouki en cubes, comme un jouet.',
    statusBar: 'dark',
    c: {
      bg: '#ede6f7',
      onBg: '#2b2140',
      onBgDim: '#6b5f86',
      surface: '#ffffff',
      surfaceAlt: '#f6f1fc',
      border: '#2b2140',
      text: '#2b2140',
      textDim: '#6b5f86',
      accent: '#ffd166',
      series: '#7a5fb0',
      band: '#dff3d3',
      grid: '#d8cfe8',
      bubble: '#ffffff',
      bubbleText: '#2b2140',
      good: '#3f8a2c',
      warning: '#c98a00',
      serious: '#d9653a',
      critical: '#c8323c',
    },
    fonts: { title: 'PressStart2P', body: 'PixelifySans', strong: 'PixelifySans600', num: 'PressStart2P' },
    scale: 1.05,
    numScale: 0.72,
    radius: 0,
    borderWidth: 3,
    shadow: '5px 5px 0px #c9b9e6',
    upper: false,
    bar: 'voxel',
    button: { bg: '#ffd166', text: '#2b2140', border: '#2b2140', shadow: '5px 5px 0px #e09a1a', radius: 0 },
    actionBar: true,
    steps: true,
    scene: { height: 280, petSize: 170, petBottom: 0 },
  },
};

export const STYLE_ORDER: StyleId[] = ['classic', 'lcd', 'cozy', 'riso', 'lowpoly', 'voxel'];

export const isStyleId = (v: unknown): v is StyleId => typeof v === 'string' && v in THEMES;

const ThemeContext = createContext<Theme>(THEMES.classic);
export const ThemeProvider = ThemeContext.Provider;
export const useTheme = () => useContext(ThemeContext);

const WEIGHT: Record<FontRole, TextStyle['fontWeight']> = { title: '800', body: '400', strong: '700', num: '800' };

/** Style de texte pour un rôle donné, à la bonne taille pour la police du thème. */
export function font(t: Theme, role: FontRole, size: number): TextStyle {
  const family = t.fonts[role];
  const fontSize = Math.round(size * (role === 'num' ? t.numScale : t.scale) * 10) / 10;
  return family ? { fontFamily: family, fontSize } : { fontSize, fontWeight: WEIGHT[role] };
}

/** Petit libellé (en capitales dans les styles qui s'y prêtent). */
export function label(t: Theme, size: number): TextStyle {
  return { ...font(t, 'strong', size), color: t.c.textDim, textTransform: t.upper ? 'uppercase' : 'none', letterSpacing: t.upper ? 0.5 : 0 };
}

export function card(t: Theme): ViewStyle {
  return {
    backgroundColor: t.c.surface,
    borderRadius: t.radius,
    borderWidth: t.borderWidth,
    borderColor: t.c.border,
    padding: 16,
    marginBottom: 14,
    ...(t.shadow ? { boxShadow: t.shadow } : null),
  };
}

export function buttonBox(t: Theme): ViewStyle {
  const b = t.button;
  return {
    backgroundColor: b.bg,
    borderRadius: b.radius,
    borderWidth: t.id === 'lowpoly' ? 0 : 2,
    borderColor: b.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 12,
    ...(b.shadow ? { boxShadow: b.shadow } : null),
  };
}

export function buttonText(t: Theme): TextStyle {
  return { ...font(t, 'strong', 15), color: t.button.text, textTransform: t.upper ? 'uppercase' : 'none' };
}

/** Carte d'option sélectionnable (réglages, accueil). */
export function optionBox(t: Theme, selected: boolean): ViewStyle {
  return {
    backgroundColor: selected ? t.c.surfaceAlt : t.c.surface,
    borderRadius: Math.min(12, t.radius),
    padding: 14,
    marginBottom: 8,
    borderWidth: Math.max(2, t.borderWidth),
    borderColor: selected ? (t.id === 'cozy' || t.id === 'lcd' || t.id === 'voxel' ? t.c.border : t.c.accent) : t.borderWidth ? t.c.grid : 'transparent',
  };
}
