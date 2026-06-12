import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

interface ProbabilityRingProps {
  /** 0–100 probability. */
  value: number;
  color: string;
  size?: number;
}

/** Lightweight conic-gradient probability gauge (no extra deps). */
export function ProbabilityRing({ value, color, size = 72 }: ProbabilityRingProps) {
  const pct = Math.min(100, Math.max(0, value));
  const thickness = size * 0.12;

  return (
    <Box
      sx={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        background: `conic-gradient(${color} ${pct * 3.6}deg, ${alpha(color, 0.16)} 0deg)`,
        display: 'grid',
        placeItems: 'center',
        boxShadow: `0 0 18px -6px ${alpha(color, 0.7)}`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: thickness,
          borderRadius: '50%',
          bgcolor: 'background.paper',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Typography sx={{ fontWeight: 800, fontSize: size * 0.26, lineHeight: 1, color }}>
          {Math.round(pct)}
          <Typography component="span" sx={{ fontSize: size * 0.14, fontWeight: 700 }}>
            %
          </Typography>
        </Typography>
      </Box>
    </Box>
  );
}
