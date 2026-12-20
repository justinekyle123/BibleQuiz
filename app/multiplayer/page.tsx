import type { Metadata } from 'next';
import MultiplayerPage from '@/components/MultiplayerPage';

export const metadata: Metadata = {
  title: 'Multiplayer Rooms — SelahQuest',
  description:
    'Host or join a live Bible quiz room. Share a 6-character code and play with friends in real time.',
};

export default function MultiplayerRoutePage() {
  return <MultiplayerPage />;
}
