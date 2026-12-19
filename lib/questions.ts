import type { BibleQuestion, QuizDifficulty, QuizTopic } from './types';

export const QUIZ_TOPICS: QuizTopic[] = [
  'All Topics',
  'Old Testament',
  'New Testament',
  'Gospels',
  'Parables',
  'Psalms & Wisdom',
  'Prophets & Kings',
  'Miracles',
];

export const BIBLE_QUESTIONS: BibleQuestion[] = [
  // Old Testament
  {
    id: 'ot-01',
    topic: 'Old Testament',
    difficulty: 'easy',
    question: 'On which day of creation did God create the sun, moon, and stars?',
    options: ['Second day', 'Third day', 'Fourth day', 'Fifth day'],
    correctIndex: 2,
    reference: 'Genesis 1:14-19',
    explanation: 'God placed the greater and lesser lights and the stars in the sky on the fourth day.',
  },
  {
    id: 'ot-02',
    topic: 'Old Testament',
    difficulty: 'easy',
    question: 'Which bird did Noah send out that returned with an olive leaf in its beak?',
    options: ['Raven', 'Dove', 'Sparrow', 'Eagle'],
    correctIndex: 1,
    reference: 'Genesis 8:11',
    explanation: 'The dove returned in the evening carrying a freshly plucked olive leaf, showing the waters had receded.',
  },
  {
    id: 'ot-03',
    topic: 'Old Testament',
    difficulty: 'easy',
    question: 'Who led the Israelites across the Red Sea out of Egypt?',
    options: ['Joshua', 'Aaron', 'Moses', 'Caleb'],
    correctIndex: 2,
    reference: 'Exodus 14:21-22',
    explanation: 'Moses stretched out his hand over the sea and the Israelites crossed on dry ground.',
  },
  {
    id: 'ot-04',
    topic: 'Old Testament',
    difficulty: 'medium',
    question: 'What was the name of the tower people tried to build to reach the heavens?',
    options: ['Tower of Babel', 'Tower of Siloam', 'Tower of Peniel', 'Tower of Shechem'],
    correctIndex: 0,
    reference: 'Genesis 11:4-9',
    explanation: 'The Lord confused their language there, which is why it was named Babel.',
  },
  {
    id: 'ot-05',
    topic: 'Old Testament',
    difficulty: 'medium',
    question: 'Which brother of Joseph was held back in Egypt until Benjamin was brought down?',
    options: ['Reuben', 'Simeon', 'Levi', 'Judah'],
    correctIndex: 1,
    reference: 'Genesis 42:24',
    explanation: 'Joseph had Simeon bound before his brothers’ eyes as a pledge for their return with Benjamin.',
  },
  {
    id: 'ot-06',
    topic: 'Old Testament',
    difficulty: 'hard',
    question: 'How many years did the Israelites wander in the wilderness before entering Canaan?',
    options: ['20 years', '33 years', '40 years', '70 years'],
    correctIndex: 2,
    reference: 'Numbers 14:33-34',
    explanation: 'They wandered forty years—one year for each of the forty days the spies explored the land.',
  },
  {
    id: 'ot-07',
    topic: 'Old Testament',
    difficulty: 'medium',
    question: 'What did Jacob rename the place where he dreamed of a stairway reaching heaven?',
    options: ['Hebron', 'Bethel', 'Gilgal', 'Shiloh'],
    correctIndex: 1,
    reference: 'Genesis 28:19',
    explanation: 'Jacob called the place Bethel, meaning “house of God.”',
  },
  {
    id: 'ot-08',
    topic: 'Old Testament',
    difficulty: 'easy',
    question: 'How many days and nights did rain fall during the great flood?',
    options: ['7 days', '12 days', '40 days', '100 days'],
    correctIndex: 2,
    reference: 'Genesis 7:12',
    explanation: 'Rain fell on the earth forty days and forty nights.',
  },
  {
    id: 'ot-09',
    topic: 'Old Testament',
    difficulty: 'hard',
    question: 'Who was the mother-in-law to whom Ruth famously pledged, “Where you go I will go”?',
    options: ['Hannah', 'Naomi', 'Orpah', 'Abigail'],
    correctIndex: 1,
    reference: 'Ruth 1:16',
    explanation: 'Ruth chose to stay loyal to Naomi and return with her to Bethlehem.',
  },
  {
    id: 'ot-10',
    topic: 'Old Testament',
    difficulty: 'medium',
    question: 'Which city’s walls fell after Joshua’s army marched around it for seven days?',
    options: ['Ai', 'Jericho', 'Gibeon', 'Hazor'],
    correctIndex: 1,
    reference: 'Joshua 6:15-20',
    explanation: 'On the seventh day, after seven marches and trumpet blasts, Jericho’s wall collapsed.',
  },

  // Prophets & Kings
  {
    id: 'pk-01',
    topic: 'Prophets & Kings',
    difficulty: 'easy',
    question: 'How many smooth stones did David pick up from the stream before facing Goliath?',
    options: ['Three', 'Five', 'Seven', 'Twelve'],
    correctIndex: 1,
    reference: '1 Samuel 17:40',
    explanation: 'David chose five smooth stones from the stream and placed them in his shepherd’s bag.',
  },
  {
    id: 'pk-02',
    topic: 'Prophets & Kings',
    difficulty: 'easy',
    question: 'Which prophet was swallowed by a great fish after fleeing toward Tarshish?',
    options: ['Micah', 'Jonah', 'Nahum', 'Amos'],
    correctIndex: 1,
    reference: 'Jonah 1:17',
    explanation: 'Jonah spent three days and three nights in the belly of the fish before going to Nineveh.',
  },
  {
    id: 'pk-03',
    topic: 'Prophets & Kings',
    difficulty: 'easy',
    question: 'Which king of Israel asked God for wisdom rather than wealth or long life?',
    options: ['Saul', 'David', 'Solomon', 'Hezekiah'],
    correctIndex: 2,
    reference: '1 Kings 3:9-12',
    explanation: 'God was pleased with Solomon’s request for a discerning heart and blessed him with wisdom and wealth.',
  },
  {
    id: 'pk-04',
    topic: 'Prophets & Kings',
    difficulty: 'medium',
    question: 'On which mountain did Elijah challenge the prophets of Baal?',
    options: ['Mount Sinai', 'Mount Carmel', 'Mount Tabor', 'Mount Nebo'],
    correctIndex: 1,
    reference: '1 Kings 18:19-39',
    explanation: 'On Mount Carmel, fire fell from the Lord and consumed Elijah’s water-soaked offering.',
  },
  {
    id: 'pk-05',
    topic: 'Prophets & Kings',
    difficulty: 'medium',
    question: 'Which king had a dream of a giant statue made of gold, silver, bronze, iron, and clay?',
    options: ['Cyrus', 'Darius', 'Nebuchadnezzar', 'Belshazzar'],
    correctIndex: 2,
    reference: 'Daniel 2:31-35',
    explanation: 'Daniel interpreted King Nebuchadnezzar’s dream as representing successive kingdoms.',
  },
  {
    id: 'pk-06',
    topic: 'Prophets & Kings',
    difficulty: 'hard',
    question: 'Which prophet saw a vision of a valley of dry bones coming back to life?',
    options: ['Isaiah', 'Jeremiah', 'Ezekiel', 'Zechariah'],
    correctIndex: 2,
    reference: 'Ezekiel 37:1-10',
    explanation: 'God breathed life into the bones in Ezekiel’s vision to promise Israel’s restoration.',
  },
  {
    id: 'pk-07',
    topic: 'Prophets & Kings',
    difficulty: 'medium',
    question: 'Who became king of Judah at only eight years old and rediscovered the Book of the Law?',
    options: ['Joash', 'Josiah', 'Asa', 'Jehoshaphat'],
    correctIndex: 1,
    reference: '2 Kings 22:1-13',
    explanation: 'King Josiah tore his robes upon hearing the Book of the Law and led widespread renewal.',
  },
  {
    id: 'pk-08',
    topic: 'Prophets & Kings',
    difficulty: 'hard',
    question: 'Who succeeded the prophet Elijah and asked for a double portion of his spirit?',
    options: ['Elisha', 'Obadiah', 'Micaiah', 'Gehazi'],
    correctIndex: 0,
    reference: '2 Kings 2:9-14',
    explanation: 'Elisha picked up Elijah’s cloak after Elijah was taken up in a whirlwind.',
  },

  // Psalms & Wisdom
  {
    id: 'pw-01',
    topic: 'Psalms & Wisdom',
    difficulty: 'easy',
    question: 'Which Psalm begins with “The Lord is my shepherd, I lack nothing”?',
    options: ['Psalm 1', 'Psalm 23', 'Psalm 91', 'Psalm 121'],
    correctIndex: 1,
    reference: 'Psalm 23:1',
    explanation: 'Psalm 23, written by David, is one of the best-known songs of trust and comfort.',
  },
  {
    id: 'pw-02',
    topic: 'Psalms & Wisdom',
    difficulty: 'easy',
    question: 'According to Proverbs, what is “the beginning of wisdom”?',
    options: ['Hard work', 'Silence', 'The fear of the Lord', 'Reading scrolls'],
    correctIndex: 2,
    reference: 'Proverbs 9:10',
    explanation: '“The fear of the Lord is the beginning of wisdom, and knowledge of the Holy One is understanding.”',
  },
  {
    id: 'pw-03',
    topic: 'Psalms & Wisdom',
    difficulty: 'medium',
    question: 'Which Psalm is the longest chapter in the entire Bible?',
    options: ['Psalm 19', 'Psalm 78', 'Psalm 119', 'Psalm 150'],
    correctIndex: 2,
    reference: 'Psalm 119',
    explanation: 'Psalm 119 has 176 verses structured as an acrostic celebrating God’s word.',
  },
  {
    id: 'pw-04',
    topic: 'Psalms & Wisdom',
    difficulty: 'medium',
    question: 'In Psalm 119:105, God’s word is compared to a lamp for my feet and what else?',
    options: ['A shield on my arm', 'A light on my path', 'A banner above me', 'A spring in the desert'],
    correctIndex: 1,
    reference: 'Psalm 119:105',
    explanation: '“Your word is a lamp for my feet, a light on my path.”',
  },
  {
    id: 'pw-05',
    topic: 'Psalms & Wisdom',
    difficulty: 'medium',
    question: 'Which wisdom book declares, “There is a time for everything, and a season for every activity”?',
    options: ['Job', 'Proverbs', 'Ecclesiastes', 'Song of Songs'],
    correctIndex: 2,
    reference: 'Ecclesiastes 3:1',
    explanation: 'Ecclesiastes 3 reflects on the rhythm of seasons under heaven.',
  },
  {
    id: 'pw-06',
    topic: 'Psalms & Wisdom',
    difficulty: 'hard',
    question: 'Which Psalm is the shortest chapter in the Bible, containing only two verses?',
    options: ['Psalm 100', 'Psalm 117', 'Psalm 131', 'Psalm 133'],
    correctIndex: 1,
    reference: 'Psalm 117:1-2',
    explanation: 'Psalm 117 calls all nations and peoples to praise the Lord for His great love.',
  },

  // Gospels
  {
    id: 'gp-01',
    topic: 'Gospels',
    difficulty: 'easy',
    question: 'In which town was Jesus born?',
    options: ['Nazareth', 'Capernaum', 'Bethlehem', 'Jerusalem'],
    correctIndex: 2,
    reference: 'Luke 2:4-7',
    explanation: 'Joseph and Mary traveled to Bethlehem in Judea, where Jesus was born.',
  },
  {
    id: 'gp-02',
    topic: 'Gospels',
    difficulty: 'easy',
    question: 'Which disciple was a tax collector before Jesus called him?',
    options: ['Andrew', 'Matthew', 'Thomas', 'Philip'],
    correctIndex: 1,
    reference: 'Matthew 9:9',
    explanation: 'Jesus saw Matthew sitting at the tax collector’s booth and said, “Follow me.”',
  },
  {
    id: 'gp-03',
    topic: 'Gospels',
    difficulty: 'easy',
    question: 'Which river was Jesus baptized in by John the Baptist?',
    options: ['Nile River', 'Euphrates River', 'Jordan River', 'Kishon River'],
    correctIndex: 2,
    reference: 'Mark 1:9',
    explanation: 'Jesus came from Nazareth in Galilee and was baptized by John in the Jordan.',
  },
  {
    id: 'gp-04',
    topic: 'Gospels',
    difficulty: 'medium',
    question: 'Who climbed a sycamore-fig tree in Jericho just to see Jesus pass by?',
    options: ['Nicodemus', 'Zacchaeus', 'Bartimaeus', 'Lazarus'],
    correctIndex: 1,
    reference: 'Luke 19:1-4',
    explanation: 'Because he was short, Zacchaeus climbed ahead up a sycamore-fig tree to see Jesus.',
  },
  {
    id: 'gp-05',
    topic: 'Gospels',
    difficulty: 'medium',
    question: 'Which Gospel opens with “In the beginning was the Word”?',
    options: ['Matthew', 'Mark', 'Luke', 'John'],
    correctIndex: 3,
    reference: 'John 1:1',
    explanation: 'The Gospel of John opens with a prologue echoing Genesis 1.',
  },
  {
    id: 'gp-06',
    topic: 'Gospels',
    difficulty: 'hard',
    question: 'Which physician authored both a Gospel and the Book of Acts?',
    options: ['Mark', 'Luke', 'Silas', 'Apollos'],
    correctIndex: 1,
    reference: 'Colossians 4:14 / Acts 1:1',
    explanation: 'Luke addressed both his Gospel and the Acts of the Apostles to Theophilus.',
  },
  {
    id: 'gp-07',
    topic: 'Gospels',
    difficulty: 'medium',
    question: 'On the Sermon on the Mount, what did Jesus call “the light of the world”?',
    options: ['Angels', 'His followers', 'The temple', 'The stars'],
    correctIndex: 1,
    reference: 'Matthew 5:14',
    explanation: '“You are the light of the world. A town built on a hill cannot be hidden.”',
  },
  {
    id: 'gp-08',
    topic: 'Gospels',
    difficulty: 'easy',
    question: 'Which three gifts did the Magi bring to the young Jesus?',
    options: [
      'Silver, silk, and oil',
      'Gold, frankincense, and myrrh',
      'Gold, spices, and cedar',
      'Rubies, incense, and linen',
    ],
    correctIndex: 1,
    reference: 'Matthew 2:11',
    explanation: 'The Magi opened their treasures and presented Him with gold, frankincense, and myrrh.',
  },

  // Parables
  {
    id: 'pb-01',
    topic: 'Parables',
    difficulty: 'easy',
    question: 'In the Parable of the Good Samaritan, which traveler stopped to help the wounded man?',
    options: ['A priest', 'A Levite', 'A Samaritan', 'A Roman guard'],
    correctIndex: 2,
    reference: 'Luke 10:33-35',
    explanation: 'A Samaritan took pity on him, bandaged his wounds, and paid for his care at an inn.',
  },
  {
    id: 'pb-02',
    topic: 'Parables',
    difficulty: 'easy',
    question: 'How many sheep did the shepherd leave behind to search for the one lost sheep?',
    options: ['49', '70', '99', '100'],
    correctIndex: 2,
    reference: 'Luke 15:4',
    explanation: 'He leaves the ninety-nine in the open country and searches until he finds the lost one.',
  },
  {
    id: 'pb-03',
    topic: 'Parables',
    difficulty: 'medium',
    question: 'In the Parable of the Sower, which soil produced a crop a hundred, sixty, or thirty times?',
    options: ['The path', 'Rocky ground', 'Among thorns', 'Good soil'],
    correctIndex: 3,
    reference: 'Matthew 13:8',
    explanation: 'Seed falling on good soil represents someone who hears the word and understands it.',
  },
  {
    id: 'pb-04',
    topic: 'Parables',
    difficulty: 'medium',
    question: 'Which tiny seed did Jesus compare to the kingdom of heaven growing into a large tree?',
    options: ['Fig seed', 'Mustard seed', 'Wheat grain', 'Barley seed'],
    correctIndex: 1,
    reference: 'Matthew 13:31-32',
    explanation: 'Though the mustard seed is small, when grown it becomes a tree where birds perch.',
  },
  {
    id: 'pb-05',
    topic: 'Parables',
    difficulty: 'hard',
    question: 'In the Parable of the Talents, how many bags of gold were given to the first servant?',
    options: ['Three', 'Five', 'Seven', 'Ten'],
    correctIndex: 1,
    reference: 'Matthew 25:15',
    explanation: 'The master entrusted five bags to one servant, two to another, and one to the last.',
  },
  {
    id: 'pb-06',
    topic: 'Parables',
    difficulty: 'medium',
    question: 'What did the father put on his returning prodigal son’s finger?',
    options: ['A copper coin', 'A signet ring', 'An iron seal', 'A gold cord'],
    correctIndex: 1,
    reference: 'Luke 15:22',
    explanation: 'The father brought out the best robe, a ring for his finger, and sandals for his feet.',
  },

  // Miracles
  {
    id: 'mr-01',
    topic: 'Miracles',
    difficulty: 'easy',
    question: 'Where did Jesus perform His first recorded miracle of turning water into wine?',
    options: ['Nazareth', 'Cana', 'Bethany', 'Magdala'],
    correctIndex: 1,
    reference: 'John 2:1-11',
    explanation: 'At a wedding in Cana of Galilee, Jesus revealed His glory through this first sign.',
  },
  {
    id: 'mr-02',
    topic: 'Miracles',
    difficulty: 'easy',
    question: 'How many loaves of bread and fish fed the crowd of five thousand men?',
    options: ['5 loaves, 2 fish', '7 loaves, 3 fish', '4 loaves, 4 fish', '3 loaves, 5 fish'],
    correctIndex: 0,
    reference: 'John 6:9-13',
    explanation: 'A boy shared five barley loaves and two small fish, and twelve basketfuls were left over.',
  },
  {
    id: 'mr-03',
    topic: 'Miracles',
    difficulty: 'medium',
    question: 'Which disciple walked on the water briefly toward Jesus before beginning to sink?',
    options: ['John', 'Peter', 'James', 'Andrew'],
    correctIndex: 1,
    reference: 'Matthew 14:28-31',
    explanation: 'Peter stepped out of the boat, walked toward Jesus, then called out when he feared the wind.',
  },
  {
    id: 'mr-04',
    topic: 'Miracles',
    difficulty: 'medium',
    question: 'How many days had Lazarus been in the tomb when Jesus raised him?',
    options: ['Two days', 'Three days', 'Four days', 'Seven days'],
    correctIndex: 2,
    reference: 'John 11:39-44',
    explanation: 'Lazarus had been in the tomb four days before Jesus called, “Lazarus, come out!”',
  },
  {
    id: 'mr-05',
    topic: 'Miracles',
    difficulty: 'hard',
    question: 'Of the ten men with leprosy whom Jesus healed, how many returned to thank Him?',
    options: ['One', 'Two', 'Three', 'Five'],
    correctIndex: 0,
    reference: 'Luke 17:15-17',
    explanation: 'Only one—a Samaritan—turned back, praising God and throwing himself at Jesus’ feet.',
  },
  {
    id: 'mr-06',
    topic: 'Miracles',
    difficulty: 'hard',
    question: 'Through which part of the house did four friends lower a paralyzed man to reach Jesus?',
    options: ['A side window', 'The courtyard gate', 'The roof', 'A cellar hatch'],
    correctIndex: 2,
    reference: 'Mark 2:3-5',
    explanation: 'They dug through the roof above Jesus and lowered the mat on which the man lay.',
  },

  // New Testament
  {
    id: 'nt-01',
    topic: 'New Testament',
    difficulty: 'easy',
    question: 'Who was the Roman centurion converted by Peter’s visit in Acts 10?',
    options: ['Julius', 'Cornelius', 'Claudius', 'Felix'],
    correctIndex: 1,
    reference: 'Acts 10:1-48',
    explanation: 'Cornelius, a devout centurion in Caesarea, became the first Gentile convert recorded in Acts.',
  },
  {
    id: 'nt-02',
    topic: 'New Testament',
    difficulty: 'easy',
    question: 'On the road to which city did Saul encounter a blinding light and hear Jesus speak?',
    options: ['Antioch', 'Corinth', 'Damascus', 'Ephesus'],
    correctIndex: 2,
    reference: 'Acts 9:3-5',
    explanation: 'As Saul neared Damascus, a light from heaven flashed around him and changed his life.',
  },
  {
    id: 'nt-03',
    topic: 'New Testament',
    difficulty: 'medium',
    question: 'Which book of the Bible lists the nine qualities called the “fruit of the Spirit”?',
    options: ['Romans', 'Galatians', 'Ephesians', 'Colossians'],
    correctIndex: 1,
    reference: 'Galatians 5:22-23',
    explanation: 'Love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness, and self-control.',
  },
  {
    id: 'nt-04',
    topic: 'New Testament',
    difficulty: 'medium',
    question: 'Who joined Paul in singing hymns at midnight inside a Philippian prison?',
    options: ['Barnabas', 'Silas', 'Timothy', 'Titus'],
    correctIndex: 1,
    reference: 'Acts 16:25-26',
    explanation: 'Paul and Silas were praying and singing hymns when a sudden earthquake opened the prison doors.',
  },
  {
    id: 'nt-05',
    topic: 'New Testament',
    difficulty: 'hard',
    question: 'On which island was John living when he received the visions recorded in Revelation?',
    options: ['Cyprus', 'Crete', 'Malta', 'Patmos'],
    correctIndex: 3,
    reference: 'Revelation 1:9',
    explanation: 'John wrote that he was on the island of Patmos because of the word of God.',
  },
  {
    id: 'nt-06',
    topic: 'New Testament',
    difficulty: 'medium',
    question: 'Which chapter in 1 Corinthians is famously known as the “Love Chapter”?',
    options: ['Chapter 12', 'Chapter 13', 'Chapter 15', 'Chapter 16'],
    correctIndex: 1,
    reference: '1 Corinthians 13:1-13',
    explanation: '“And now these three remain: faith, hope and love. But the greatest of these is love.”',
  },
  {
    id: 'nt-07',
    topic: 'New Testament',
    difficulty: 'hard',
    question: 'Which New Testament letter was written on behalf of a runaway servant named Onesimus?',
    options: ['Titus', 'Philemon', 'Jude', '2 John'],
    correctIndex: 1,
    reference: 'Philemon 1:10-16',
    explanation: 'Paul urged Philemon to welcome Onesimus back “no longer as a slave, but… as a dear brother.”',
  },
  {
    id: 'nt-08',
    topic: 'New Testament',
    difficulty: 'easy',
    question: 'Which New Testament festival marked the outpouring of the Holy Spirit in Acts 2?',
    options: ['Passover', 'Pentecost', 'Purim', 'Tabernacles'],
    correctIndex: 1,
    reference: 'Acts 2:1-4',
    explanation: 'On the day of Pentecost, the believers were filled with the Holy Spirit in Jerusalem.',
  },
];

