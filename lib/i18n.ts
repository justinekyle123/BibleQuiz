import type { AppLanguage, BibleQuestion, QuizTopic } from './types';

export interface LanguageOption {
  code: AppLanguage;
  shortLabel: string;
  label: string;
  nativeName: string;
  regionHint: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'en',
    shortLabel: 'EN',
    label: 'English',
    nativeName: 'English',
    regionHint: 'International',
  },
  {
    code: 'tl',
    shortLabel: 'TL',
    label: 'Tagalog',
    nativeName: 'Tagalog',
    regionHint: 'Filipino',
  },
  {
    code: 'ceb',
    shortLabel: 'CEB',
    label: 'Cebuano',
    nativeName: 'Bisaya / Cebuano',
    regionHint: 'Sinugboanon',
  },
];

export const LANGUAGE_STORAGE_KEY = 'selahquest_language_v1';

export interface QuestionTranslation {
  question: string;
  options: [string, string, string, string];
  explanation: string;
}

export const TOPIC_LABELS: Record<AppLanguage, Record<QuizTopic, string>> = {
  en: {
    'All Topics': 'All Topics',
    'Old Testament': 'Old Testament',
    'New Testament': 'New Testament',
    Gospels: 'Gospels',
    Parables: 'Parables',
    'Psalms & Wisdom': 'Psalms & Wisdom',
    'Prophets & Kings': 'Prophets & Kings',
    Miracles: 'Miracles',
  },
  tl: {
    'All Topics': 'Lahat ng Paksa',
    'Old Testament': 'Lumang Tipan',
    'New Testament': 'Bagong Tipan',
    Gospels: 'Mga Ebanghelyo',
    Parables: 'Mga Talinghaga',
    'Psalms & Wisdom': 'Mga Awit at Karunungan',
    'Prophets & Kings': 'Mga Propeta at Hari',
    Miracles: 'Mga Himala',
  },
  ceb: {
    'All Topics': 'Tanan nga Hilisgutan',
    'Old Testament': 'Daang Tugon',
    'New Testament': 'Bag-ong Tugon',
    Gospels: 'Mga Ebanghelyo',
    Parables: 'Mga Sambingay',
    'Psalms & Wisdom': 'Mga Salmo ug Kaalam',
    'Prophets & Kings': 'Mga Propeta ug Hari',
    Miracles: 'Mga Milagro',
  },
};

export const TOPIC_SUBTITLES: Record<AppLanguage, Record<QuizTopic, string>> = {
  en: {
    'All Topics': 'Full Scripture mix',
    'Old Testament': 'Genesis to Malachi',
    'New Testament': 'Acts, letters & hope',
    Gospels: 'Matthew through John',
    Parables: 'Stories of the kingdom',
    'Psalms & Wisdom': 'Songs & proverbs',
    'Prophets & Kings': 'David, Elijah & more',
    Miracles: 'Signs and wonders',
  },
  tl: {
    'All Topics': 'Halo-halong Kasulatan',
    'Old Testament': 'Genesis hanggang Malakias',
    'New Testament': 'Mga Gawa, sulat at pag-asa',
    Gospels: 'Mateo hanggang Juan',
    Parables: 'Mga kwento ng kaharian',
    'Psalms & Wisdom': 'Mga awit at kawikaan',
    'Prophets & Kings': 'David, Elias at iba pa',
    Miracles: 'Mga tanda at kababalaghan',
  },
  ceb: {
    'All Topics': 'Sinagol nga Kasulatan',
    'Old Testament': 'Genesis hangtod Malakias',
    'New Testament': 'Mga Buhat, sulat ug paglaum',
    Gospels: 'Mateo hangtod Juan',
    Parables: 'Mga sugilanon sa gingharian',
    'Psalms & Wisdom': 'Mga awit ug panultihon',
    'Prophets & Kings': 'David, Elias ug uban pa',
    Miracles: 'Mga ilhanan ug katingalahan',
  },
};

export const DIFFICULTY_LABELS: Record<
  AppLanguage,
  Record<'easy' | 'medium' | 'hard' | 'mixed', string>
