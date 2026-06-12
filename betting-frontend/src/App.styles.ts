import type { SxProps, Theme } from '@mui/material';

export const appStyles = {
  main: {
    maxWidth: 1280,
    width: '100%',
    mx: 'auto',
    px: { xs: 2, md: 3 },
    py: { xs: 3, md: 4 },
  },
  layout: {
    display: 'grid',
    gap: { xs: 3, lg: 4 },
    alignItems: 'start',
    gridTemplateColumns: { xs: '1fr', lg: 'minmax(340px, 380px) 1fr' },
  },
  formColumn: {
    minWidth: 0,
  },
  resultsColumn: {
    minWidth: 0,
  },
} satisfies Record<string, SxProps<Theme>>;
