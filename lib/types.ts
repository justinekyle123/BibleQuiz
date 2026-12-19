export type HairStyle =
  | 'short'
  | 'curls'
  | 'flowing'
  | 'braids'
  | 'tuft'
  | 'bald';

export type OutfitStyle =
  | 'tunic'
  | 'robe'
  | 'shepherd'
  | 'royal'
  | 'scholar'
  | 'armor';

export type HatStyle =
  | 'none'
  | 'halo'
  | 'crown'
  | 'laurel'
  | 'headwrap'
  | 'wizard'
  | 'celestial';

export type AccessoryStyle =
  | 'none'
  | 'glasses'
  | 'scarf'
  | 'cloak'
  | 'wings'
  | 'necklace'
  | 'radiant';

export type PropStyle =
  | 'none'
  | 'bible'
  | 'staff'
  | 'lantern'
  | 'harp'
  | 'olive'
  | 'dove'
  | 'scroll';

export interface AvatarConfig {
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitStyle: OutfitStyle;
  outfitColor: string;
  accentColor: string;
  hat: HatStyle;
  accessory: AccessoryStyle;
  prop: PropStyle;
  pedestalColor: string;
}

export type QuizDifficulty = 'easy' | 'medium' | 'hard' | 'mixed';

export type QuizTopic =
  | 'All Topics'
  | 'Old Testament'
  | 'New Testament'
  | 'Gospels'
  | 'Parables'
  | 'Psalms & Wisdom'
  | 'Prophets & Kings'
  | 'Miracles';

export interface BibleQuestion {
  id: string;
  topic: Exclude<QuizTopic, 'All Topics'>;
  difficulty: Exclude<QuizDifficulty, 'mixed'>;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  reference: string;
  explanation: string;
}

export type AppLanguage = 'en' | 'tl' | 'ceb';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  photoURL?: string;
  avatarConfig: AvatarConfig;
  totalScore: number;
  gamesPlayed: number;
  gamesWon: number;
  correctAnswers: number;
  totalQuestionsAnswered: number;
  currentStreak: number;
  bestStreak: number;
  lastDailyDate: string;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  isPublic: boolean;
  avatarConfig: AvatarConfig;
  totalScore: number;
  bestScore: number;
  dailyStreak: number;
  gamesPlayed: number;
  gamesWon: number;
  accuracy: number;
}

export type RoomStatus = 'lobby' | 'question' | 'reveal' | 'finished';

export interface RoomDoc {
  roomCode: string;
  hostId: string;
  hostName: string;
  topic: string;
  difficulty: QuizDifficulty;
  questionCount: number;
  questionIds: string[];
  timePerQuestion: number;
  status: RoomStatus;
  currentIndex: number;
  roundStartedAtMs: number;
  playerCount: number;
  isOpen: boolean;
}

export interface RoomPlayerDoc {
  roomId: string;
  playerId: string;
  displayName: string;
  avatarConfig: AvatarConfig;
  score: number;
  streak: number;
  correctCount: number;
  lastAnswerIndex: number;
  lastAnswerCorrect: boolean;
  answeredRound: number;
  isReady: boolean;
  isHost: boolean;
}

export interface DailyAttemptDoc {
  userId: string;
  dateKey: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
}

export type AppView = 'play' | 'daily' | 'leaderboard' | 'character';
