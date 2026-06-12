import { createTheme, type Theme } from '@mui/material/styles';
import { darkPalette, lightPalette } from './palette';

export type ColorMode = 'dark' | 'light';

const sharedTypography = {
  fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
  h1: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
  h2: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
  h3: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600, letterSpacing: '-0.01em' },
  h4: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 },
  h5: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 },
  h6: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 },
  button: { textTransform: 'none' as const, fontWeight: 600 },
} as const;

/** Build a fully-configured theme for the requested colour mode. */
export function buildTheme(mode: ColorMode): Theme {
  const isDark = mode === 'dark';

  return createTheme({
    palette: isDark ? darkPalette : lightPalette,
    shape: { borderRadius: 14 },
    typography: sharedTypography,
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            minHeight: '100vh',
            backgroundImage: isDark
              ? 'radial-gradient(1200px 600px at 15% -10%, rgba(176,38,255,0.18), transparent 60%), radial-gradient(900px 500px at 100% 0%, rgba(123,44,191,0.16), transparent 55%)'
              : 'radial-gradient(1100px 600px at 12% -10%, rgba(124,31,214,0.10), transparent 60%), radial-gradient(900px 500px at 100% 0%, rgba(15,181,201,0.08), transparent 55%)',
            backgroundAttachment: 'fixed',
          },
          '*::-webkit-scrollbar': { width: 10, height: 10 },
          '*::-webkit-scrollbar-thumb': {
            borderRadius: 8,
            background: isDark ? 'rgba(176,38,255,0.35)' : 'rgba(124,31,214,0.30)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${isDark ? 'rgba(176,38,255,0.14)' : 'rgba(124,31,214,0.12)'}`,
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 12, paddingInline: 20, paddingBlock: 10 },
          containedPrimary: {
            background: 'linear-gradient(135deg, #b026ff 0%, #7b2cbf 100%)',
            boxShadow: '0 8px 24px -8px rgba(176,38,255,0.7)',
            '&:hover': {
              background: 'linear-gradient(135deg, #c77dff 0%, #8f33d6 100%)',
              boxShadow: '0 10px 30px -8px rgba(176,38,255,0.85)',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600 } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 2 },
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { fontSize: 12, borderRadius: 8, padding: '8px 12px' },
        },
      },
    },
  });
}
