// Chó con cứu hộ (tự vẽ bằng SVG, theo PuppyMascot.swift): mũ bảo hiểm vàng cam, khăn quàng cổ.
// Tâm trạng: idle (nhún nhẹ, chớp mắt), wave (vẫy tay), happy (nhảy, mắt cười), think (nghiêng đầu).

const VARIANTS = {
  cream: { fur: '#ffedcc', ear: '#edc794' },
  tan: { fur: '#edc28f', ear: '#c78f61' },
  gray: { fur: '#d9dbe0', ear: '#8c919e' },
};

const OUT = 'rgba(89,64,51,0.22)';
const DARK = '#402e26';

export function puppySVG({ mood = 'idle', variant = 'cream', size = 120 } = {}) {
  const c = VARIANTS[variant] || VARIANTS.cream;
  const happy = mood === 'happy';
  const ears = variant === 'tan'
    ? `<g class="ear-l" style="transform-origin:20px 50px"><path d="M9 50 Q9 27.6 20 22 Q31 27.6 31 50 Z" fill="${c.ear}" stroke="${OUT}" stroke-width="2"/></g>
       <g class="ear-r" style="transform-origin:80px 50px"><path d="M69 50 Q69 27.6 80 22 Q91 27.6 91 50 Z" fill="${c.ear}" stroke="${OUT}" stroke-width="2"/></g>`
    : `<g class="ear-l" style="transform-origin:14px 41px"><rect x="4" y="41" width="20" height="38" rx="10" fill="${c.ear}" stroke="${OUT}" stroke-width="2" transform="rotate(18 14 41)"/></g>
       <g class="ear-r" style="transform-origin:86px 41px"><rect x="76" y="41" width="20" height="38" rx="10" fill="${c.ear}" stroke="${OUT}" stroke-width="2" transform="rotate(-18 86 41)"/></g>`;
  const eye = (x) => happy
    ? `<path d="M${x - 6} 63 Q${x} 49 ${x + 6} 63" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`
    : `<g class="eye" style="transform-origin:${x}px 60px"><ellipse cx="${x}" cy="60" rx="5" ry="6" fill="${DARK}"/><circle cx="${x + 2}" cy="57" r="2" fill="#fff"/></g>`;
  const mouth = happy
    ? `<path d="M42 76 L58 76 Q50 94 42 76 Z" fill="#8c4040"/><ellipse cx="50" cy="84" rx="4" ry="3.5" fill="#ff9ead"/>`
    : `<path d="M43 78.5 Q46.5 84.5 50 78.5 Q53.5 84.5 57 78.5" fill="none" stroke="rgba(64,46,38,0.8)" stroke-width="2" stroke-linecap="round"/>`;
  const spot = variant === 'gray' ? `<ellipse cx="64" cy="60" rx="11" ry="10" fill="${c.ear}" opacity="0.8"/>` : '';
  const wave = mood === 'wave'
    ? `<g class="wave-paw" style="transform-origin:92px 76px"><ellipse cx="92" cy="66" rx="8" ry="10" fill="${c.fur}" stroke="${OUT}" stroke-width="2"/></g>` : '';
  return `<svg class="puppy mood-${mood}" viewBox="0 0 100 110" width="${size}" height="${size * 1.1}" aria-hidden="true">
    <ellipse cx="50" cy="106" rx="28" ry="4" fill="rgba(0,0,0,0.08)"/>
    <g class="pup-body">
      <g class="tail" style="transform-origin:76px 95px"><rect x="71.5" y="73" width="9" height="22" rx="4.5" fill="${c.ear}" stroke="${OUT}" stroke-width="2" transform="rotate(40 76 95)"/></g>
      <ellipse cx="50" cy="93" rx="28" ry="16" fill="${c.fur}" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="37" cy="105" rx="9" ry="5" fill="${c.fur}" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="63" cy="105" rx="9" ry="5" fill="${c.fur}" stroke="${OUT}" stroke-width="2"/>
    </g>
    <g class="pup-head">
      ${ears}
      <ellipse cx="50" cy="62" rx="40" ry="32" fill="${c.fur}" stroke="${OUT}" stroke-width="2"/>
      ${spot}
      <ellipse cx="50" cy="77" rx="18" ry="12" fill="#fffaf0"/>
      <circle cx="24" cy="74" r="6" fill="rgba(255,158,173,0.4)"/>
      <circle cx="76" cy="74" r="6" fill="rgba(255,158,173,0.4)"/>
      ${eye(36)}${eye(64)}
      <ellipse cx="50" cy="71" rx="6" ry="4" fill="${DARK}"/>
      ${mouth}
      <path d="M15 52 C15 31 85 31 85 52 Z" fill="#ffb833" stroke="${OUT}" stroke-width="2"/>
      <rect x="11" y="47.5" width="78" height="7" rx="3.5" fill="#f28c26"/>
      <circle cx="50" cy="38" r="5.5" fill="#fff" stroke="#f28c26" stroke-width="2"/>
      <path d="M30 90 L70 90 Q50 112 30 90 Z" fill="#66bfcc" stroke="${OUT}" stroke-width="1.5"/>
      ${wave}
    </g>
  </svg>`;
}

/** Đặt chó con vào một phần tử; trả về hàm đổi tâm trạng. */
export function mountPuppy(el, opts = {}) {
  let current = { mood: 'idle', variant: 'cream', size: 120, ...opts };
  const render = () => { el.innerHTML = puppySVG(current); };
  render();
  return (mood) => { if (mood !== current.mood) { current = { ...current, mood }; render(); } };
}
