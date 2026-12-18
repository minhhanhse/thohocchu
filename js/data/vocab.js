// Từ vựng 5 chữ đầu, mỗi chữ 3 từ (danh sách phụ huynh đã duyệt), kèm hình.
// Hình là emoji; từ nào emoji không có (na, ao, chăn, tằm, mận, cân) thì dùng hình vẽ SVG bên dưới.

// Mỗi từ: [chữ, ảnh thật trong photos/, hình dự phòng (emoji hoặc svg:tên) khi thiếu ảnh].
export const VOCAB = {
  vi: {
    'a': [['áo', 'v_shirt', '👕'], ['ao', 'v_pond', 'svg:ao'], ['na', 'v_sugar_apple', 'svg:na']],
    'ă': [['trăng', 'moon', '🌙'], ['chăn', 'v_blanket', 'svg:chan'], ['tằm', 'v_silkworm', 'svg:tam']],
    'â': [['ấm nước', 'teapot', '🫖'], ['cân', 'v_scale', 'svg:can'], ['mận', 'v_plum', 'svg:man']],
    'b': [['bò', 'cow', '🐄'], ['bóng bay', 'balloon', '🎈'], ['bánh mì', 'v_baguette', '🥖']],
    'c': [['cá', 'fish', '🐟'], ['cốc', 'v_cup', '🥛'], ['cây', 'v_tree', '🌳']],
  },
  en: {
    'a': [['ant', 'v_ant', '🐜'], ['apple', 'apple', '🍎'], ['airplane', 'v_airplane', '✈️']],
    'b': [['bear', 'v_bear', '🐻'], ['ball', 'ball', '⚽'], ['banana', 'v_banana', '🍌']],
    'c': [['cat', 'cat', '🐱'], ['car', 'car', '🚗'], ['cake', 'v_cake', '🎂']],
    'd': [['dog', 'dog', '🐶'], ['duck', 'v_duck', '🦆'], ['drum', 'v_drum', '🥁']],
    'e': [['elephant', 'elephant', '🐘'], ['egg', 'v_egg', '🥚'], ['ear', 'v_ear', '👂']],
  },
};

// Danh sách ảnh có trong photos/ (tên không đuôi). Ảnh nào chưa có thì dùng hình dự phòng.
export const VOCAB_PHOTOS = new Set(['apple', 'ball', 'balloon', 'car', 'cat', 'cow', 'dog', 'elephant', 'fish', 'moon', 'teapot', 'v_airplane', 'v_ant', 'v_baguette', 'v_banana', 'v_bear', 'v_blanket', 'v_cake', 'v_cup', 'v_drum', 'v_duck', 'v_ear', 'v_egg', 'v_plum', 'v_pond', 'v_scale', 'v_shirt', 'v_silkworm', 'v_sugar_apple', 'v_tree']);