> = {
  en: { easy: 'Easy', medium: 'Medium', hard: 'Hard', mixed: 'Mixed' },
  tl: { easy: 'Madali', medium: 'Katamtaman', hard: 'Mahirap', mixed: 'Halo' },
  ceb: { easy: 'Sayon', medium: 'Kasarangan', hard: 'Lisod', mixed: 'Sinagol' },
};

export interface UiStrings {
  navPlay: string;
  navArena: string;
  navDaily: string;
  navLeaderboard: string;
  navRanksShort: string;
  navCharacter: string;
  navAvatarShort: string;
  signIn: string;
  signingIn: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  quickQuiz: string;
  dailyBtn: string;
  yourExplorer: string;
  customize: string;
  statScore: string;
  statStreak: string;
  statGames: string;
  statAccuracy: string;
  practiceTitle: string;
  practiceSubtitle: string;
  footerTagline: string;
  languageLabel: string;
  quizComplete: string;
  dailyComplete: string;
  quickBibleQuiz: string;
  dailyChallengeLabel: string;
  scriptureQuestionsCount: (n: number) => string;
  exitArena: string;
  exitShort: string;
  hostJoinRoom: string;
  autoNextOn: string;
  autoNextOff: string;
  autoShort: string;
  manualShort: string;
  roundClosed: string;
  timeRemaining: string;
  lockedInCount: (done: number, total: number) => string;
  rapidRound: (sec: number) => string;
  streak: string;
  accuracyShort: string;
  score: string;
  doubleActive: string;
  fiftyFiftyHint: string;
  fiftyFiftyUsed: string;
  doublePoints: string;
  doublePointsUsed: string;
  doublePointsActiveBtn: string;
  listen: string;
  replay: string;
  stop: string;
  loadingVoice: string;
  tapToListen: string;
  savedBadge: string;
  everyoneAnswered: string;
  timesUpRevealing: string;
  waitingForPlayers: (n: number) => string;
  allMustAnswer: (done: number, total: number) => string;
  revealResults: string;
  revealNow: string;
  waitingShort: (done: number, total: number) => string;
  endMatch: string;
  correctPoints: (pts: string, doubled: boolean) => string;
  timesUp: string;
  notQuite: string;
  correctAnswerPrefix: string;
  pause: string;
  resume: string;
  nextQuestion: string;
  viewPodium: string;
  waitingForHost: string;
  liveStandings: string;
  inRoom: (n: number) => string;
  answered: string;
  thinking: string;
  roundScorecard: string;
  liveLabel: string;
}

