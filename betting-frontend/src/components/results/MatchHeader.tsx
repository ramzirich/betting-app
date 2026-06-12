import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { flagEmoji, type Team } from '@/data/worldCupTeams';
import { matchHeaderStyles as sx } from './MatchHeader.styles';

interface MatchHeaderProps {
  teamA: Team;
  teamB: Team;
  date: Date | null;
  sportLabel: string;
  modelLabel: string;
}

function TeamBadge({ team, align }: { team: Team; align: 'start' | 'end' }) {
  return (
    <Stack
      spacing={1}
      alignItems="center"
      sx={{ textAlign: 'center', order: align === 'end' ? 2 : 0 }}
    >
      <Box sx={sx.flag}>{flagEmoji(team.code)}</Box>
      <Typography variant="h5" sx={sx.teamName}>
        {team.name}
      </Typography>
    </Stack>
  );
}

/** Hero banner for the analysed fixture. */
export function MatchHeader({ teamA, teamB, date, sportLabel, modelLabel }: MatchHeaderProps) {
  const dateText = date
    ? date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
    : 'Date TBD';

  return (
    <Paper elevation={0} sx={sx.root}>
      <Box sx={sx.glow} />
      <Stack spacing={2.5} sx={sx.content}>
        <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
          <Chip icon={<CalendarMonthRoundedIcon />} label={dateText} sx={sx.metaChip} />
          <Chip label={sportLabel} sx={sx.metaChip} />
          <Chip icon={<AutoAwesomeRoundedIcon />} label={modelLabel} sx={sx.modelChip} color="primary" variant="outlined" />
        </Stack>

        <Box sx={sx.matchup}>
          <TeamBadge team={teamA} align="start" />
          <Box sx={sx.vs}>
            <Typography sx={sx.vsText}>VS</Typography>
          </Box>
          <TeamBadge team={teamB} align="end" />
        </Box>
      </Stack>
    </Paper>
  );
}
