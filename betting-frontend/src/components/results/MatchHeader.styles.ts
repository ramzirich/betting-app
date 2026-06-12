import type { SxProps, Theme } from '@mui/material';

export const matchHeaderStyles = {
  root: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 4,
    p: { xs: 3, md: 4 },
    background: (theme) =>
      theme.palette.mode === 'dark'
        ? 'linear-gradient(135deg, rgba(123,44,191,0.35), rgba(20,20,31,0.6))'
        : 'linear-gradient(135deg, rgba(124,31,214,0.12), rgba(255,255,255,0.6))',
  },
  glow: {
    position: 'absolute',
    top: -120,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 420,
    height: 420,
    borderRadius: '50%',
    background:
      'radial-gradient(circle, rgba(176,38,255,0.45) 0%, rgba(176,38,255,0) 65%)',
    pointerEvents: 'none',
  },
  content: {
    position: 'relative',
  },
  metaChip: {
    bgcolor: (theme) =>
      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
    fontWeight: 600,
  },
  modelChip: {
    fontWeight: 700,
  },
  matchup: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    gap: { xs: 1.5, sm: 3 },
  },
  flag: {
    fontSize: { xs: 52, sm: 68 },
    lineHeight: 1,
    filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.35))',
  },
  teamName: {
    fontWeight: 700,
  },
  vs: {
    display: 'grid',
    placeItems: 'center',
    width: { xs: 44, sm: 56 },
    height: { xs: 44, sm: 56 },
    borderRadius: '50%',
    border: '2px solid',
    borderColor: 'primary.main',
    boxShadow: '0 0 24px -6px rgba(176,38,255,0.8)',
  },
  vsText: {
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: 700,
    color: 'primary.main',
    letterSpacing: '0.04em',
  },
} satisfies Record<string, SxProps<Theme>>;