export const UI_TEXT: Record<AppLanguage, UiStrings> = {
  en: {
    navPlay: 'Play',
    navArena: 'Arena',
    navDaily: 'Daily',
    navLeaderboard: 'Leaderboard',
    navRanksShort: 'Ranks',
    navCharacter: 'Character',
    navAvatarShort: 'Avatar',
    signIn: 'Sign in',
    signingIn: 'Signing in...',
    heroEyebrow: 'Multiplayer rooms · Daily challenge · 3D avatars',
    heroTitle: 'Play Bible trivia with friends in live 3D rooms',
    heroSubtitle:
      'Customize your 3D character, race through daily Scripture challenges, host multiplayer quiz rooms with instant codes, and climb the global leaderboard.',
    quickQuiz: 'Quick Quiz',
    dailyBtn: 'Daily',
    yourExplorer: 'Your 3D Explorer',
    customize: 'Customize',
    statScore: 'Score',
    statStreak: 'Streak',
    statGames: 'Games',
    statAccuracy: 'Accuracy',
    practiceTitle: 'Practice by Topic',
    practiceSubtitle: 'Jump into a 10-question solo session drawn from 100 Bible questions.',
    footerTagline: 'Live Bible Quiz · Multiplayer Rooms · 3D Characters',
    languageLabel: 'Language',
    quizComplete: 'Quiz Complete!',
    dailyComplete: 'Daily Challenge Complete!',
    quickBibleQuiz: 'Quick Bible Quiz',
    dailyChallengeLabel: 'Daily Challenge',
    scriptureQuestionsCount: (n) => `${n} Scripture questions`,
    exitArena: 'Exit Arena',
    exitShort: 'Exit',
    hostJoinRoom: 'Host / Join Room',
    autoNextOn: 'Auto-Next On',
    autoNextOff: 'Auto-Next Off',
    autoShort: 'Auto',
    manualShort: 'Manual',
    roundClosed: 'Round closed',
    timeRemaining: 'Time remaining',
    lockedInCount: (done, total) => `${done} of ${total} locked in`,
    rapidRound: (sec) => `${sec}s rapid round`,
    streak: 'Streak',
    accuracyShort: 'Acc',
    score: 'Score',
    doubleActive: 'Double points active',
    fiftyFiftyHint: '50/50 Hint',
    fiftyFiftyUsed: '50/50 Used',
    doublePoints: 'Double Points',
    doublePointsUsed: '2x Used',
    doublePointsActiveBtn: '2x Active!',
    listen: 'Listen',
    replay: 'Replay',
    stop: 'Stop',
    loadingVoice: 'Loading voice...',
    tapToListen: 'Tap to listen',
    savedBadge: 'Saved',
    everyoneAnswered: 'Everyone answered! Revealing answer...',
    timesUpRevealing: 'Time is up! Revealing answer...',
    waitingForPlayers: (n) => `Answer locked in! Waiting for ${n} ${n === 1 ? 'player' : 'players'}...`,
    allMustAnswer: (done, total) => `All players must answer before reveal (${done}/${total} ready).`,
    revealResults: 'Reveal Results',
    revealNow: 'Reveal Now',
    waitingShort: (done, total) => `Waiting (${done}/${total})`,
    endMatch: 'End Match',
    correctPoints: (pts, doubled) => `Correct! +${pts} pts${doubled ? ' (2x Bonus)' : ''}`,
    timesUp: 'Time is up!',
    notQuite: 'Not quite!',
    correctAnswerPrefix: 'Correct answer:',
    pause: 'Pause',
    resume: 'Resume',
    nextQuestion: 'Next Question',
    viewPodium: 'View Podium',
    waitingForHost: 'Waiting for host to advance...',
    liveStandings: 'Live Standings',
    inRoom: (n) => `${n} in room`,
    answered: 'Answered',
    thinking: 'Thinking',
    roundScorecard: 'Round Scorecard',
    liveLabel: 'Live',
  },
  tl: {
    navPlay: 'Laro',
    navArena: 'Arena',
    navDaily: 'Araw-araw',
    navLeaderboard: 'Ranggo',
    navRanksShort: 'Ranggo',
    navCharacter: 'Karakter',
    navAvatarShort: 'Avatar',
    signIn: 'Mag-sign in',
    signingIn: 'Pumapasok...',
    heroEyebrow: 'Multiplayer rooms · Hamon araw-araw · 3D avatars',
    heroTitle: 'Maglaro ng Bible quiz kasama ang mga kaibigan sa 3D rooms',
    heroSubtitle:
      'I-customize ang iyong 3D karakter, sagutan ang pang-araw-araw na hamon sa Kasulatan, gumawa ng multiplayer room, at umakyat sa global leaderboard.',
    quickQuiz: 'Mabilisang Quiz',
    dailyBtn: 'Araw-araw',
    yourExplorer: 'Iyong 3D Explorer',
    customize: 'I-customize',
    statScore: 'Puntos',
    statStreak: 'Sunod-sunod',
    statGames: 'Laro',
    statAccuracy: 'Katumpakan',
    practiceTitle: 'Magsanay ayon sa Paksa',
    practiceSubtitle: 'Sumubok ng 10-tanong na solo quiz mula sa 100 tanong sa Bibliya.',
    footerTagline: 'Live Bible Quiz · Multiplayer Rooms · 3D Karakter',
    languageLabel: 'Wika',
    quizComplete: 'Tapos na ang Quiz!',
    dailyComplete: 'Tapos na ang Araw-araw na Hamon!',
    quickBibleQuiz: 'Mabilisang Bible Quiz',
    dailyChallengeLabel: 'Araw-araw na Hamon',
    scriptureQuestionsCount: (n) => `${n} tanong sa Kasulatan`,
    exitArena: 'Lumabas',
    exitShort: 'Labas',
    hostJoinRoom: 'Gumawa / Sumali',
    autoNextOn: 'Auto-Sunod Bukas',
    autoNextOff: 'Auto-Sunod Sarado',
    autoShort: 'Auto',
    manualShort: 'Manwal',
    roundClosed: 'Tapos ang round',
    timeRemaining: 'Natitirang oras',
    lockedInCount: (done, total) => `${done} sa ${total} ang sumagot`,
    rapidRound: (sec) => `${sec}s mabilisang round`,
    streak: 'Streak',
    accuracyShort: 'Tumpak',
    score: 'Puntos',
    doubleActive: 'Aktibo ang dobleng puntos',
    fiftyFiftyHint: '50/50 Tulong',
    fiftyFiftyUsed: 'Nagamit ang 50/50',
    doublePoints: 'Dobleng Puntos',
    doublePointsUsed: 'Nagamit ang 2x',
    doublePointsActiveBtn: 'Aktibo 2x!',
    listen: 'Pakinggan',
    replay: 'Ulitin',
    stop: 'Itigil',
    loadingVoice: 'Kinukuha ang boses...',
    tapToListen: 'Pindutin para makinig',
    savedBadge: 'Naka-save',
    everyoneAnswered: 'Sumagot na ang lahat! Ipinapakita ang sagot...',
    timesUpRevealing: 'Tapos na ang oras! Ipinapakita ang sagot...',
    waitingForPlayers: (n) => `Naka-lock ang sagot! Naghihintay sa ${n} manlalaro...`,
    allMustAnswer: (done, total) => `Kailangang sumagot lahat bago ipakita (${done}/${total} handa).`,
    revealResults: 'Ipakita ang Resulta',
    revealNow: 'Ipakita Ngayon',
    waitingShort: (done, total) => `Naghihintay (${done}/${total})`,
    endMatch: 'Tapusin',
    correctPoints: (pts, doubled) => `Tama! +${pts} pts${doubled ? ' (2x Bonus)' : ''}`,
    timesUp: 'Tapos na ang oras!',
    notQuite: 'Sayang, mali!',
    correctAnswerPrefix: 'Tamang sagot:',
    pause: 'I-pause',
    resume: 'Ituloy',
    nextQuestion: 'Susunod na Tanong',
    viewPodium: 'Tingnan ang Podium',
    waitingForHost: 'Naghihintay sa host para magpatuloy...',
    liveStandings: 'Live na Ranggo',
    inRoom: (n) => `${n} sa room`,
    answered: 'Sumagot na',
    thinking: 'Nag-iisip',
    roundScorecard: 'Talaan ng Puntos',
    liveLabel: 'Live',
  },
  ceb: {
    navPlay: 'Dula',
    navArena: 'Arena',
    navDaily: 'Adlaw-adlaw',
    navLeaderboard: 'Ranggo',
    navRanksShort: 'Ranggo',
    navCharacter: 'Karakter',
    navAvatarShort: 'Avatar',
    signIn: 'Sulod',
    signingIn: 'Nagasulod...',
    heroEyebrow: 'Multiplayer rooms · Adlaw-adlawng hagit · 3D avatars',
    heroTitle: 'Pagdula og Bible quiz kauban ang mga higala sa 3D rooms',
    heroSubtitle:
      'I-customize ang imong 3D karakter, tubaga ang adlaw-adlaw nga hagit sa Kasulatan, paghimo og multiplayer room, ug saka sa global leaderboard.',
    quickQuiz: 'Daliang Quiz',
    dailyBtn: 'Adlaw-adlaw',
    yourExplorer: 'Imong 3D Explorer',
    customize: 'I-customize',
    statScore: 'Puntos',
    statStreak: 'Sunod-sunod',
    statGames: 'Dula',
    statAccuracy: 'Katum-anan',
    practiceTitle: 'Pagbansay sumala sa Hilisgutan',
    practiceSubtitle: 'Sulayi ang 10-pangutana nga solo quiz gikan sa 100 ka pangutana sa Bibliya.',
    footerTagline: 'Live Bible Quiz · Multiplayer Rooms · 3D Karakter',
    languageLabel: 'Pinulongan',
    quizComplete: 'Nahuman na ang Quiz!',
    dailyComplete: 'Nahuman na ang Adlaw-adlawng Hagit!',
    quickBibleQuiz: 'Daliang Bible Quiz',
    dailyChallengeLabel: 'Adlaw-adlawng Hagit',
    scriptureQuestionsCount: (n) => `${n} ka pangutana sa Kasulatan`,
    exitArena: 'Gawas',
    exitShort: 'Gawas',
    hostJoinRoom: 'Paghimo / Apil',
    autoNextOn: 'Auto-Sunod On',
    autoNextOff: 'Auto-Sunod Off',
    autoShort: 'Auto',
    manualShort: 'Manwal',
    roundClosed: 'Human na ang round',
    timeRemaining: 'Nahibilin nga oras',
    lockedInCount: (done, total) => `${done} sa ${total} ang mitubag`,
    rapidRound: (sec) => `${sec}s paspas nga round`,
    streak: 'Streak',
    accuracyShort: 'Husto',
    score: 'Puntos',
    doubleActive: 'Aktibo ang dobleng puntos',
    fiftyFiftyHint: '50/50 Tabang',
    fiftyFiftyUsed: 'Nagamit ang 50/50',
    doublePoints: 'Dobleng Puntos',
    doublePointsUsed: 'Nagamit ang 2x',
    doublePointsActiveBtn: 'Aktibo 2x!',
    listen: 'Paminaw',
    replay: 'Balika',
    stop: 'Hunong',
    loadingVoice: 'Nagkuha og tingog...',
    tapToListen: 'Pindota aron maminaw',
    savedBadge: 'Na-save',
    everyoneAnswered: 'Mitubag na ang tanan! Gipakita ang tubag...',
    timesUpRevealing: 'Human na ang oras! Gipakita ang tubag...',
    waitingForPlayers: (n) => `Na-lock ang tubag! Naghulat sa ${n} ka magdudula...`,
    allMustAnswer: (done, total) => `Kinahanglan motubag ang tanan sa dili pa ipakita (${done}/${total} andam).`,
    revealResults: 'Ipakita ang Resulta',
    revealNow: 'Ipakita Karon',
    waitingShort: (done, total) => `Naghulat (${done}/${total})`,
    endMatch: 'Humanon',
    correctPoints: (pts, doubled) => `Husto! +${pts} pts${doubled ? ' (2x Bonus)' : ''}`,
    timesUp: 'Human na ang oras!',
    notQuite: 'Sayop, sayang!',
    correctAnswerPrefix: 'Hustong tubag:',
    pause: 'I-pause',
    resume: 'Padayon',
    nextQuestion: 'Sunod nga Pangutana',
    viewPodium: 'Tan-awa ang Podium',
    waitingForHost: 'Naghulat sa host aron mopadayon...',
    liveStandings: 'Live nga Ranggo',
    inRoom: (n) => `${n} sa room`,
    answered: 'Mitubag na',
    thinking: 'Naghunahuna',
    roundScorecard: 'Talaan sa Puntos',
    liveLabel: 'Live',
  },
};

