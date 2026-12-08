// Góc phụ huynh: câu hỏi cộng để chắc là người lớn, rồi tiến độ, cài đặt, nguồn ảnh.
import { LANGS, ALPHABETS } from '../data/letters.js';
import { settings, save, letters, completedLetters, status, resetProgress, state } from '../store.js';
import { play, speak, speakParts, hasVoice, voiceName } from '../audio.js';
import { houseButton, esc } from '../ui/common.js';

function question() {
  const a = 5 + Math.floor(Math.random() * 11), b = 5 + Math.floor(Math.random() * 11);
  const opts = new Set([a + b]);
  while (opts.size < 4) { const w = a + b + Math.floor(Math.random() * 11) - 5; if (w > 0) opts.add(w); }
  return { a, b, opts: [...opts].sort(() => Math.random() - 0.5) };
}

export function parentScreen(view, params, { go }) {
  const gate = (wrong = false) => {
    const q = question();
    view.innerHTML = `
      <div class="sheet gate">
        <button class="close-btn">Đóng</button>
        <h2>Dành cho phụ huynh</h2>
        <div class="q">${q.a} + ${q.b} = ?</div>
        <div class="opts">${q.opts.map((o) => `<button data-v="${o}">${o}</button>`).join('')}</div>
        <p class="muted">${wrong ? 'Chưa đúng, thử câu khác nhé.' : '&nbsp;'}</p>
      </div>`;
    view.querySelector('.close-btn').addEventListener('click', () => go('home'));
    view.querySelectorAll('.opts button').forEach((b) => b.addEventListener('click', () => {
      if (+b.dataset.v === q.a + q.b) corner(); else gate(true);
    }));
  };

  const corner = async () => {
    const credits = await fetch('photos/credits.json').then((r) => r.json()).catch(() => []);
    const langName = { vi: 'Tiếng Việt', en: 'Tiếng Anh' };
    const progressRows = Object.keys(LANGS).map((lang) => {
      const done = completedLetters(lang);
      const learning = letters(lang).filter((l) => status(l) === 'progress');
      return `<div class="row-block">
        <div class="row"><span>${langName[lang]}</span><b>Hoàn thành ${done.length}/${letters(lang).length}</b></div>
        <div class="${done.length ? 'stars-line' : 'muted'}">${done.length ? done.map((l) => `⭐ ${l.lower}`).join('&nbsp;&nbsp; ') : 'Bé chưa hoàn thành chữ nào.'}</div>
        ${learning.length ? `<div class="muted small">Đang học: ${learning.map((l) => l.lower).join(', ')}</div>` : ''}
      </div>`;
    }).join('');
    view.innerHTML = `
      <div class="sheet corner">
        <header class="sheet-head">${houseButton()}<h2>Góc phụ huynh</h2></header>
        <section><h3>Tiến độ</h3>${progressRows}
          <button class="danger" id="reset">Xoá tiến độ học</button></section>
        <section><h3>Học chữ</h3>
          <label class="switch"><input type="checkbox" id="unlock" ${settings.unlockAll ? 'checked' : ''}><span>Mở tất cả chữ</span></label>
          <p class="muted small">Mặc định bé học lần lượt: xong chữ này mới mở chữ sau. Bật để bé chọn chữ nào cũng được trên bản đồ.</p></section>
        <section><h3>Học số và làm toán</h3>
          <div class="row"><span>Số đã học (tô xong hoặc tìm đúng)</span><b>${state.numbers.length}/11</b></div>
          <div class="btn-row seg">Phạm vi làm toán:
            <button data-range="5" class="${settings.mathRange !== 10 ? 'on' : ''}">Trong 5</button>
            <button data-range="10" class="${settings.mathRange === 10 ? 'on' : ''}">Trong 10</button></div></section>
        <section><h3>Giọng đọc</h3>
          <label class="switch"><input type="checkbox" id="clips" ${settings.voiceClips !== false ? 'checked' : ''}><span>Giọng em bé thu sẵn (giống app iPad)</span></label>
          <p class="muted small">Đọc rõ, tròn chữ, giống nhau trên mọi máy. Tắt thì dùng giọng đọc có sẵn của máy/trình duyệt.</p>
          <div class="synth-opts" ${settings.voiceClips !== false ? 'hidden' : ''}>
            <label class="slider">Tốc độ đọc <input type="range" id="rate" min="0.6" max="1" step="0.05" value="${settings.rate}"></label>
            <label class="slider">Giọng em bé (cao giọng) <input type="range" id="pitch" min="1" max="2" step="0.1" value="${settings.pitch}"></label>
            <p class="muted small">Tiếng Việt: ${esc(voiceName('vi'))}${hasVoice('vi') ? '' : ' (máy chưa có giọng tiếng Việt; trên iPad/iPhone vào Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói để tải)'}. Tiếng Anh: ${esc(voiceName('en'))}.</p>
          </div>
          <div class="btn-row"><button id="test-vi">🔊 Thử tiếng Việt</button><button id="test-en">🔊 Thử tiếng Anh</button></div>
          <label class="switch"><input type="checkbox" id="sound" ${settings.sound ? 'checked' : ''}><span>Âm thanh vui (bụp, ting ting, pháo hoa)</span></label></section>
        <section><h3>Nguồn ảnh minh hoạ</h3>
          <p class="muted small">Ảnh thật có giấy phép dùng tự do (CC0 / public domain). Thiếu ảnh thì dùng emoji.</p>
          <ul class="credits">${credits.map((c) => `<li><b>${esc(c.key)}</b>: ${esc(c.title)}${c.creator ? ` – ${esc(c.creator)}` : ''} (${esc(c.license.toUpperCase())}, ${esc(c.source)})</li>`).join('')}</ul></section>
        <p class="muted small">Tiến độ chỉ lưu trong trình duyệt của máy này, không gửi đi đâu.</p>
      </div>`;
    view.querySelector('.house-btn').addEventListener('click', () => go('home'));
    view.querySelector('#reset').addEventListener('click', () => {
      if (confirm('Xoá hết chữ đã hoàn thành, các bước đang học dở và số đã học (tiếng Việt và tiếng Anh)? Không lấy lại được.')) {
        resetProgress(); corner();
      }
    });
    view.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => {
      settings.mathRange = +b.dataset.range; save();
      view.querySelectorAll('[data-range]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    view.querySelector('#unlock').addEventListener('change', (e) => { settings.unlockAll = e.target.checked; save(); });
    view.querySelector('#sound').addEventListener('change', (e) => { settings.sound = e.target.checked; save(); play('ting'); });
    const testVi = () => speakParts(ALPHABETS.vi[3].pageParts, 'vi');
    const testEn = () => speakParts(ALPHABETS.en[1].pageParts, 'en');
    view.querySelector('#clips').addEventListener('change', (e) => {
      settings.voiceClips = e.target.checked; save();
      view.querySelector('.synth-opts').hidden = e.target.checked;
      testVi();
    });
    view.querySelector('#rate').addEventListener('change', (e) => { settings.rate = +e.target.value; save(); testVi(); });
    view.querySelector('#pitch').addEventListener('change', (e) => { settings.pitch = +e.target.value; save(); speak('Chào bé!', 'vi'); });
    view.querySelector('#test-vi').addEventListener('click', testVi);
    view.querySelector('#test-en').addEventListener('click', testEn);
  };

  gate();
}