// Hình vẽ tay (SVG, khung 100×100), màu tươi, viền mềm như emoji.
const ART = {
  // Ao: mặt nước xanh, lá sen, bông sen hồng, khóm cỏ.
  ao: `<defs><radialGradient id="aoW" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#8fd8ff"/><stop offset="1" stop-color="#3a9be0"/></radialGradient></defs>
    <ellipse cx="50" cy="64" rx="46" ry="26" fill="#7cc66a"/>
    <ellipse cx="50" cy="63" rx="39" ry="20" fill="url(#aoW)"/>
    <path d="M24 62q8-4 16 0M54 70q8-4 16 0M60 56q6-3 12 0" stroke="#d8f2ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M30 70a10 5 0 1 0 14 -3l-7 3z" fill="#3fa34d"/>
    <g transform="translate(64 60)"><path d="M0 0c-6-4-8-12-2-16c2 6 4 10 2 16z" fill="#ff9ec4"/><path d="M0 0c6-4 8-12 2-16c-2 6-4 10-2 16z" fill="#ff9ec4"/><path d="M0 0c-3-6-2-14 0-18c2 4 3 12 0 18z" fill="#ff7bb0"/></g>
    <g stroke="#3f9b3f" stroke-width="3" stroke-linecap="round"><path d="M14 58q-2-16 2-26"/><path d="M19 58q2-14 8-22"/><path d="M86 60q2-14-2-24"/></g>
    <ellipse cx="16" cy="31" rx="2.6" ry="6" fill="#8a5a33"/><ellipse cx="84" cy="35" rx="2.6" ry="6" fill="#8a5a33"/>`,
  // Na: quả xanh, vỏ nhiều mắt tròn mấp mô, cuống nâu, một lá.
  na: `<defs><radialGradient id="naG" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#d4ec9a"/><stop offset="1" stop-color="#78b043"/></radialGradient>
      <clipPath id="naC"><path d="M50 26c20 0 36 14 36 34c0 18-14 30-36 30S14 78 14 60c0-20 16-34 36-34z"/></clipPath></defs>
    <path d="M50 26c20 0 36 14 36 34c0 18-14 30-36 30S14 78 14 60c0-20 16-34 36-34z" fill="#5f9a32"/>
    <g clip-path="url(#naC)" fill="url(#naG)" stroke="#4f8a28" stroke-width="1.6"><circle cx="40" cy="34" r="7.2"/><circle cx="52" cy="34" r="7.2"/><circle cx="64" cy="34" r="7.2"/><circle cx="30" cy="44" r="7.2"/><circle cx="42" cy="44" r="7.2"/><circle cx="54" cy="44" r="7.2"/><circle cx="66" cy="44" r="7.2"/><circle cx="76" cy="44" r="7.2"/><circle cx="24" cy="55" r="7.2"/><circle cx="36" cy="55" r="7.2"/><circle cx="48" cy="55" r="7.2"/><circle cx="60" cy="55" r="7.2"/><circle cx="72" cy="55" r="7.2"/><circle cx="82" cy="55" r="7.2"/><circle cx="22" cy="66" r="7.2"/><circle cx="34" cy="66" r="7.2"/><circle cx="46" cy="66" r="7.2"/><circle cx="58" cy="66" r="7.2"/><circle cx="70" cy="66" r="7.2"/><circle cx="80" cy="66" r="7.2"/><circle cx="28" cy="77" r="7.2"/><circle cx="40" cy="77" r="7.2"/><circle cx="52" cy="77" r="7.2"/><circle cx="64" cy="77" r="7.2"/><circle cx="74" cy="77" r="7.2"/><circle cx="40" cy="86" r="7.2"/><circle cx="52" cy="86" r="7.2"/><circle cx="62" cy="86" r="7.2"/></g>
    <path d="M50 26c20 0 36 14 36 34c0 18-14 30-36 30S14 78 14 60c0-20 16-34 36-34z" fill="none" stroke="#4f8a28" stroke-width="2"/>
    <ellipse cx="34" cy="46" rx="6" ry="9" fill="#fff" opacity="0.22" transform="rotate(25 34 46)"/>
    <path d="M50 28q-1-10 4-15" stroke="#7a4b2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M54 14c10-6 22-2 26 4c-10 4-20 4-26-4z" fill="#4caf50"/>`,
  // Chăn: chăn bông gấp đôi, ô trần chỉ, một góc lật.
  chan: `<defs><linearGradient id="chG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3c8"/><stop offset="1" stop-color="#ff7fa3"/></linearGradient></defs>
    <rect x="10" y="30" width="80" height="54" rx="12" fill="url(#chG)"/>
    <rect x="10" y="30" width="80" height="16" rx="8" fill="#fff4c2"/>
    <g stroke="#e8557d" stroke-width="1.8" stroke-dasharray="3 3" fill="none"><path d="M10 64h80M37 46v38M63 46v38"/></g>
    <g fill="#fff" opacity="0.9"><circle cx="23" cy="55" r="3"/><circle cx="50" cy="74" r="3"/><circle cx="77" cy="55" r="3"/><circle cx="23" cy="75" r="2.4"/><circle cx="77" cy="75" r="2.4"/><circle cx="50" cy="55" r="2.4"/></g>
    <path d="M90 66v8c0 6-4 10-10 10h-10z" fill="#ffd1de"/><path d="M90 66l-20 18" stroke="#e8557d" stroke-width="1.5"/>`,
  // Tằm: con sâu trắng nhiều đốt, mắt tròn, bò trên lá dâu.
  tam: `<path d="M8 78c18-26 58-34 86-14c-28 18-62 22-86 14z" fill="#5cb85c"/><path d="M12 77c26-6 52-8 78-13" stroke="#3d8b3d" stroke-width="2" fill="none"/>
    <g fill="#fbf7ea" stroke="#d9cfae" stroke-width="1.5">
      <circle cx="26" cy="62" r="9"/><circle cx="38" cy="58" r="10"/><circle cx="51" cy="55" r="10.5"/><circle cx="64" cy="54" r="11"/><circle cx="77" cy="50" r="12.5"/></g>
    <g fill="#e8dcb8"><circle cx="38" cy="66" r="2"/><circle cx="51" cy="64" r="2"/><circle cx="64" cy="64" r="2"/></g>
    <circle cx="75" cy="46" r="3.2" fill="#3b2a20"/><circle cx="84" cy="46" r="3.2" fill="#3b2a20"/>
    <circle cx="76" cy="45" r="1" fill="#fff"/><circle cx="85" cy="45" r="1" fill="#fff"/>
    <path d="M77 54q4 3 8 0" stroke="#3b2a20" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <circle cx="71" cy="52" r="2.5" fill="#ffb3c1" opacity="0.8"/>`,
  // Mận: quả mận đỏ tím tròn, rãnh giữa, cuống và lá.
  man: `<defs><radialGradient id="mnG" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#ff6f8e"/><stop offset="0.6" stop-color="#c2185b"/><stop offset="1" stop-color="#7b1040"/></radialGradient></defs>
    <path d="M50 28c20-6 36 8 36 28c0 20-16 32-36 32S14 76 14 56c0-20 16-34 36-28z" fill="url(#mnG)"/>
    <path d="M50 30q-6 26 2 56" stroke="#8c1446" stroke-width="2.5" fill="none" opacity="0.6"/>
    <ellipse cx="34" cy="46" rx="6" ry="9" fill="#fff" opacity="0.28" transform="rotate(25 34 46)"/>
    <path d="M50 30q0-12 6-18" stroke="#6b4423" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M56 14c8-8 22-6 26 0c-10 6-20 6-26 0z" fill="#4caf50"/>`,
  // Cân: cân đồng hồ, đĩa trên, mặt số có kim.
  can: `<rect x="22" y="34" width="56" height="52" rx="12" fill="#ff6b6b"/>
    <rect x="22" y="76" width="56" height="10" rx="5" fill="#e04848"/>
    <rect x="44" y="26" width="12" height="10" fill="#9aa5b1"/>
    <ellipse cx="50" cy="24" rx="34" ry="7" fill="#cfd8e0"/><ellipse cx="50" cy="22" rx="34" ry="6" fill="#eef3f7"/>
    <circle cx="50" cy="58" r="17" fill="#fff" stroke="#f2c94c" stroke-width="3"/>
    <g stroke="#7a8794" stroke-width="2" stroke-linecap="round"><path d="M50 43v4M35 58h4M61 58h4M39 47l3 3M61 47l-3 3"/></g>
    <path d="M50 58l7-10" stroke="#e53935" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="58" r="3" fill="#3b2a20"/>`,
};

