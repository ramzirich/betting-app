import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material/styles';

/**
 * Styles for BetCard. Several builders take the risk `color` so the card
 * tints itself to its risk level. Keeping them here keeps the component lean.
 */
export const betCardStyles = {
  card: (color: string): SxProps<Theme> => ({
    position: 'relative',
    height: '100%',
    borderRadius: 3,
    overflow: 'hidden',
    borderColor: alpha(color, 0.25),
    transition: 'transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      borderColor: alpha(color, 0.55),
      boxShadow: `0 18px 40px -22px ${alpha(color, 0.9)}`,
    },
  }),
  accent: (color: string): SxProps<Theme> => ({
    position: 'absolute',
    insetInlineStart: 0,
    top: 0,
    bottom: 0,
    width: 4,
    background: `linear-gradient(180deg, ${color}, ${alpha(color, 0.2)})`,
  }),
  body: {
    p: 2.5,
    pl: 2.75,
    height: '100%',
  },
  topRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 1.5,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    height: 24,
    borderColor: 'divider',
    color: 'text.secondary',
    '& .MuiChip-icon': { color: 'text.secondary', fontSize: 16 },
  },
  title: {
    fontWeight: 700,
    lineHeight: 1.25,
  },
  pickBadge: (color: string): SxProps<Theme> => ({
    px: 1.5,
    py: 1,
    borderRadius: 2,
    fontWeight: 700,
    fontSize: 12,
    color,
    border: `1px solid ${alpha(color, 0.4)}`,
    bgcolor: alpha(color, 0.12),
    whiteSpace: 'nowrap',
  }),
  pickText: {
    fontWeight: 600,
    color: 'text.primary',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 1,
  },
  oddsPill: {
    display: 'inline-flex',
    alignItems: 'baseline',
    gap: 0.75,
    px: 1.25,
    py: 0.5,
    borderRadius: 1.5,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: (theme: Theme) =>
      theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
  },
  oddsLabel: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.1em',
    color: 'text.secondary',
  },
  oddsValue: {
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: 700,
    fontSize: 15,
    color: 'text.primary',
  },
  verifiedChip: {
    height: 24,
    '& .MuiChip-icon': { ml: 0.5 },
  },
  description: {
    color: 'text.secondary',
    lineHeight: 1.6,
  },
} satisfies Record<string, unknown>;
