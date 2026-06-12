import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import type { BetPrediction } from '@/types/prediction';
import { riskMeta } from '@/utils/riskColors';
import { ProbabilityRing } from './ProbabilityRing';
import { RiskBadge } from './RiskBadge';
import { categoryMeta } from './categoryMeta';
import { betCardStyles as sx } from './BetCard.styles';

interface BetCardProps {
  bet: BetPrediction;
}

/** A single reusable prediction card: probability, risk, odds, and analyst rationale. */
export function BetCard({ bet }: BetCardProps) {
  const { color } = riskMeta(bet.risk);
  const cat = categoryMeta[bet.category];
  const oddsText = typeof bet.odds === 'number' ? bet.odds.toFixed(2) : bet.odds;
  const oddsIsNumeric = typeof bet.odds === 'number';

  return (
    <Paper elevation={0} sx={sx.card(color)}>
      <Box sx={sx.accent(color)} />

      <Stack spacing={2} sx={sx.body}>
        <Box sx={sx.topRow}>
          <Stack spacing={1} sx={{ minWidth: 0 }}>
            <Chip
              icon={cat.icon as React.ReactElement}
              label={cat.label}
              size="small"
              variant="outlined"
              sx={sx.categoryChip}
            />
            <Typography variant="subtitle1" sx={sx.title}>
              {bet.label}
            </Typography>
          </Stack>

          {bet.probability !== null ? (
            <ProbabilityRing value={bet.probability} color={color} />
          ) : (
            <Box sx={sx.pickBadge(color)}>Pick</Box>
          )}
        </Box>

        {bet.pick && (
          <Typography variant="body2" sx={sx.pickText}>
            {bet.pick}
          </Typography>
        )}

        <Box sx={sx.metaRow}>
          <RiskBadge risk={bet.risk} />
          <Tooltip
            title={
              oddsIsNumeric
                ? 'Decimal odds — your total return per 1 unit staked'
                : 'Market guidance'
            }
          >
            <Box sx={sx.oddsPill}>
              <Typography component="span" sx={sx.oddsLabel}>
                ODDS
              </Typography>
              <Typography component="span" sx={sx.oddsValue}>
                {oddsText}
              </Typography>
            </Box>
          </Tooltip>
          {bet.oddsVerified && (
            <Tooltip title={`Verified market price: ${bet.oddsVerified}`}>
              <Chip
                icon={<VerifiedRoundedIcon sx={{ fontSize: 16 }} />}
                label="Verified"
                size="small"
                color="secondary"
                variant="outlined"
                sx={sx.verifiedChip}
              />
            </Tooltip>
          )}
        </Box>

        <Typography variant="body2" sx={sx.description}>
          {bet.description}
        </Typography>
      </Stack>
    </Paper>
  );
}
