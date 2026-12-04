export interface VocabItem { word: string; ipa: string; vi: string; example: string; exampleVi: string; emoji: string }
export interface GrammarLine { en: string; vi?: string; who?: string }
export interface GrammarBlock { title: string; pattern?: string; lines: GrammarLine[] }
export interface PhonicsItem { letter: string; words: { word: string; emoji: string; vi?: string }[] }
export interface Lesson {
  n: number; title: string; emoji: string; color: string;
  vocab: VocabItem[]; grammar: GrammarBlock[]; phonics: PhonicsItem[];
}
export interface Unit { id: number; title: string; emoji: string; color: string; lessons: Lesson[] }

export const UNIT_LIST: Omit<Unit, 'lessons'>[] = [
  { id: 1, title: 'Feelings', emoji: '😊', color: '#ffd93d' },
  { id: 2, title: 'Body', emoji: '🧍', color: '#ff8fab' },
  { id: 3, title: 'My Family', emoji: '👨‍👩‍👧', color: '#6bcb77' },
  { id: 4, title: 'Colors and Shapes', emoji: '🎨', color: '#9b5de5' },
  { id: 5, title: 'My Classroom', emoji: '🏫', color: '#4d96ff' },
  { id: 6, title: 'My Toys', emoji: '🧸', color: '#ff9f43' },
  { id: 7, title: 'Animals', emoji: '🐮', color: '#2ec4b6' },
  { id: 8, title: 'Weather', emoji: '⛅', color: '#74c0fc' },
  { id: 9, title: 'My Home', emoji: '🏠', color: '#f06595' },
  { id: 10, title: 'Cool Clothes', emoji: '👕', color: '#ff6b6b' },
];

const lesson1: Lesson = {
  n: 1, title: 'Happy Day!', emoji: '😊', color: '#ffd93d',
  vocab: [
    { word: 'feelings', ipa: '/ˈfiː.lɪŋz/', vi: 'cảm xúc', example: 'I have many feelings.', exampleVi: 'Tôi có nhiều cảm xúc.', emoji: '🌈' },
    { word: 'happy', ipa: '/ˈhæp.i/', vi: 'vui vẻ, hạnh phúc', example: 'She is happy.', exampleVi: 'Cô ấy hạnh phúc.', emoji: '😊' },
    { word: 'smile', ipa: '/smaɪl/', vi: 'cười', example: 'I smile.', exampleVi: 'Tôi cười.', emoji: '😄' },
    { word: 'clap hands', ipa: '/klæp hændz/', vi: 'vỗ tay', example: 'I clap my hands.', exampleVi: 'Tôi vỗ tay.', emoji: '👏' },
  ],
  grammar: [{
    title: 'Chào hỏi và hỏi thăm',
    lines: [
      { who: 'John', en: 'Hello, my name is John. What is your name?' },
      { who: 'Sarah', en: 'Hi, John. My name is Sarah.' },
      { who: 'John', en: 'How are you?' },
      { who: 'Sarah', en: "I'm good. How about you?" },
      { who: 'John', en: "I'm good, too." },
    ],
  }],
  phonics: [{ letter: 'Aa', words: [{ word: 'Apple', emoji: '🍎' }, { word: 'Ant', emoji: '🐜' }] }],
};

const lesson2: Lesson = {
  n: 2, title: 'Excited or Sad?', emoji: '🤩', color: '#ff8fab',
  vocab: [
    { word: 'excited', ipa: '/ɪkˈsaɪ.tɪd/', vi: 'hào hứng', example: 'He is excited.', exampleVi: 'Anh ấy hào hứng.', emoji: '🤩' },
    { word: 'sad', ipa: '/sæd/', vi: 'buồn', example: 'She is sad.', exampleVi: 'Cô ấy buồn.', emoji: '😢' },
    { word: 'jump up high', ipa: '/dʒʌmp ʌp haɪ/', vi: 'nhảy bật cao', example: 'I can jump up high.', exampleVi: 'Tôi có thể nhảy bật cao.', emoji: '🤸' },
  ],
  grammar: [{
    title: 'How do you feel? (Bạn cảm thấy thế nào?)',
    pattern: 'I feel ________.',
    lines: [
      { en: 'I feel excited.', vi: 'Tôi cảm thấy hào hứng.' },
      { en: 'I feel sad.', vi: 'Tôi cảm thấy buồn.' },
      { en: 'I feel happy.', vi: 'Tôi cảm thấy vui.' },
    ],
  }],
  phonics: [{ letter: 'Bb', words: [{ word: 'Balloon', emoji: '🎈' }, { word: 'Ball', emoji: '🏀' }] }],
};

