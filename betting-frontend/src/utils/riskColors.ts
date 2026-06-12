import { brand } from '@/theme/palette';

/**
 * Map a 1–10 risk score to a colour and label.
 * Risk is the chance the bet FAILS — low risk = high chance to hit = green.
 */
export interface RiskMeta {
  color: string;
  label: string;
  /** 0–100 confidence-style fill for meters. */
  confidence: number;
}

export function riskMeta(risk: number): RiskMeta {
  const r = Math.min(10, Math.max(1, risk));
  let color: string;
  if (r <= 2) color = brand.risk.low;
  else if (r <= 4) color = brand.risk.mediumLow;
  else if (r <= 6) color = brand.risk.medium;
  else if (r <= 8) color = brand.risk.mediumHigh;
  else color = brand.risk.high;

  let label: string;
  if (r <= 2) label = 'Very Safe';
  else if (r <= 4) label = 'Safe';
  else if (r <= 6) label = 'Balanced';
  else if (r <= 8) label = 'Risky';
  else label = 'Long Shot';

  // Lower risk → higher implied confidence.
  const confidence = Math.round(((10 - r) / 9) * 100);
  return { color, label, confidence };
}
