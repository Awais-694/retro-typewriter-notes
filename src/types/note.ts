export type PaperThemeId =
  | 'pastel-pink'
  | 'vintage-cream'
  | 'sage-mint'
  | 'matte-charcoal';

export type FontId = 'courier-prime' | 'special-elite' | 'ibm-plex-mono';

export interface Note {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  theme: PaperThemeId;
  font: FontId;
  updatedAt: string; // ISO-timestamp
}

export interface PaperThemeConfig {
  id: PaperThemeId;
  label: string;
  bg: string;
  ink: string;
  mutedInk: string;
  divider: string;
  carriageBg: string;
  carriageDot: string;
  toolbarBg: string;
  toolbarBorder: string;
  isDark: boolean;
}

export const MAX_CHARS = 3000;
export const STORAGE_KEY = 'retro_typewriter_notes';

export const THEME_ORDER: PaperThemeId[] = [
  'pastel-pink',
  'vintage-cream',
  'sage-mint',
  'matte-charcoal',
];

export const THEMES: Record<PaperThemeId, PaperThemeConfig> = {
  'pastel-pink': {
    id: 'pastel-pink',
    label: 'Pastel Pink',
    bg: '#E8C5D0',
    ink: '#241B1F',
    mutedInk: 'rgba(36, 27, 31, 0.52)',
    divider: 'rgba(36, 27, 31, 0.12)',
    carriageBg: '#E8C5D0',
    carriageDot: '#2B2226',
    toolbarBg: 'rgba(255, 245, 248, 0.62)',
    toolbarBorder: 'rgba(36, 27, 31, 0.12)',
    isDark: false,
  },
  'vintage-cream': {
    id: 'vintage-cream',
    label: 'Vintage Cream',
    bg: '#F4ECD8',
    ink: '#26211A',
    mutedInk: 'rgba(38, 33, 26, 0.52)',
    divider: 'rgba(38, 33, 26, 0.12)',
    carriageBg: '#F4ECD8',
    carriageDot: '#2B251D',
    toolbarBg: 'rgba(255, 252, 242, 0.68)',
    toolbarBorder: 'rgba(38, 33, 26, 0.12)',
    isDark: false,
  },
  'sage-mint': {
    id: 'sage-mint',
    label: 'Sage Mint',
    bg: '#CFE0D6',
    ink: '#1A2620',
    mutedInk: 'rgba(26, 38, 32, 0.52)',
    divider: 'rgba(26, 38, 32, 0.12)',
    carriageBg: '#CFE0D6',
    carriageDot: '#1F2D26',
    toolbarBg: 'rgba(244, 252, 247, 0.62)',
    toolbarBorder: 'rgba(26, 38, 32, 0.12)',
    isDark: false,
  },
  'matte-charcoal': {
    id: 'matte-charcoal',
    label: 'Matte Charcoal',
    bg: '#262626',
    ink: '#EAE6DF',
    mutedInk: 'rgba(234, 230, 223, 0.5)',
    divider: 'rgba(234, 230, 223, 0.12)',
    carriageBg: '#2E2E30',
    carriageDot: '#D8D4CD',
    toolbarBg: 'rgba(20, 20, 22, 0.72)',
    toolbarBorder: 'rgba(255, 255, 255, 0.12)',
    isDark: true,
  },
};

export const FONT_ORDER: FontId[] = [
  'courier-prime',
  'special-elite',
  'ibm-plex-mono',
];

export const FONTS: Record<FontId, { id: FontId; label: string; className: string }> = {
  'courier-prime': {
    id: 'courier-prime',
    label: 'Courier Prime',
    className: 'font-courier-prime',
  },
  'special-elite': {
    id: 'special-elite',
    label: 'Special Elite',
    className: 'font-special-elite',
  },
  'ibm-plex-mono': {
    id: 'ibm-plex-mono',
    label: 'IBM Plex Mono',
    className: 'font-ibm-plex-mono',
  },
};
