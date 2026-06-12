import type { ReactNode } from 'react';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import SportsSoccerRoundedIcon from '@mui/icons-material/SportsSoccerRounded';
import FlagRoundedIcon from '@mui/icons-material/FlagRounded';
import StyleRoundedIcon from '@mui/icons-material/StyleRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import ScoreboardRoundedIcon from '@mui/icons-material/ScoreboardRounded';
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded';
import type { BetCategory } from '@/types/prediction';

interface CategoryMeta {
  label: string;
  icon: ReactNode;
}

export const categoryMeta: Record<BetCategory, CategoryMeta> = {
  result: { label: 'Match Result', icon: <EmojiEventsRoundedIcon fontSize="small" /> },
  goals: { label: 'Goals', icon: <SportsSoccerRoundedIcon fontSize="small" /> },
  corners: { label: 'Corners', icon: <FlagRoundedIcon fontSize="small" /> },
  cards: { label: 'Cards', icon: <StyleRoundedIcon fontSize="small" /> },
  players: { label: 'Players', icon: <PersonRoundedIcon fontSize="small" /> },
  score: { label: 'Correct Score', icon: <ScoreboardRoundedIcon fontSize="small" /> },
  other: { label: 'Other', icon: <CasinoRoundedIcon fontSize="small" /> },
};

/** Fixed display order for category filter chips. */
export const categoryOrder: BetCategory[] = [
  'result',
  'goals',
  'corners',
  'cards',
  'players',
  'score',
  'other',
];
