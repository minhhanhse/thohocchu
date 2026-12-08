// Màn hình chính: chó con chào, chọn ngôn ngữ, 3 nút rất to.
import { LANGS } from '../data/letters.js';
import { settings, save, completedCount, letters } from '../store.js';
import { play, speak } from '../audio.js';
import { mountPuppy } from '../ui/puppy.js';
import { parentGateButton, squish } from '../ui/common.js';
import { tower } from '../ui/game.js';

export function homeScreen(view, params, { go }) {
  const vi = () => settings.lang === 'vi';
  const render = () => {
    const done = completedCount(settings.lang), total = letters().length;
    view.innerHTML = `
      <header class="home-head">
        <div class="pup-slot" role="button" aria-label="Bạn chó con" tabindex="0"></div>
        <h1>${LANGS[settings.lang].title}</h1>
        <div class="gate-slot"></div>
      </header>
      <div class="lang-picker" role="radiogroup">
        ${Object.values(LANGS).map((l) => `<button role="radio" aria-checked="${l.code === settings.lang}" class="${l.code === settings.lang ? 'on' : ''}" data-lang="${l.code}">${l.label}</button>`).join('')}
      </div>
      <main class="home-buttons">
        <button class="home-btn" data-go="map" style="--c:#ff8c8c">
          <span class="icon">📖</span>
          <span class="txt"><b>${vi() ? 'Học chữ' : 'Letters'}</b><small>⭐ ${done}/${total} ${vi() ? 'chữ' : 'letters'}</small></span>
          <span class="arrow">▶</span>
        </button>
        <button class="home-btn" data-go="numbers" style="--c:#ff9e4d">
          <span class="icon">${tower(1, 16)}${tower(2, 16)}${tower(3, 16)}</span>
          <span class="txt"><b>${vi() ? 'Học số' : 'Numbers'}</b><small>${vi() ? 'Đếm, tô số, làm toán' : 'Count, trace, add'}</small></span>
          <span class="arrow">▶</span>
        </button>
        <button class="home-btn" data-go="games" style="--c:#b399f2">
          <span class="icon">🎮</span>
          <span class="txt"><b>${vi() ? 'Trò chơi' : 'Games'}</b><small>${vi() ? '6 trò vui' : '6 fun games'}</small></span>
          <span class="arrow">▶</span>
        </button>
      </main>`;
    const setMood = mountPuppy(view.querySelector('.pup-slot'), { mood: 'wave', size: 76 });
    setTimeout(() => setMood('idle'), 3000);
    const greet = () => {
      setMood('happy'); play('woof');
      setTimeout(() => speak(LANGS[settings.lang].greeting, settings.lang), 450);
      setTimeout(() => setMood('idle'), 2200);
    };
    view.querySelector('.pup-slot').addEventListener('click', greet);
    view.querySelector('.gate-slot').appendChild(parentGateButton(() => go('parent')));
    view.querySelectorAll('.lang-picker button').forEach((b) => b.addEventListener('click', () => {
      if (settings.lang === b.dataset.lang) return;
      settings.lang = b.dataset.lang; save(); play('pop'); render();
    }));
    view.querySelectorAll('[data-go]').forEach((b) => squish(b, () => go(b.dataset.go)));
    if (params.greet) { params.greet = false; setTimeout(greet, 500); }
  };
  render();
}
