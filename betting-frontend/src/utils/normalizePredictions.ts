import type {
  BetPrediction,
  NormalizedPrediction,
  RawBet,
  RawPredictionResponse,
} from '@/types/prediction';
import { META_KEYS, resolveBetLabel } from './betLabels';

interface TeamNames {
  teamA: string;
  teamB: string;
}

/** Pull the single non-meta key out of a raw bet object. */
function extractBetKey(raw: RawBet): string | null {
  for (const k of Object.keys(raw)) {
    if (!META_KEYS.has(k)) return k;
  }
  return null;
}

/** Normalize one raw bet object into render-ready shape. */
function normalizeBet(raw: RawBet, teams: TeamNames): BetPrediction | null {
  const key = extractBetKey(raw);
  if (!key) return null;

  const value = raw[key];
  const { label, category } = resolveBetLabel(key, teams);

  const probability = typeof value === 'number' ? value : null;
  const pick = typeof value === 'string' ? value : undefined;

  return {
    key,
    label,
    category,
    probability,
    pick,
    risk: raw.risk,
    odds: raw.odds,
    oddsVerified: raw.oddsVerified,
    description: raw.description,
  };
}

/**
 * Convert the raw model response into a fully normalized, render-ready object.
 * Bets are sorted by risk ascending (safest first), then by probability descending.
 */
export function normalizePrediction(
  raw: RawPredictionResponse,
  teams: TeamNames,
): NormalizedPrediction {
  const bets = raw.bets
    .map((b) => normalizeBet(b, teams))
    .filter((b): b is BetPrediction => b !== null)
    .sort((a, b) => {
      if (a.risk !== b.risk) return a.risk - b.risk;
      return (b.probability ?? 0) - (a.probability ?? 0);
    });

  return {
    oddsNote: raw.oddsNote,
    teamaMatches: raw.teamaMatches ?? [],
    teambMatches: raw.teambMatches ?? [],
    bets,
  };
}
