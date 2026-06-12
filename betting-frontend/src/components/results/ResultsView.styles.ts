import type { SxProps, Theme } from '@mui/material';

export const resultsViewStyles = {
  sectionTitle: {
    mb: 2,
  },
  formGrid: {
    display: 'grid',
    gap: 2,
    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
  },
} satisfies Record<string, SxProps<Theme>>;
