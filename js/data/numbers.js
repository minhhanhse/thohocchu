// Bảng số 0–10 và cách gọi đồ vật trong câu toán. Chuyển từ Letter.numbers và MathGameView.swift.
import { PALETTE, LANGS } from './letters.js';

const OBJECTS = ['🧺', '🍎', '🐥', '🎈', '🌸', '⭐', '🐟', '🍓', '🦋', '🍪', '🐞'];
const PHOTOS = ['basket', 'apple', 'chick', 'balloon', 'flower', 'star', 'fish', 'strawberry', 'butterfly', 'cookie', 'ladybug'];
const NAMES = {
  vi: ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
};
const WORDS = {
  vi: ['không có gì', 'một quả táo', 'hai chú gà con', 'ba quả bóng bay', 'bốn bông hoa', 'năm ngôi sao',
    'sáu chú cá', 'bảy quả dâu', 'tám con bướm', 'chín cái bánh', 'mười con bọ rùa'],
  en: ['nothing', 'one apple', 'two chicks', 'three balloons', 'four flowers', 'five stars',
    'six fish', 'seven strawberries', 'eight butterflies', 'nine cookies', 'ten ladybugs'],
};

function make(lang, n) {
  const vi = lang === 'vi', sound = NAMES[lang][n];
  return {
    id: n, lang, value: n, isNumber: true,
    lower: String(n), upper: String(n), sound, word: WORDS[lang][n], emoji: OBJECTS[n],
    color: PALETTE[n % PALETTE.length],
    photo: `photos/${PHOTOS[n]}.jpg`,
    findPrompt: () => vi ? `Tìm số ${sound}` : `Find the number ${sound}`,
    tracePrompt: () => vi ? `Tô số ${sound}` : `Trace the number ${sound}`,
    praisePhrase: () => {
      const p = LANGS[lang].praises[Math.floor(Math.random() * 3)];
      return vi ? `${p} Số ${sound}` : `${p} ${sound}!`;
    },
    pageParts: [[sound, 350], [sound, 350], [sound, 600], [WORDS[lang][n], 100]],
    name: vi ? `Số ${sound}` : `Number ${n}`,
  };
}

export const NUMBERS = { vi: NAMES.vi.map((_, n) => make('vi', n)), en: NAMES.en.map((_, n) => make('en', n)) };

/** Cặp số dễ nhầm, không cho xuất hiện cùng lượt. */
export const CONFUSABLE_NUMBERS = [['6', '9'], ['1', '7']];

