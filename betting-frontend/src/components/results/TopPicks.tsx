import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import type { BetPrediction } from '@/types/prediction';
import { riskMeta } from '@/utils/riskColors';
import { alpha } from '@mui/material/styles';

interface TopPicksProps {
  bets: BetPrediction[];
  count?: number;
}

/** Highlights the safest markets (lowest risk) as a quick-glance strip. */
export function TopPicks({ bets, count = 3 }: TopPicksProps) {
  const picks = bets.filter((b) => b.probability !== null).slice(0, count);
  if (picks.length === 0) return null;

  return (
    <Box>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
        <BoltRoundedIcon color="primary" />
        <Typography variant="h5">Safest Picks</Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: `repeat(${picks.length}, 1fr)` },
        }}
      >
        {picks.map((bet, i) => {
          const { color, label } = riskMeta(bet.risk);
          const oddsText = typeof bet.odds === 'number' ? bet.odds.toFixed(2) : bet.odds;
          return (
            <Paper
              key={bet.key}
              elevation={0}
              sx={{
                position: 'relative',
                p: 2.5,
                borderRadius: 3,
                overflow: 'hidden',
                borderColor: alpha(color, 0.4),
                background: `linear-gradient(135deg, ${alpha(color, 0.16)}, transparent 70%)`,
              }}
            >
              <Typography variant="overline" sx={{ color, fontWeight: 700, letterSpacing: '0.1em' }}>
                #{i + 1} · {label}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, my: 0.5, lineHeight: 1.2 }}>
                {bet.label}
              </Typography>
              <Stack direction="row" spacing={2} alignItems="baseline" sx={{ mt: 1 }}>
                <Typography sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 800, fontSize: 34, color }}>
                  {bet.probability}%
                </Typography>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Odds
                  </Typography>
                  <Typography sx={{ fontWeight: 700, fontFamily: '"Space Grotesk", sans-serif' }}>
                    {oddsText}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
}
