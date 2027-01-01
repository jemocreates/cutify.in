export type ThemeMode = 'light' | 'dark';

export interface CutifyThemeTokens {
  bg: string;
  surface: string;
  surfaceSoft: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentActive: string;
  accentSoft: string;
  accentText: string;
  onAccent: string;
  hoverAccent: string;
  hoverBg: string;
  hoverBgStrong: string;
  hoverBorder: string;
  hoverText: string;
  hoverTextMuted: string;
  hoverIconBg: string;
  hoverIconText: string;
  activeBg: string;
  navyBtn: string;
  navyBtnHover: string;
  onNavyBtn: string;
  overlay: string;
  disabledBg: string;
  disabledText: string;
  successBg: string;
  successBorder: string;
  successText: string;
  warningBg: string;
  warningBorder: string;
  warningText: string;
  dangerBg: string;
  dangerBorder: string;
  dangerText: string;
}

/**
 * Single source of truth for Cutify's light and dark black & white theme palette.
 * Mirrors the CSS custom properties defined in src/index.css.
 */
export const CUTIFY_THEME: Record<ThemeMode, CutifyThemeTokens> = {
  light: {
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceSoft: '#F5F5F5',
    surfaceMuted: '#EBEBEB',
    border: '#E5E5E5',
    borderStrong: '#A3A3A3',
    text: '#0A0A0A',
    textMuted: '#525252',
    accent: '#0A0A0A',
    accentHover: '#262626',
    accentActive: '#404040',
    accentSoft: 'rgba(10, 10, 10, 0.08)',
    accentText: '#0A0A0A',
    onAccent: '#FFFFFF',
    hoverAccent: '#262626',
    hoverBg: 'rgba(0, 0, 0, 0.055)',
    hoverBgStrong: '#171717',
    hoverBorder: '#525252',
    hoverText: '#0A0A0A',
    hoverTextMuted: '#404040',
    hoverIconBg: 'rgba(0, 0, 0, 0.08)',
    hoverIconText: '#0A0A0A',
    activeBg: 'rgba(0, 0, 0, 0.11)',
    navyBtn: '#171717',
    navyBtnHover: '#262626',
    onNavyBtn: '#FFFFFF',
    overlay: 'rgba(0, 0, 0, 0.55)',
    disabledBg: '#F0F0F0',
    disabledText: '#8C8C8C',
    successBg: '#F5F5F5',
    successBorder: '#737373',
    successText: '#0A0A0A',
    warningBg: '#F5F5F5',
    warningBorder: '#525252',
    warningText: '#171717',
    dangerBg: '#F5F5F5',
    dangerBorder: '#262626',
    dangerText: '#0A0A0A',
  },
  dark: {
    bg: '#0A0A0A',
    surface: '#141414',
    surfaceSoft: '#1F1F1F',
    surfaceMuted: '#111111',
    border: '#2B2B2B',
    borderStrong: '#4A4A4A',
    text: '#FAFAFA',
    textMuted: '#A3A3A3',
    accent: '#FFFFFF',
    accentHover: '#E5E5E5',
    accentActive: '#D4D4D4',
    accentSoft: 'rgba(255, 255, 255, 0.12)',
    accentText: '#FFFFFF',
    onAccent: '#0A0A0A',
    hoverAccent: '#E5E5E5',
    hoverBg: 'rgba(255, 255, 255, 0.08)',
    hoverBgStrong: 'rgba(255, 255, 255, 0.14)',
    hoverBorder: '#A3A3A3',
    hoverText: '#FFFFFF',
    hoverTextMuted: '#D4D4D4',
    hoverIconBg: 'rgba(255, 255, 255, 0.14)',
    hoverIconText: '#FFFFFF',
    activeBg: 'rgba(255, 255, 255, 0.16)',
    navyBtn: '#262626',
    navyBtnHover: '#333333',
    onNavyBtn: '#FAFAFA',
    overlay: 'rgba(0, 0, 0, 0.78)',
    disabledBg: '#1A1A1A',
    disabledText: '#666666',
    successBg: 'rgba(255, 255, 255, 0.08)',
    successBorder: 'rgba(255, 255, 255, 0.32)',
    successText: '#FAFAFA',
    warningBg: 'rgba(255, 255, 255, 0.08)',
    warningBorder: 'rgba(255, 255, 255, 0.42)',
    warningText: '#FAFAFA',
    dangerBg: 'rgba(255, 255, 255, 0.10)',
    dangerBorder: 'rgba(255, 255, 255, 0.52)',
    dangerText: '#FFFFFF',
  },
};

const CSS_VAR_MAP: Record<keyof CutifyThemeTokens, string> = {
  bg: '--color-bg',
  surface: '--color-surface',
  surfaceSoft: '--color-surface-soft',
  surfaceMuted: '--color-surface-muted',
  border: '--color-border',
  borderStrong: '--color-border-strong',
  text: '--color-text',
  textMuted: '--color-text-muted',
  accent: '--color-accent',
  accentHover: '--color-accent-hover',
  accentActive: '--color-accent-active',
  accentSoft: '--color-accent-soft',
  accentText: '--color-accent-text',
  onAccent: '--color-on-accent',
  hoverAccent: '--color-hover-accent',
  hoverBg: '--color-hover-bg',
  hoverBgStrong: '--color-hover-bg-strong',
  hoverBorder: '--color-hover-border',
  hoverText: '--color-hover-text',
  hoverTextMuted: '--color-hover-text-muted',
  hoverIconBg: '--color-hover-icon-bg',
  hoverIconText: '--color-hover-icon-text',
  activeBg: '--color-active-bg',
  navyBtn: '--color-navy-btn',
  navyBtnHover: '--color-navy-btn-hover',
  onNavyBtn: '--color-on-navy-btn',
  overlay: '--color-overlay',
  disabledBg: '--color-disabled-bg',
  disabledText: '--color-disabled-text',
  successBg: '--color-success-bg',
  successBorder: '--color-success-border',
  successText: '--color-success-text',
  warningBg: '--color-warning-bg',
  warningBorder: '--color-warning-border',
  warningText: '--color-warning-text',
  dangerBg: '--color-danger-bg',
  dangerBorder: '--color-danger-border',
  dangerText: '--color-danger-text',
};

export function applyThemeTokens(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const tokens = CUTIFY_THEME[mode];
  root.classList.toggle('dark', mode === 'dark');
  for (const [key, cssVar] of Object.entries(CSS_VAR_MAP) as Array<[keyof CutifyThemeTokens, string]>) {
    root.style.setProperty(cssVar, tokens[key]);
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', tokens.accent);
  }
}