/** Đồ vật trong câu toán (chỉ số 1…10). edible: thỏ con "ăn mất", không thì "mang đi". */
export const NOUNS = [
  null,
  { vi: 'quả táo', cls: 'quả', en: 'apple', ens: 'apples', edible: true },
  { vi: 'chú gà con', cls: 'chú', en: 'chick', ens: 'chicks', edible: false },
  { vi: 'quả bóng bay', cls: 'quả', en: 'balloon', ens: 'balloons', edible: false },
  { vi: 'bông hoa', cls: 'bông', en: 'flower', ens: 'flowers', edible: false },
  { vi: 'ngôi sao', cls: 'ngôi', en: 'star', ens: 'stars', edible: false },
  { vi: 'chú cá', cls: 'chú', en: 'fish', ens: 'fish', edible: false },
  { vi: 'quả dâu', cls: 'quả', en: 'strawberry', ens: 'strawberries', edible: true },
  { vi: 'con bướm', cls: 'con', en: 'butterfly', ens: 'butterflies', edible: false },
  { vi: 'cái bánh', cls: 'cái', en: 'cookie', ens: 'cookies', edible: true },
  { vi: 'con bọ rùa', cls: 'con', en: 'ladybug', ens: 'ladybugs', edible: false },
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const name = (n, lang) => NAMES[lang][n];

export function nounPhrase(object, n, lang) {
  const noun = NOUNS[object];
  return lang === 'vi' ? `${name(n, lang)} ${noun.vi}` : `${name(n, lang)} ${n === 1 ? noun.en : noun.ens}`;
}

/** Câu nói của một câu toán { kind: 'add'|'sub', a, b, object }. */
export function mathLines(p, lang) {
  const noun = NOUNS[p.object], vi = lang === 'vi';
  const answer = p.kind === 'add' ? p.a + p.b : p.a - p.b;
  const A = name(p.a, lang), B = name(p.b, lang), C = name(answer, lang);
  if (p.kind === 'add') {
    return {
      intro: vi ? `${cap(nounPhrase(p.object, p.a, lang))}, thêm ${nounPhrase(p.object, p.b, lang)}.`
        : `${cap(nounPhrase(p.object, p.a, lang))} and ${B} more ${p.b === 1 ? noun.en : noun.ens}.`,
      story: null,
      question: vi ? `Tất cả là mấy ${noun.cls}?` : 'How many altogether?',
      solved: vi ? `${cap(A)} thêm ${B} là ${C}!` : `${cap(A)} and ${B} make ${C}!`,
    };
  }
  return {
    intro: vi ? `Có ${nounPhrase(p.object, p.a, lang)}.` : `There are ${nounPhrase(p.object, p.a, lang)}.`,
    story: vi ? `Thỏ con ${noun.edible ? 'ăn mất' : 'mang đi'} ${B} ${noun.cls}.` : `The bunny ${noun.edible ? 'ate' : 'took away'} ${B}.`,
    question: vi ? `Còn lại mấy ${noun.cls}?` : 'How many are left?',
    solved: vi ? `${cap(A)} bớt ${B} còn ${C}!` : `${cap(A)} take away ${B} is ${C}!`,
    // Hướng dẫn trừ (nút "Đếm cùng nhau" hoặc khi chọn sai).
    guideEaten: vi ? `Thỏ con ${noun.edible ? 'ăn mất' : 'mang đi'} mấy ${noun.cls}? Mình đếm nhé.` : `How many did the bunny take? Let's count.`,
    guideLeft: vi ? `Bây giờ đếm số ${noun.cls} còn lại.` : `Now count the ones that are left.`,
    guideSum: vi ? `${cap(A)} bớt ${B} còn ${C}.` : `${cap(A)} take away ${B} is ${C}.`,
  };
}

/** Mọi câu toán có thể có trong phạm vi `range` (dùng để thu sẵn giọng). */
export function allProblems(range) {
  const list = [];
  for (let object = 1; object <= 10; object++) {
    for (let a = 1; a < range; a++) for (let b = 1; b <= range - a; b++) list.push({ kind: 'add', a, b, object });
    for (let a = 2; a <= range; a++) for (let b = 1; b < a; b++) list.push({ kind: 'sub', a, b, object });
  }
  return list;
}

export function randomProblem(range, prev) {
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  for (let i = 0; i < 50; i++) {
    const object = rnd(1, 10);
    let p;
    if (Math.random() < 0.5) { const a = rnd(1, range - 1); p = { kind: 'add', a, b: rnd(1, range - a), object }; }
    else { const a = rnd(2, range); p = { kind: 'sub', a, b: rnd(1, a - 1), object }; }
    if (!prev || (p.object !== prev.object && !(p.kind === prev.kind && p.a === prev.a && p.b === prev.b))) return p;
  }
  return { kind: 'add', a: 1, b: 1, object: 1 };
}

export function mathChoices(answer, range) {
  const picked = [answer];
  for (const d of [1, -1, 2, -2, 3, -3].sort(() => Math.random() - 0.5)) {
    const n = answer + d;
    if (picked.length < 3 && n >= 0 && n <= range && !picked.includes(n)) picked.push(n);
  }
  return picked.sort(() => Math.random() - 0.5);
}

export const BIG_CELEBRATION = { vi: 'Bé giỏi quá! Đủ mười ngôi sao rồi!', en: 'Amazing! Ten stars!' };
