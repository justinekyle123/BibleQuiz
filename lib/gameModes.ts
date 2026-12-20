// Game mode catalog. Add a new object here to show a new mode on /modes.
// Set `available: false` to show the mode card as "Coming soon".

export type GameModeId = 'classic' | 'daily' | 'multiplayer';

export type GameModeAccent = 'yellow' | 'blue' | 'green' | 'purple' | 'pink';

export interface GameMode {
  id: GameModeId;
  name: string;
  tagline: string;
  description: string;
  /** Route to go to when the player picks this mode. */
  href: string;
  /** Two-letter badge shown on the card. */
  badge: string;
  accent: GameModeAccent;
  available: boolean;
  /** Small facts shown under the description. */
  highlights: string[];
}

export const GAME_MODES: GameMode[] = [
  {
    id: 'classic',
    name: 'Classic Quiz',
    tagline: 'Solo · 8 questions',
    description:
      'Answer 8 Scripture questions with 20 seconds per round. Great for a quick solo run.',
    href: '/play?topic=All+Topics',
    badge: 'A',
    accent: 'yellow',
    available: true,
    highlights: ['20s timer', 'Solo play', 'Full screen'],
  },
  {
    id: 'daily',
    name: 'Daily Challenge',
    tagline: 'Solo · Once a day',
    description:
      'One fresh set of questions every day. Keep your streak alive and earn bonus points.',
    href: '/?view=daily',
    badge: 'B',
    accent: 'blue',
    available: true,
    highlights: ['Daily streak', 'Ranked', 'Bonus XP'],
  },
  {
    id: 'multiplayer',
    name: 'Multiplayer Rooms',
    tagline: 'Live · With friends',
    description:
      'Host a room or join with a 6-character code. See who answers fastest and top the podium.',
    href: '/multiplayer',
    badge: 'C',
    accent: 'green',
    available: true,
    highlights: ['Up to 30 players', 'Live scoreboard', 'Room codes'],
  },
];

export const UPCOMING_GAME_MODES: { name: string; text: string }[] = [
  { name: 'More modes on the way', text: 'New ways to play will appear here soon.' },
];