/** Hình của một từ: emoji hoặc hình vẽ. */
export function vocabPic(item, cls = '') {
  if (item.photo && VOCAB_PHOTOS.has(item.photo)) {
    return `<img class="v-photo ${cls}" src="photos/${item.photo}.jpg" alt="${item.word}" draggable="false">`;
  }
  if (item.pic.startsWith('svg:')) {
    return `<svg class="v-art ${cls}" viewBox="0 0 100 100" role="img" aria-label="${item.word}">${ART[item.pic.slice(4)]}</svg>`;
  }
  return `<span class="v-emoji ${cls}" role="img" aria-label="${item.word}">${item.pic}</span>`;
}

export function vocabFor(lang, lower) {
  return (VOCAB[lang][lower] || []).map(([word, photo, pic]) => ({ word, photo, pic }));
}

/** Câu đọc trong các trò. */
export const VOCAB_LINES = {
  vi: {
    intro: (s) => `Cùng học từ có chữ ${s} nào!`,
    touch: (w) => `Chạm vào ${w}!`,
    feedIntro: 'Chó con đói rồi!',
    feed: (w) => `Đưa ${w} cho chó con nào!`,
    yum: 'Ngon quá!',
    listenTitle: 'Nghe và chạm', feedTitle: 'Cho chó con ăn', meetTitle: 'Làm quen',
    box: 'Hộp từ vựng', boxIntro: 'Mở hộp từ vựng nào!',
  },
  en: {
    intro: (s) => `Words with ${s}!`,
    touch: (w) => `Touch the ${w}!`,
    feedIntro: 'The puppy is hungry!',
    feed: (w) => `Give the puppy the ${w}!`,
    yum: 'Yummy!',
    listenTitle: 'Listen and touch', feedTitle: 'Feed the puppy', meetTitle: 'Meet the words',
    box: 'Word box', boxIntro: 'Open the word box!',
  },
};