export function getQuestionById(id: string): BibleQuestion | undefined {
  return BIBLE_QUESTIONS.find((q) => q.id === id);
}

export function selectQuizQuestions(
  topic: QuizTopic | string,
  difficulty: QuizDifficulty,
  count: number,
): BibleQuestion[] {
  let pool = BIBLE_QUESTIONS.slice();
  if (topic && topic !== 'All Topics') {
    pool = pool.filter((q) => q.topic === topic);
  }
  if (difficulty !== 'mixed') {
    const byDiff = pool.filter((q) => q.difficulty === difficulty);
    if (byDiff.length >= Math.min(count, 3)) {
      pool = byDiff;
    }
  }
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (pool.length < count) {
    // Top up from remaining bank if a narrow topic has fewer items
    const used = new Set(pool.map((q) => q.id));
    const extras = BIBLE_QUESTIONS.filter((q) => !used.has(q.id));
    for (let i = extras.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [extras[i], extras[j]] = [extras[j], extras[i]];
    }
    pool = pool.concat(extras);
  }
  return pool.slice(0, count);
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() - 1);
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Deterministic seeded shuffle so every player worldwide gets the exact same 5 Daily Challenge questions
function hashDateKey(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyChallengeQuestions(dateKey = getTodayDateKey()): BibleQuestion[] {
  let seed = hashDateKey(`selahquest:${dateKey}`);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pool = BIBLE_QUESTIONS.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5);
}

export function calculateQuestionPoints(
  isCorrect: boolean,
  timeRemainingSec: number,
  totalTimeSec: number,
  streak: number,
): number {
  if (!isCorrect) return 0;
  const speedRatio = Math.max(0, Math.min(1, timeRemainingSec / Math.max(1, totalTimeSec)));
  const basePoints = 500 + Math.round(speedRatio * 500);
  const streakBonus = Math.min(streak, 5) * 100;
  return basePoints + streakBonus;
}
