import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { BetCategory, BetPrediction } from '@/types/prediction';
import { BetCard } from './BetCard';
import { categoryMeta, categoryOrder } from './categoryMeta';
import { betGridStyles as sx } from './BetGrid.styles';

interface BetGridProps {
  bets: BetPrediction[];
}

type Filter = BetCategory | 'all';

/** Risk-sorted grid of bet cards with a category filter rail. */
export function BetGrid({ bets }: BetGridProps) {
  const [filter, setFilter] = useState<Filter>('all');

  // Only show category chips that actually have bets.
  const presentCategories = useMemo(() => {
    const set = new Set(bets.map((b) => b.category));
    return categoryOrder.filter((c) => set.has(c));
  }, [bets]);

  const counts = useMemo(() => {
    const map = new Map<Filter, number>();
    map.set('all', bets.length);
    for (const b of bets) map.set(b.category, (map.get(b.category) ?? 0) + 1);
    return map;
  }, [bets]);

  const visible = filter === 'all' ? bets : bets.filter((b) => b.category === filter);

  return (
    <Stack spacing={2.5}>
      <Box sx={sx.headerRow}>
        <Box>
          <Typography variant="h5">Predicted Markets</Typography>
          <Typography variant="body2" color="text.secondary">
            {bets.length} markets · sorted from safest to riskiest
          </Typography>
        </Box>
      </Box>

      <Box sx={sx.filterRail}>
        <Chip
          label={`All · ${counts.get('all') ?? 0}`}
          onClick={() => setFilter('all')}
          color={filter === 'all' ? 'primary' : 'default'}
          variant={filter === 'all' ? 'filled' : 'outlined'}
          sx={sx.filterChip}
        />
        {presentCategories.map((c) => (
          <Chip
            key={c}
            icon={categoryMeta[c].icon as React.ReactElement}
            label={`${categoryMeta[c].label} · ${counts.get(c) ?? 0}`}
            onClick={() => setFilter(c)}
            color={filter === c ? 'primary' : 'default'}
            variant={filter === c ? 'filled' : 'outlined'}
            sx={sx.filterChip}
          />
        ))}
      </Box>

      <Box sx={sx.grid}>
        {visible.map((bet) => (
          <BetCard key={bet.key} bet={bet} />
        ))}
      </Box>
    </Stack>
  );
}
