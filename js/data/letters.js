// Bảng chữ cái tiếng Việt / tiếng Anh, cách đọc, từ ví dụ, ảnh minh hoạ.
// Chuyển từ Letter.swift và Illustration.swift của app iPad.

export const LANGS = {
  vi: {
    code: 'vi',
    voice: 'vi-VN',
    label: '🇻🇳 Tiếng Việt',
    title: 'Thỏ học chữ',
    tryAgain: 'Nô nô, chọn lại nào!',
    praises: ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!'],
    greeting: 'Chào bé!',
    confusable: [['a', 'ă', 'â'], ['o', 'ô', 'ơ'], ['u', 'ư'], ['e', 'ê'],
      ['b', 'd', 'đ'], ['p', 'q'], ['n', 'm'], ['i', 'y']],
  },
  en: {
    code: 'en',
    voice: 'en-GB',
    label: '🇬🇧 English',
    title: 'Thỏ learns ABC',
    tryAgain: 'Oops! Try again!',
    praises: ['Great job!', 'Well done!', 'Brilliant!'],
    greeting: 'Hi!',
    confusable: [['b', 'd'], ['p', 'q'], ['m', 'n'], ['u', 'v'], ['i', 'j', 'l']],
  },
};

export const PALETTE = ['#ff8c8c', '#ffbf59', '#fad94d', '#8cd980', '#73c7f2', '#b399f2'];

const VI_RAW = [
  ['a', 'a', 'lá', '🍃'], ['ă', 'á', 'trăng', '🌙'], ['â', 'ớ', 'ấm trà', '🫖'],
  ['b', 'bờ', 'con bò', '🐄'], ['c', 'cờ', 'con cá', '🐟'], ['d', 'dờ', 'con dê', '🐐'],
  ['đ', 'đờ', 'đu quay', '🎡'], ['e', 'e', 'em bé', '👶'], ['ê', 'ê', 'con ếch', '🐸'],
  ['g', 'gờ', 'con gà', '🐔'], ['h', 'hờ', 'bông hoa', '🌸'], ['i', 'i', 'con chim', '🐦'],
  ['k', 'ca', 'kem', '🍦'], ['l', 'lờ', 'con lợn', '🐷'], ['m', 'mờ', 'con mèo', '🐱'],
  ['n', 'nờ', 'chùm nho', '🍇'], ['o', 'o', 'con ong', '🐝'], ['ô', 'ô', 'cái ô', '☂️'],
  ['ơ', 'ơ', 'lá cờ', '🚩'], ['p', 'pờ', 'đèn pin', '🔦'], ['q', 'quy', 'quả bóng', '⚽'],
  ['r', 'rờ', 'con rùa', '🐢'], ['s', 'sờ', 'ngôi sao', '⭐'], ['t', 'tờ', 'quả táo', '🍎'],
  ['u', 'u', 'con cú', '🦉'], ['ư', 'ư', 'sư tử', '🦁'], ['v', 'vờ', 'con voi', '🐘'],
  ['x', 'xờ', 'xe ô tô', '🚗'], ['y', 'i dài', 'yo-yo', '🪀'],
];

// Tên chữ tiếng Anh viết theo cách đọc (kiểu Anh-Anh, Z là "zed") để giọng máy không đọc nhầm.
const EN_NAMES = ['A.', 'bee', 'see', 'dee', 'ee', 'eff', 'gee', 'aitch', 'eye', 'jay', 'kay', 'ell', 'em',
  'en', 'oh', 'pee', 'cue', 'ar', 'ess', 'tee', 'you', 'vee', 'double you', 'ex', 'why', 'zed'];
const EN_RAW = [
  ['a', 'apple', '🍎'], ['b', 'bear', '🧸'], ['c', 'cat', '🐱'], ['d', 'dog', '🐶'], ['e', 'elephant', '🐘'],
  ['f', 'fish', '🐟'], ['g', 'giraffe', '🦒'], ['h', 'hippo', '🦛'], ['i', 'ice cream', '🍦'],
  ['j', 'jellyfish', '🪼'], ['k', 'koala', '🐨'], ['l', 'lion', '🦁'], ['m', 'monkey', '🐵'],
  ['n', 'nest', '🪺'], ['o', 'owl', '🦉'], ['p', 'panda', '🐼'], ['q', 'queen', '👸'], ['r', 'rabbit', '🐰'],
  ['s', 'sun', '☀️'], ['t', 'turtle', '🐢'], ['u', 'umbrella', '☂️'], ['v', 'volcano', '🌋'],
  ['w', 'whale', '🐳'], ['x', 'fox', '🦊'], ['y', 'yo-yo', '🪀'], ['z', 'zebra', '🦓'],
];

