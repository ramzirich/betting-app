import type { SxProps, Theme } from '@mui/material';

export const appHeaderStyles = {
  bar: {
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid',
    borderColor: 'divider',
    background: (theme) =>
      theme.palette.mode === 'dark' ? 'rgba(10,10,15,0.72)' : 'rgba(246,244,251,0.8)',
  },
  toolbar: {
    maxWidth: 1280,
    width: '100%',
    mx: 'auto',
    gap: 2,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 2,
    display: 'grid',
    placeItems: 'center',
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: 700,
    fontSize: 22,
    color: '#fff',
    background: 'linear-gradient(135deg, #b026ff, #7b2cbf)',
    boxShadow: '0 8px 22px -8px rgba(176,38,255,0.9)',
  },
  title: {
    fontWeight: 700,
    lineHeight: 1.1,
  },
  beta: {
    height: 22,
    fontWeight: 700,
  },
  toggle: {
    border: '1px solid',
    borderColor: 'divider',
    color: 'primary.main',
    '&:hover': {
      borderColor: 'primary.main',
      background: (theme) =>
        theme.palette.mode === 'dark' ? 'rgba(176,38,255,0.12)' : 'rgba(124,31,214,0.08)',
    },
  },
} satisfies Record<string, SxProps<Theme>>;
