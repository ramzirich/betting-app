import type { SxProps, Theme } from '@mui/material';

export const matchFormStyles = {
  root: {
    p: { xs: 2.5, md: 3 },
    borderRadius: 4,
    position: { md: 'sticky' },
    top: { md: 24 },
    backdropFilter: 'blur(6px)',
    background: (theme) =>
      theme.palette.mode === 'dark'
        ? 'linear-gradient(180deg, rgba(20,20,31,0.92), rgba(14,14,22,0.92))'
        : 'linear-gradient(180deg, #ffffff, #faf8ff)',
  },
  header: {
    mb: 2.5,
  },
  sportIcon: {
    fontSize: 18,
    mr: 1,
  },
  soon: {
    ml: 'auto',
    pl: 1,
    color: 'text.disabled',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  teamsRow: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'start',
    gap: 1,
  },
  swapBtn: {
    mt: 1,
    border: '1px solid',
    borderColor: 'divider',
    color: 'primary.main',
    '&:hover': {
      borderColor: 'primary.main',
      background: (theme) =>
        theme.palette.mode === 'dark' ? 'rgba(176,38,255,0.12)' : 'rgba(124,31,214,0.08)',
    },
  },
  divider: {
    borderColor: 'divider',
  },
} satisfies Record<string, SxProps<Theme>>;
