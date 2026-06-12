import type { SxProps, Theme } from '@mui/material';

export const betGridStyles = {
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1.5,
  },
  filterRail: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
    position: 'sticky',
    top: 0,
    zIndex: 2,
    py: 1,
  },
  filterChip: {
    borderRadius: 2,
    fontWeight: 600,
    '& .MuiChip-icon': { fontSize: 16 },
  },
  grid: {
    display: 'grid',
    gap: 2,
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, 1fr)',
      lg: 'repeat(3, 1fr)',
    },
  },
} satisfies Record<string, SxProps<Theme>>;
