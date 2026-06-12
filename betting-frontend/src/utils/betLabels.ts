import type { BetCategory } from '@/types/prediction';

export interface BetLabelInfo {
  label: string;
  category: BetCategory;
}

interface TeamNames {
  teamA: string;
  teamB: string;
}

/** Keys that are meta, not bets — never treated as the bet value. */
export const META_KEYS = new Set(['risk', 'odds', 'oddsVerified', 'description']);

/** Static, hand-tuned label templates. `{A}` / `{B}` are replaced with team names. */
const STATIC_LABELS: Record<string, { label: string; category: BetCategory }> = {
  winnerTeamA: { label: '{A} Win', category: 'result' },
  winnerTeamB: { label: '{B} Win', category: 'result' },
  draw: { label: 'Draw', category: 'result' },
  teamAOrDraw: { label: '{A} or Draw (1X)', category: 'result' },
  teamBOrDraw: { label: '{B} or Draw (X2)', category: 'result' },
  teamAOrTeamB: { label: '{A} or {B} — No Draw (12)', category: 'result' },

  bothTeamsToScoreYes: { label: 'Both Teams to Score — Yes', category: 'goals' },
  bothTeamsToScoreNo: { label: 'Both Teams to Score — No', category: 'goals' },

  teamAMostCards: { label: '{A} Most Cards', category: 'cards' },
  teamBMostCards: { label: '{B} Most Cards', category: 'cards' },
  firstCardBefore30min: { label: "First Card Before 30'", category: 'cards' },

  mostFoulsPlayer: { label: 'Most Fouls — Player', category: 'players' },
  mostPenaltyTeam: { label: 'Most Penalties — Team', category: 'players' },
};

/** Pretty-print an `overXY` / `underXY` goal-style fragment, e.g. "over15" → "Over 1.5". */
function lineLabel(prefix: 'over' | 'under', digits: string): string {
  // digits like "05", "15", "25", "35", "45", "85" → "0.5", "1.5"...
  if (digits.length >= 2) {
    const whole = digits.slice(0, digits.length - 1);
    const frac = digits.slice(-1);
    return `${prefix === 'over' ? 'Over' : 'Under'} ${Number(whole)}.${frac}`;
  }
  return `${prefix === 'over' ? 'Over' : 'Under'} ${digits}`;
}

/**
 * Resolve a raw model key into a human label + category, substituting team names.
 * Falls back to a structured parser, then a generic camelCase prettifier.
 */
export function resolveBetLabel(key: string, teams: TeamNames): BetLabelInfo {
  const fill = (s: string) => s.replace(/\{A\}/g, teams.teamA).replace(/\{B\}/g, teams.teamB);

  const staticHit = STATIC_LABELS[key];
  if (staticHit) return { label: fill(staticHit.label), category: staticHit.category };

  // correctScore1-0 / correctScore2-1 ...
  const cs = key.match(/^correctScore(\d+)[-:](\d+)$/i);
  if (cs) return { label: `Correct Score ${cs[1]}-${cs[2]}`, category: 'score' };

  // teamAOver45Corners / teamBUnder25Goals etc.
  const teamLine = key.match(/^team([AB])(Over|Under)(\d+)(Corners|Goals|Cards)$/i);
  if (teamLine) {
    const team = teamLine[1].toUpperCase() === 'A' ? teams.teamA : teams.teamB;
    const dir = teamLine[2].toLowerCase() === 'over' ? 'over' : 'under';
    const metric = teamLine[4].toLowerCase();
    const category: BetCategory =
      metric === 'corners' ? 'corners' : metric === 'cards' ? 'cards' : 'goals';
    return {
      label: `${team} ${lineLabel(dir, teamLine[3])} ${capitalize(metric)}`,
      category,
    };
  }

  // over35TotalCards / over85TotalCorners / under25Goals / over15Goals
  const totalLine = key.match(/^(over|under)(\d+)(Total)?(Cards|Corners|Goals)$/i);
  if (totalLine) {
    const dir = totalLine[1].toLowerCase() as 'over' | 'under';
    const metric = totalLine[4].toLowerCase();
    const category: BetCategory =
      metric === 'corners' ? 'corners' : metric === 'cards' ? 'cards' : 'goals';
    const totalWord = metric === 'goals' ? '' : 'Total ';
    return { label: `${lineLabel(dir, totalLine[2])} ${totalWord}${capitalize(metric)}`, category };
  }

  // yellowCardsOver45 / redCardsOver05
  const cardLine = key.match(/^(yellow|red)Cards(Over|Under)(\d+)$/i);
  if (cardLine) {
    const dir = cardLine[2].toLowerCase() as 'over' | 'under';
    return {
      label: `${lineLabel(dir, cardLine[3])} ${capitalize(cardLine[1])} Cards`,
      category: 'cards',
    };
  }

  // somethingAnytimeScorer → "<Name> Anytime Scorer"
  const scorer = key.match(/^(.*)AnytimeScorer$/);
  if (scorer) {
    return { label: `${humanize(scorer[1])} — Anytime Scorer`, category: 'players' };
  }

  // Generic fallback.
  return { label: humanize(key), category: 'other' };
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** camelCase / PascalCase → "Title Case Words" with team tokens expanded. */
function humanize(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\bteam a\b/i, 'Team A')
    .replace(/\bteam b\b/i, 'Team B')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
