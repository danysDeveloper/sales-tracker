/*
 * Tema visual de la aplicación: paleta, tipografía, espaciados y formato de importes.
 */
import { Platform, TextStyle } from 'react-native';
import type { Currency } from './db/types';

const sans = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
});

const colors = {
  canvas: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceMuted: '#F9FAFB',
  surfaceSunken: '#EEF0F3',
  ink: '#181A1F',
  inkSoft: '#3B414A',
  muted: '#6B7280',
  rule: '#E5E7EB',
  ruleStrong: '#D1D5DB',
  brand: '#F4C430',
  brandSoft: '#FFF7D6',
  positive: '#2E7D32',
  positiveSoft: '#E8F5E9',
  info: '#2563EB',
  infoSoft: '#EAF1FE',
  negative: '#D14343',
  negativeSoft: '#FDECEC',
  warning: '#B45309',
  warningSoft: '#FFF3E0',
  overlay: 'rgba(17, 19, 23, 0.45)',
  onInk: '#FFFFFF',
  onInkMuted: 'rgba(255, 255, 255, 0.70)',
  onInkFaint: 'rgba(255, 255, 255, 0.16)',
  focus: '#2563EB',

  // Alias de compatibilidad de la paleta.
  bg: '#F4F5F7',
  line: '#E5E7EB',
  forest: '#181A1F',
  forestDeep: '#181A1F',
  forestSoft: '#F9FAFB',
  accent: '#F4C430',
  accentSoft: '#FFF7D6',
  cream: '#FFFFFF',
  creamMuted: 'rgba(255, 255, 255, 0.70)',
  creamFaint: 'rgba(255, 255, 255, 0.16)',
  scrim: '#F1F3F5',
};

const figure = (fontSize: number, lineHeight: number, letterSpacing = 0): TextStyle => ({
  fontFamily: sans,
  fontSize,
  lineHeight,
  fontWeight: '700',
  letterSpacing,
  fontVariant: ['tabular-nums'],
});

export const theme = {
  colors,
  fonts: {
    sans,
    mono: sans,
    serif: sans,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 999,
  },
  space: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    '2xl': 32,
  },
  shadow: {
    card: '0 1px 2px rgba(16, 24, 40, 0.05), 0 4px 12px rgba(16, 24, 40, 0.06)',
    floating: '0 8px 24px rgba(16, 24, 40, 0.12)',
  },
  type: {
    micro: { fontFamily: sans, fontSize: 11, lineHeight: 14, fontWeight: '500' } as TextStyle,
    label: { fontFamily: sans, fontSize: 12, lineHeight: 16, fontWeight: '500' } as TextStyle,
    labelStrong: { fontFamily: sans, fontSize: 12, lineHeight: 16, fontWeight: '600' } as TextStyle,
    body: { fontFamily: sans, fontSize: 14, lineHeight: 21, fontWeight: '400' } as TextStyle,
    bodyStrong: { fontFamily: sans, fontSize: 14, lineHeight: 20, fontWeight: '600' } as TextStyle,
    section: { fontFamily: sans, fontSize: 15, lineHeight: 20, fontWeight: '600' } as TextStyle,
    cardTitle: {
      fontFamily: sans,
      fontSize: 17,
      lineHeight: 22,
      fontWeight: '600',
      letterSpacing: -0.2,
    } as TextStyle,
    screenTitle: {
      fontFamily: sans,
      fontSize: 26,
      lineHeight: 32,
      fontWeight: '700',
      letterSpacing: -0.5,
    } as TextStyle,
    plateTitle: {
      fontFamily: sans,
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '600',
      letterSpacing: -0.3,
    } as TextStyle,
    figureLg: figure(34, 40, -0.6),
    figure: figure(20, 26, -0.3),
    figureMd: figure(16, 22, -0.2),
    figureSm: figure(14, 20, -0.1),
  },
  focusRing: {
    outlineColor: colors.focus,
    outlineStyle: 'solid' as const,
    outlineWidth: 2,
    outlineOffset: 2,
  },
  focusRingInset: {
    outlineColor: colors.focus,
    outlineStyle: 'solid' as const,
    outlineWidth: 2,
    outlineOffset: -2,
  },
  focusRingOnInk: {
    outlineColor: colors.brand,
    outlineStyle: 'solid' as const,
    outlineWidth: 2,
    outlineOffset: 2,
  },
};

export function amount(value: number): string {
  return '$' + Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function money(value: number, currency: Currency): string {
  return `${amount(value)} ${currency}`;
}

export function shortMoney(value: number): string {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(2).replace('.', ',') + 'M';
  }
  if (value >= 1000) {
    return Math.round(value / 1000) + 'k';
  }
  return String(Math.round(value));
}
