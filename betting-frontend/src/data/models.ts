/** AI provider / model catalogue shown in the model picker. */

export type ProviderId = 'claude' | 'chatgpt';

export interface AiModel {
  id: string;
  label: string;
  /** Short tagline shown under the model name. */
  hint: string;
}

export interface Provider {
  id: ProviderId;
  label: string;
  icon: string;
  /** "free" shows a badge; helps the user understand cost. */
  tier?: 'free' | 'pro';
  models: AiModel[];
}

export const providers: Provider[] = [
  {
    id: 'claude',
    label: 'Claude',
    icon: '✴️',
    tier: 'pro',
    models: [
      { id: 'claude-opus-4-8', label: 'Opus 4.8', hint: 'Deepest analysis — best accuracy' },
      { id: 'claude-sonnet-4-6', label: 'Sonnet 4.6', hint: 'Balanced speed and quality' },
      { id: 'claude-haiku-4-5', label: 'Haiku 4.5', hint: 'Fastest, lightweight reads' },
    ],
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    icon: '💬',
    tier: 'free',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o mini', hint: 'Free tier — quick predictions' },
      { id: 'gpt-4o', label: 'GPT-4o', hint: 'Stronger reasoning, free where available' },
    ],
  },
];

export function findProvider(id: ProviderId): Provider {
  return providers.find((p) => p.id === id) ?? providers[0];
}
