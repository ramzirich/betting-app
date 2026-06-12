import { worldCupTeams, type Team } from './worldCupTeams';

export interface Sport {
  id: string;
  label: string;
  icon: string;
  /** Teams available for this sport's autocomplete. */
  teams: Team[];
  /** Whether the sport is selectable yet. */
  enabled: boolean;
}

/** Only the World Cup is enabled for now; others are placeholders. */
export const sports: Sport[] = [
  { id: 'world-cup', label: 'World Cup', icon: '🏆', teams: worldCupTeams, enabled: true },
  { id: 'premier-league', label: 'Premier League', icon: '🦁', teams: [], enabled: false },
  { id: 'champions-league', label: 'Champions League', icon: '⭐', teams: [], enabled: false },
  { id: 'nba', label: 'NBA', icon: '🏀', teams: [], enabled: false },
];
