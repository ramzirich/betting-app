import type { MatchHistoryItem, RawBet, RawPredictionResponse } from '@/types/prediction';

/**
 * The analyst emits a stream of separate JSON objects (oddsNote, teamaMatches,
 * teambMatches, then one per market) — not a single array. This scanner pulls out
 * every top-level {...} object, tolerating concatenation, newlines, and stray
 * markdown fences, then sorts them into the RawPredictionResponse shape.
 */
export function parseAnalystResponse(raw: string): RawPredictionResponse {
  const cleaned = stripFences(raw);
  const objects = extractJsonObjects(cleaned);

  const result: RawPredictionResponse = { bets: [] };

  for (const obj of objects) {
    if (obj === null || typeof obj !== 'object') continue;
    const record = obj as Record<string, unknown>;

    if ('oddsNote' in record && typeof record.oddsNote === 'string') {
      result.oddsNote = record.oddsNote;
      continue;
    }
    if ('teamaMatches' in record && Array.isArray(record.teamaMatches)) {
      result.teamaMatches = record.teamaMatches as MatchHistoryItem[];
      continue;
    }
    if ('teambMatches' in record && Array.isArray(record.teambMatches)) {
      result.teambMatches = record.teambMatches as MatchHistoryItem[];
      continue;
    }
    // Anything carrying the bet meta keys is a market object.
    if ('risk' in record || 'odds' in record || 'description' in record) {
      result.bets.push(record as RawBet);
    }
  }

  if (objects.length === 0) {
    throw new Error('The model did not return any JSON. Raw response:\n' + raw.slice(0, 400));
  }

  return result;
}

/** Remove ```json … ``` fences the model may add despite instructions. */
function stripFences(text: string): string {
  return text.replace(/```(?:json)?/gi, '').trim();
}

/**
 * Walk the string and collect every balanced top-level object, respecting
 * string literals and escapes so braces inside text don't confuse the scanner.
 */
function extractJsonObjects(text: string): unknown[] {
  const objects: unknown[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        const slice = text.slice(start, i + 1);
        try {
          objects.push(JSON.parse(slice));
        } catch {
          // Skip malformed fragments rather than failing the whole parse.
        }
        start = -1;
      }
    }
  }

  return objects;
}