export function isAppLanguage(value: string | null | undefined): value is AppLanguage {
  return value === 'en' || value === 'tl' || value === 'ceb';
}

export function getTopicLabel(topic: QuizTopic, lang: AppLanguage): string {
  return TOPIC_LABELS[lang]?.[topic] ?? TOPIC_LABELS.en[topic];
}

export function getTopicSubtitle(topic: QuizTopic, lang: AppLanguage): string {
  return TOPIC_SUBTITLES[lang]?.[topic] ?? TOPIC_SUBTITLES.en[topic];
}

export function getLocalizedQuestionFields(
  question: BibleQuestion,
  lang: AppLanguage,
  translations?: Record<string, { tl: QuestionTranslation; ceb: QuestionTranslation }>,
): {
  question: string;
  options: [string, string, string, string];
  explanation: string;
  topicLabel: string;
  difficultyLabel: string;
} {
  const topicLabel = getTopicLabel(question.topic, lang);
  const difficultyLabel = DIFFICULTY_LABELS[lang][question.difficulty];

  if (lang === 'en') {
    return {
      question: question.question,
      options: question.options,
      explanation: question.explanation,
      topicLabel,
      difficultyLabel,
    };
  }

  const tr = translations?.[question.id]?.[lang];
  if (!tr) {
    return {
      question: question.question,
      options: question.options,
      explanation: question.explanation,
      topicLabel,
      difficultyLabel,
    };
  }

  return {
    question: tr.question,
    options: tr.options,
    explanation: tr.explanation,
    topicLabel,
    difficultyLabel,
  };
}
