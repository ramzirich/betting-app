import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { riskMeta } from '@/utils/riskColors';
import { alpha } from '@mui/material/styles';

interface RiskBadgeProps {
  risk: number;
  size?: 'small' | 'medium';
}

/** Colour-coded risk pill — green (safe) through red (long shot). */
export function RiskBadge({ risk, size = 'small' }: RiskBadgeProps) {
  const { color, label } = riskMeta(risk);
  return (
    <Tooltip title={`Risk ${risk}/10 — lower risk means a higher chance to hit`}>
      <Chip
        size={size}
        label={`${label} · ${risk}`}
        sx={{
          color,
          fontWeight: 700,
          borderRadius: 1.5,
          bgcolor: alpha(color, 0.14),
          border: `1px solid ${alpha(color, 0.4)}`,
        }}
      />
    </Tooltip>
  );
}
