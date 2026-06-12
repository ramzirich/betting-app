import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';

/** Placeholder shown in the results column before a prediction is run. */
export function EmptyState() {
  return (
    <Stack
      spacing={2}
      alignItems="center"
      justifyContent="center"
      sx={{
        textAlign: 'center',
        py: { xs: 8, md: 14 },
        px: 3,
        height: '100%',
      }}
    >
      <Box
        sx={{
          width: 96,
          height: 96,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          color: 'primary.main',
          border: '1px solid',
          borderColor: 'divider',
          background: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(176,38,255,0.08)' : 'rgba(124,31,214,0.06)',
          boxShadow: '0 0 40px -10px rgba(176,38,255,0.6)',
        }}
      >
        <QueryStatsRoundedIcon sx={{ fontSize: 44 }} />
      </Box>
      <Typography variant="h5">No prediction yet</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 420 }}>
        Choose your teams, pick a date and a model, then hit{' '}
        <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>
          Analyse Match
        </Box>{' '}
        to see every market broken down by risk.
      </Typography>
    </Stack>
  );
}
