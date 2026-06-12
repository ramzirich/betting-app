import type { SxProps, Theme } from '@mui/material';

const dotBase = {
  display: 'grid',
  placeItems: 'center',
  color: '#0a0a0f',
  fontWeight: 800,
  flexShrink: 0,
};

export const teamFormStyles = {
  root: {
    p: 2.5,
    borderRadius: 3,
    height: '100%',
  },
  header: {
    mb: 2,
  },
  flag: {
    fontSize: 32,
    lineHeight: 1,
  },
  formStrip: {
    ml: 'auto',
    display: { xs: 'none', sm: 'flex' },
    gap: 0.5,
  },
  formDot: {
    ...dotBase,
    width: 22,
    height: 22,
    borderRadius: 1,
    fontSize: 11,
  },
  list: {
    gap: 0.5,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    py: 1,
    borderTop: '1px solid',
    borderColor: 'divider',
  },
  rowDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    flexShrink: 0,
  },
  fixture: {
    fontWeight: 600,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  score: {
    fontWeight: 700,
    color: 'text.primary',
    textAlign: 'right',
    maxWidth: 140,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
} satisfies Record<string, SxProps<Theme>>;