// Ảnh thật (CC0 / public domain) cho từng từ ví dụ; thiếu ảnh thì dùng emoji.
const PHOTO = {
  'lá': 'leaf', 'trăng': 'moon', 'ấm trà': 'teapot', 'con bò': 'cow', 'con cá': 'fish',
  'con dê': 'goat', 'đu quay': 'ferris_wheel', 'em bé': 'baby_shoes', 'con ếch': 'frog',
  'con gà': 'hen', 'bông hoa': 'flower', 'con chim': 'bird', 'kem': 'ice_cream', 'con lợn': 'pig',
  'con mèo': 'cat', 'chùm nho': 'grapes', 'con ong': 'bee', 'cái ô': 'umbrella',
  'đèn pin': 'flashlight', 'quả bóng': 'ball', 'con rùa': 'turtle', 'ngôi sao': 'star',
  'quả táo': 'apple', 'con cú': 'owl', 'sư tử': 'lion', 'con voi': 'elephant', 'xe ô tô': 'car',
  'yo-yo': 'yoyo',
  'apple': 'apple', 'bear': 'teddy_bear', 'cat': 'cat', 'dog': 'dog', 'elephant': 'elephant',
  'fish': 'fish', 'giraffe': 'giraffe', 'hippo': 'hippo', 'ice cream': 'ice_cream',
  'jellyfish': 'jellyfish', 'koala': 'koala', 'lion': 'lion', 'monkey': 'monkey', 'nest': 'nest',
  'owl': 'owl', 'panda': 'panda', 'queen': 'chess_queen', 'rabbit': 'rabbit',
  'turtle': 'turtle', 'umbrella': 'umbrella', 'whale': 'whale', 'fox': 'fox', 'zebra': 'zebra',
};

// Từ vựng (5 chữ đầu): mỗi chữ 5 từ quen thuộc kèm hình.
// Tiếng Việt: từ có chứa chữ đó (cách dạy ở mẫu giáo). Tiếng Anh: từ bắt đầu bằng chữ đó.
const VOCAB = {
  vi: {
    'a': [['lá', '🍃'], ['con gà', '🐔'], ['con cá', '🐟'], ['ngôi nhà', '🏠'], ['bông hoa', '🌸']],
    'ă': [['trăng', '🌙'], ['khăn', '🧣'], ['mắt', '👀'], ['bắp ngô', '🌽'], ['cái cặp', '🎒']],
    'â': [['ấm trà', '🫖'], ['cây', '🌳'], ['con gấu', '🐻'], ['đám mây', '☁️'], ['quả dâu', '🍓']],
    'b': [['con bò', '🐄'], ['quả bóng', '⚽'], ['bánh mì', '🥖'], ['con bướm', '🦋'], ['bút chì', '✏️']],
    'c': [['con cá', '🐟'], ['con cua', '🦀'], ['cà rốt', '🥕'], ['quả cam', '🍊'], ['cốc sữa', '🥛']],
  },
  en: {
    'a': [['apple', '🍎'], ['ant', '🐜'], ['alligator', '🐊'], ['aeroplane', '✈️'], ['avocado', '🥑']],
    'b': [['bear', '🧸'], ['ball', '⚽'], ['banana', '🍌'], ['bus', '🚌'], ['bee', '🐝']],
    'c': [['cat', '🐱'], ['car', '🚗'], ['cake', '🎂'], ['cow', '🐄'], ['carrot', '🥕']],
    'd': [['dog', '🐶'], ['duck', '🦆'], ['drum', '🥁'], ['dinosaur', '🦕'], ['doughnut', '🍩']],
    'e': [['elephant', '🐘'], ['egg', '🥚'], ['eagle', '🦅'], ['envelope', '✉️'], ['engine', '🚂']],
  },
};

/** Chữ cái gốc, bỏ dấu thanh nhưng giữ ă, â, ê, ô, ơ, ư, đ ("á" → "a", "ấ" → "â"). */
export function baseLetter(ch) {
  return ch.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC').toLowerCase();
}

/** Chia từ thành các mẩu, đánh dấu chỗ có chữ đang học để tô màu. */
export function splitWord(word, letter) {
  return [...word].map((ch, i) => ({
    ch,
    hit: letter.lang === 'vi' ? baseLetter(ch) === letter.lower : (i === 0 && ch.toLowerCase() === letter.lower),
  }));
}

function make(lang, id, lower, sound, word, emoji) {
  const upper = lower.toLocaleUpperCase(lang === 'vi' ? 'vi' : 'en');
  const vi = lang === 'vi';
  return {
    id, lang, lower, upper, sound, word, emoji,
    color: PALETTE[id % PALETTE.length],
    photo: PHOTO[word] ? `photos/${PHOTO[word]}.jpg` : null,
    findPrompt: (up) => vi ? `Tìm chữ ${sound}${up ? ' hoa' : ''}` : (up ? `Find the big letter ${sound}` : `Find the letter ${sound}`),
    tracePrompt: (up) => vi ? `Tô chữ ${sound}${up ? ' hoa' : ''}` : (up ? `Trace the big letter ${sound}` : `Trace the letter ${sound}`),
    praisePhrase: () => {
      const p = LANGS[lang].praises[Math.floor(Math.random() * 3)];
      return vi ? `${p} Chữ ${sound}` : `${p} ${sound}!`;
    },
    pageParts: [[sound, 350], [sound, 350], [sound, 600], [word, 100]],
    name: vi ? `Chữ ${sound}` : `Letter ${upper}`,
    vocab: (VOCAB[lang][lower] || []).map(([w, e]) => ({ word: w, emoji: e })),
    vocabIntro: vi ? `Cùng học từ có chữ ${sound} nào!` : `Words with ${sound}!`,
  };
}

export const ALPHABETS = {
  vi: VI_RAW.map(([l, s, w, e], i) => make('vi', i, l, s, w, e)),
  en: EN_RAW.map(([l, w, e], i) => make('en', i, l, EN_NAMES[i], w, e)),
};

/** Hai chữ dễ nhầm với nhau (b/d, p/q...) thì không cho đứng cạnh nhau trong một lượt chọn. */
export function confusable(a, b) {
  if (a.id === b.id) return true;
  return LANGS[a.lang].confusable.some((g) => g.includes(a.lower) && g.includes(b.lower));
}