const lesson3: Lesson = {
  n: 3, title: 'Cry or Stomp?', emoji: '😡', color: '#ff6b6b',
  vocab: [
    { word: 'cry', ipa: '/kraɪ/', vi: 'khóc', example: 'I cry when I am sad.', exampleVi: 'Tôi khóc khi tôi buồn.', emoji: '😭' },
    { word: 'angry', ipa: '/ˈæŋ.ɡri/', vi: 'tức giận', example: 'I stomp my feet when I am angry.', exampleVi: 'Tôi giậm chân khi tức giận.', emoji: '😡' },
    { word: 'stomp feet', ipa: '/stɒmp fiːt/', vi: 'giậm chân xuống đất', example: 'I stomp my feet.', exampleVi: 'Tôi giậm chân.', emoji: '🦶' },
  ],
  grammar: [{
    title: 'What do you do when you are ____? (Bạn làm gì khi bạn …?)',
    pattern: 'I ___ (action) when I am ___ (feeling).',
    lines: [
      { en: 'What do you do when you are sad?', vi: 'Bạn làm gì khi bạn buồn?' },
      { en: 'I cry when I am sad.', vi: 'Tôi khóc khi tôi buồn.' },
      { en: 'What do you do when you are angry?', vi: 'Bạn làm gì khi bạn tức giận?' },
      { en: 'I stomp my feet when I am angry.', vi: 'Tôi giậm chân khi tức giận.' },
    ],
  }],
  phonics: [{ letter: 'Cc', words: [{ word: 'Cup', emoji: '🥤', vi: 'cái ly' }, { word: 'Cat', emoji: '🐱' }] }],
};

const lesson4: Lesson = {
  n: 4, title: 'Sleepy Time', emoji: '😴', color: '#9b5de5',
  vocab: [
    { word: 'tired', ipa: '/ˈtaɪ.əd/', vi: 'mệt mỏi', example: 'She is tired.', exampleVi: 'Cô ấy mệt.', emoji: '😴' },
    { word: 'go to sleep', ipa: '/ɡəʊ tə sliːp/', vi: 'đi ngủ', example: 'I go to sleep.', exampleVi: 'Tôi đi ngủ.', emoji: '🛌' },
  ],
  grammar: [
    {
      title: 'How do you feel? (Bạn cảm thấy thế nào?)',
      lines: [
        { en: 'I feel excited.', vi: 'Tôi cảm thấy hào hứng.' },
        { en: 'I feel sad.', vi: 'Tôi cảm thấy buồn.' },
        { en: 'I feel tired.', vi: 'Tôi cảm thấy mệt.' },
      ],
    },
    {
      title: 'What do you do when you are ____?',
      lines: [
        { en: 'What do you do when you are sad?' },
        { en: 'I cry when I am sad.', vi: 'Tôi khóc khi tôi buồn.' },
      ],
    },
  ],
  phonics: [{ letter: 'Dd', words: [{ word: 'Duck', emoji: '🦆', vi: 'con vịt' }, { word: 'Dog', emoji: '🐕' }] }],
};

// Lesson 5 (Review): tự động gom từ vựng, ngữ pháp, phonics của bài 1–4
const first4 = [lesson1, lesson2, lesson3, lesson4];
const lesson5: Lesson = {
  n: 5, title: 'Review', emoji: '🏆', color: '#4d96ff',
  vocab: first4.flatMap((l) => l.vocab),
  grammar: [
    { title: 'Nhắc lại các mẫu câu của Unit 1', lines: [
      { en: 'How are you? — I\'m good.', vi: 'Bạn khỏe không? — Tôi khỏe.' },
      { en: 'How do you feel? — I feel excited.', vi: 'Bạn cảm thấy thế nào? — Tôi hào hứng.' },
      { en: 'What do you do when you are angry? — I stomp my feet when I am angry.' },
    ] },
  ],
  phonics: first4.flatMap((l) => l.phonics),
};

export const UNIT1: Unit = { ...UNIT_LIST[0], lessons: [lesson1, lesson2, lesson3, lesson4, lesson5] };
export const UNITS_WITH_CONTENT: Record<number, Unit> = { 1: UNIT1 };
