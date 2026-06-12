import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import { flagEmoji } from '@/data/worldCupTeams';
import type { MatchHistoryItem } from '@/types/prediction';
import { teamFormStyles as sx } from './TeamFormList.styles';

interface TeamFormListProps {
  teamName: string;
  teamCode: string;
  matches: MatchHistoryItem[];
}

type FormResult = 'W' | 'D' | 'L' | '?';

/** Infer a W/D/L token from a free-text score so we can colour the timeline dots. */
function inferResult(score: string): FormResult {
  const s = score.toLowerCase();
  if (s.includes('won') || /\bwin\b/.test(s)) return 'W';
  if (s.includes('loss') || s.includes('lost') || s.includes('defeat')) return 'L';
  if (s.includes('draw')) return 'D';
  const m = s.match(/(\d+)\s*-\s*(\d+)/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a > b) return 'W';
    if (a < b) return 'L';
    return 'D';
  }
  return '?';
}

const resultColor: Record<FormResult, string> = {
  W: '#22e08a',
  D: '#f5c542',
  L: '#ff4d6d',
  '?': '#8b86a3',
};

/** Recent-form panel for one team — a compact, scannable match list. */
export function TeamFormList({ teamName, teamCode, matches }: TeamFormListProps) {
  return (
    <Paper elevation={0} sx={sx.root}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={sx.header}>
        <Box component="span" sx={sx.flag}>
          {flagEmoji(teamCode)}
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            {teamName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Last {matches.length} fixtures
          </Typography>
        </Box>
        <Box sx={sx.formStrip}>
          {matches.slice(0, 8).map((m, i) => {
            const r = inferResult(m.score);
            return (
              <Tooltip key={i} title={`${m.fixture} — ${m.score}`}>
                <Box sx={{ ...sx.formDot, bgcolor: resultColor[r] }}>{r}</Box>
              </Tooltip>
            );
          })}
        </Box>
      </Stack>

      <Stack sx={sx.list}>
        {matches.map((m, i) => {
          const r = inferResult(m.score);
          return (
            <Box key={i} sx={sx.row}>
              <Box sx={{ ...sx.rowDot, bgcolor: resultColor[r] }} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="body2" sx={sx.fixture}>
                  {m.fixture}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {m.date}
                </Typography>
              </Box>
              <Typography variant="caption" sx={sx.score}>
                {m.score}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Paper>
  );
}
