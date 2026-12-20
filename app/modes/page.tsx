import type { Metadata } from 'next';
import GameModePage from '@/components/GameModePage';

export const metadata: Metadata = {
  title: 'Game Modes — SelahQuest',
  description:
    'Pick your Bible quiz game mode: Classic Quiz, Daily Challenge, or live Multiplayer Rooms.',
};

export default function GameModesRoutePage() {
  return <GameModePage />;
}
