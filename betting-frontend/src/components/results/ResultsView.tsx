import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Team } from '@/data/worldCupTeams';
import type { NormalizedPrediction } from '@/types/prediction';
import { MatchHeader } from './MatchHeader';
import { TeamFormList } from './TeamFormList';
import { OddsNoteBanner } from './OddsNoteBanner';
import { BetGrid } from './BetGrid';
import { TopPicks } from './TopPicks';
import { resultsViewStyles as sx } from './ResultsView.styles';

interface ResultsViewProps {
  prediction: NormalizedPrediction;
  teamA: Team;
  teamB: Team;
  date: Date | null;
  sportLabel: string;
  modelLabel: string;
}

/** Full prediction report: hero, top picks, recent form, disclaimer, and all markets. */
export function ResultsView({
  prediction,
  teamA,
  teamB,
  date,
  sportLabel,
  modelLabel,
}: ResultsViewProps) {
  return (
    <Stack spacing={3}>
      <MatchHeader
        teamA={teamA}
        teamB={teamB}
        date={date}
        sportLabel={sportLabel}
        modelLabel={modelLabel}
      />

      <TopPicks bets={prediction.bets} />

      <Box>
        <Typography variant="h5" sx={sx.sectionTitle}>
          Recent Form
        </Typography>
        <Box sx={sx.formGrid}>
          <TeamFormList teamName={teamA.name} teamCode={teamA.code} matches={prediction.teamaMatches} />
          <TeamFormList teamName={teamB.name} teamCode={teamB.code} matches={prediction.teambMatches} />
        </Box>
      </Box>

      {prediction.oddsNote && <OddsNoteBanner note={prediction.oddsNote} />}

      <BetGrid bets={prediction.bets} />
    </Stack>
  );
}
