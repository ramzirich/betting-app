import type { MatchFormValues } from '@/components/form/formTypes';
import type { RawPredictionResponse } from '@/types/prediction';
import { findProvider, type ProviderId } from '@/data/models';
import { ANALYST_SYSTEM_PROMPT, buildUserMessage } from './analystPrompt';
import { parseAnalystResponse } from './parseAnalystResponse';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const MAX_TOKENS = 16000;

export interface PredictionRequest {
  values: MatchFormValues;
  apiKey: string;
}

/** Friendly, surfaced-to-the-user error from a provider call. */
export class PredictionError extends Error {}

/**
 * Call the chosen provider with the analyst prompt and parse the JSON markets.
 * Returns the raw (un-normalized) response so the caller can normalize with team names.
 */
export async function fetchPrediction({ values, apiKey }: PredictionRequest): Promise<RawPredictionResponse> {
  // Prefer the key typed in the form; fall back to the one in .env.local.
  const effectiveKey = apiKey.trim() || envKey(values.providerId);
  if (!effectiveKey) {
    throw new PredictionError(
      'No API key found. Paste one in the form, or set VITE_ANTHROPIC_API_KEY in .env.local and restart the dev server.',
    );
  }

  const userMessage = buildUserMessage(values);
  const provider = findProvider(values.providerId);
  const text =
    provider.id === 'claude'
      ? await callClaude(values.modelId, effectiveKey, userMessage)
      : await callOpenAI(values.modelId, effectiveKey, userMessage);

  return parseAnalystResponse(text);
}

/** Read the provider's key from Vite env (.env.local), if present. */
function envKey(provider: ProviderId): string {
  const env = import.meta.env;
  const value = provider === 'claude' ? env.VITE_ANTHROPIC_API_KEY : env.VITE_OPENAI_API_KEY;
  return (value ?? '').trim();
}

/** Anthropic Messages API — adaptive thinking, called directly from the browser. */
async function callClaude(model: string, apiKey: string, userMessage: string): Promise<string> {
  const res = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      // Required to call the Anthropic API from a browser context.
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: MAX_TOKENS,
      thinking: { type: 'adaptive' },
      system: ANALYST_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!res.ok) {
    throw new PredictionError(await readError(res, 'Claude'));
  }

  const data = await res.json();
  // content is an array of blocks; concatenate the text blocks (skip thinking).
  const text = (data.content ?? [])
    .filter((b: { type: string }) => b.type === 'text')
    .map((b: { text: string }) => b.text)
    .join('\n')
    .trim();

  if (!text) throw new PredictionError('Claude returned an empty response.');
  return text;
}

/** OpenAI Chat Completions API. */
async function callOpenAI(model: string, apiKey: string, userMessage: string): Promise<string> {
  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      messages: [
        { role: 'system', content: ANALYST_SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  if (!res.ok) {
    throw new PredictionError(await readError(res, 'ChatGPT'));
  }

  const data = await res.json();
  const text: string = data.choices?.[0]?.message?.content?.trim() ?? '';
  if (!text) throw new PredictionError('ChatGPT returned an empty response.');
  return text;
}

/** Pull a readable message out of a provider error body. */
async function readError(res: Response, label: string): Promise<string> {
  let detail = '';
  try {
    const body = await res.json();
    detail = body?.error?.message ?? JSON.stringify(body?.error ?? body);
  } catch {
    detail = await res.text().catch(() => '');
  }
  if (res.status === 401) return `${label}: invalid API key (401). Check the key and try again.`;
  return `${label} request failed (${res.status}). ${detail}`.trim();
}

/** localStorage helpers for per-provider API keys. */
const KEY_STORE = 'bettracker.apiKeys';

export function loadApiKeys(): Record<ProviderId, string> {
  const empty = { claude: '', chatgpt: '' } as Record<ProviderId, string>;
  if (typeof window === 'undefined') return empty;
  try {
    return { ...empty, ...JSON.parse(window.localStorage.getItem(KEY_STORE) ?? '{}') };
  } catch {
    return empty;
  }
}

export function saveApiKey(provider: ProviderId, key: string): void {
  if (typeof window === 'undefined') return;
  const next = { ...loadApiKeys(), [provider]: key };
  window.localStorage.setItem(KEY_STORE, JSON.stringify(next));
}
