import type { SxProps, Theme } from '@mui/material';

export const modelSelectorStyles = {
  sectionLabel: {
    color: 'text.secondary',
    letterSpacing: '0.12em',
    fontWeight: 700,
  },
  toggleGroup: {
    gap: 1,
    '& .MuiToggleButtonGroup-grouped': {
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: '12px !important',
    },
  },
  toggle: {
    gap: 1,
    py: 1.25,
    fontWeight: 600,
    textTransform: 'none',
    '&.Mui-selected': {
      borderColor: 'primary.main',
      background: (theme) =>
        theme.palette.mode === 'dark'
          ? 'rgba(176,38,255,0.16)'
          : 'rgba(124,31,214,0.10)',
      color: 'primary.main',
      '&:hover': {
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'rgba(176,38,255,0.24)'
            : 'rgba(124,31,214,0.16)',
      },
    },
  },
  toggleIcon: {
    fontSize: 18,
    lineHeight: 1,
  },
  tierChip: {
    height: 18,
    fontSize: 10,
    ml: 0.5,
  },
} satisfies Record<string, SxProps<Theme>>;
