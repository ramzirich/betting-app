import type { PaletteOptions } from '@mui/material';

/**
 * Brand colour tokens shared across both colour modes.
 * Neon purple is the signature accent; everything else is tuned around it.
 */
export const brand = {
  neon: '#b026ff', // signature neon purple
  neonBright: '#c77dff', // hover / glow highlight
  neonDeep: '#7b2cbf', // pressed / gradient end
  // Risk scale — green (safe) → amber → red (risky)
  risk: {
    low: '#22e08a',
    mediumLow: '#9be84b',
    medium: '#f5c542',
    mediumHigh: '#ff8c42',
    high: '#ff4d6d',
  },
  // Light-mode supporting accent that "suits" purple: a cyan/teal counterpoint
  accentLight: '#0fb5c9',
} as const;

export const darkPalette: PaletteOptions = {
  mode: 'dark',
  primary: {
    main: brand.neon,
    light: brand.neonBright,
    dark: brand.neonDeep,
    contrastText: '#ffffff',
  },
  secondary: {
    main: brand.neonBright,
    contrastText: '#0a0a0f',
  },
  background: {
    default: '#0a0a0f', // near-black canvas
    paper: '#14141f', // raised surfaces
  },
  text: {
    primary: '#f4f2ff',
    secondary: '#a39fb8',
    disabled: '#6c6885',
  },
  divider: 'rgba(176, 38, 255, 0.16)',
  success: { main: brand.risk.low },
  warning: { main: brand.risk.medium },
  error: { main: brand.risk.high },
};

export const lightPalette: PaletteOptions = {
  mode: 'light',
  primary: {
    main: '#7c1fd6', // deeper purple for contrast on white
    light: brand.neon,
    dark: brand.neonDeep,
    contrastText: '#ffffff',
  },
  secondary: {
    main: brand.accentLight, // teal counterpoint
    contrastText: '#ffffff',
  },
  background: {
    default: '#f6f4fb', // soft white
    paper: '#ffffff',
  },
  text: {
    primary: '#1a1330',
    secondary: '#5b5470',
    disabled: '#9b95ad',
  },
  divider: 'rgba(124, 31, 214, 0.16)',
  success: { main: '#12b574' },
  warning: { main: '#e0a200' },
  error: { main: '#e23b59' },
};
