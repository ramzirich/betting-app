import type { Team } from '@/data/worldCupTeams';
import type { ProviderId } from '@/data/models';

/** Everything the match-analysis form collects. */
export interface MatchFormValues {
  sportId: string;
  teamA: Team | null;
  teamB: Team | null;
  date: Date | null;
  notes: string;
  providerId: ProviderId;
  modelId: string;
  /** API key for the selected provider (resolved at submit time). */
  apiKey: string;
}

export const emptyFormValues: MatchFormValues = {
  sportId: 'world-cup',
  teamA: null,
  teamB: null,
  date: null,
  notes: '',
  providerId: 'claude',
  modelId: 'claude-opus-4-8',
  apiKey: '',
};
