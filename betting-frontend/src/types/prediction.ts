/**
 * Shapes that mirror the raw analyst-model JSON, plus the normalized shape the UI renders.
 *
 * The model streams a series of small objects. Each "bet" object contains exactly one
 * bet key (e.g. `winnerTeamA`) whose value is the probability (number) or a textual
 * pick (string), alongside the shared meta keys: `risk`, `odds`, `description`,
 * and optionally `oddsVerified`.
 */

/** A recent fixture used to show a team's form. */
export interface MatchHistoryItem {
  fixture: string;
  score: string;
  date: string;
}

/** Meta keys that accompany every bet object (not the bet value itself). */
export interface BetMeta {
  risk: number;
  odds: number | string;
  description: string;
  oddsVerified?: string;
}

/** Raw bet object as emitted by the model: one bet key + meta. */
export type RawBet = BetMeta & {
  [betKey: string]: number | string;
};

/** Full raw response assembled from the model's JSON objects. */
export interface RawPredictionResponse {
  oddsNote?: string;
  teamaMatches?: MatchHistoryItem[];
  teambMatches?: MatchHistoryItem[];
  bets: RawBet[];
}

/** Normalized, render-ready bet. */
export interface BetPrediction {
  /** Original model key, e.g. "winnerTeamA". */
  key: string;
  /** Human-friendly label with real team names substituted. */
  label: string;
  /** Short category used for grouping/iconography. */
  category: BetCategory;
  /** Probability 0–100, or null when the bet is a textual pick. */
  probability: number | null;
  /** Textual pick for non-probability bets (e.g. most fouls player). */
  pick?: string;
  risk: number;
  odds: number | string;
  oddsVerified?: string;
  description: string;
}

export type BetCategory =
  | 'result'
  | 'goals'
  | 'corners'
  | 'cards'
  | 'players'
  | 'score'
  | 'other';

/** Everything the results view needs, fully normalized. */
export interface NormalizedPrediction {
  oddsNote?: string;
  teamaMatches: MatchHistoryItem[];
  teambMatches: MatchHistoryItem[];
  bets: BetPrediction[];
}
