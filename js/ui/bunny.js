// Thỏ con (tự vẽ bằng SVG, cùng nét với chó con): tai dài hồng, má hồng, răng thỏ, đuôi bông.
// Tâm trạng: idle (chớp mắt), chew (má phồng, miệng nhai), happy (mắt cười).

const FUR = '#fbf6ef';
const EAR_IN = '#ffc2cf';
const OUT = 'rgba(89,64,51,0.25)';
const DARK = '#402e26';

export function bunnySVG({ mood = 'idle', size = 120 } = {}) {
  const happy = mood === 'happy', chew = mood === 'chew';
  const eye = (x) => happy
    ? `<path d="M${x - 6} 64 Q${x} 54 ${x + 6} 64" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`
    : `<g class="b-eye" style="transform-origin:${x}px 62px"><ellipse cx="${x}" cy="62" rx="5" ry="6.2" fill="${DARK}"/><circle cx="${x + 2}" cy="59" r="2.1" fill="#fff"/></g>`;
  const mouth = chew
    ? `<g class="b-chew" style="transform-origin:50px 80px"><ellipse cx="50" cy="81" rx="5" ry="3.5" fill="#8c4040"/></g>`
    : `<path d="M44 78 Q47 82 50 78 Q53 82 56 78" fill="none" stroke="rgba(64,46,38,0.8)" stroke-width="2" stroke-linecap="round"/>
       <rect x="46.6" y="79.5" width="6.8" height="6" rx="1.6" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>
       <line x1="50" y1="80" x2="50" y2="85.5" stroke="${OUT}" stroke-width="1"/>`;
  const cheeks = chew ? 9.5 : 6.5;
  return `<svg class="bunny-svg mood-${mood}" viewBox="0 0 100 130" width="${size}" height="${size * 1.3}" aria-hidden="true">
    <ellipse cx="50" cy="126" rx="26" ry="4" fill="rgba(0,0,0,0.10)"/>
    <g class="b-body">
      <circle cx="76" cy="108" r="9" fill="#fff" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="50" cy="106" rx="25" ry="18" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="50" cy="109" rx="13" ry="11" fill="#fff"/>
      <ellipse cx="36" cy="122" rx="10" ry="5" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="64" cy="122" rx="10" ry="5" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
    </g>
    <g class="b-head">
      <g class="b-ear-l" style="transform-origin:38px 40px">
        <path d="M38 42 C24 30 22 4 31 2 C40 0 46 26 44 42 Z" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
        <path d="M37 38 C29 28 28 10 32 8 C37 7 40 24 40 38 Z" fill="${EAR_IN}"/>
      </g>
      <g class="b-ear-r" style="transform-origin:62px 40px">
        <path d="M62 42 C76 30 78 4 69 2 C60 0 54 26 56 42 Z" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
        <path d="M63 38 C71 28 72 10 68 8 C63 7 60 24 60 38 Z" fill="${EAR_IN}"/>
      </g>
      <ellipse cx="50" cy="66" rx="31" ry="27" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${50 - 20}" cy="75" r="${cheeks}" fill="rgba(255,158,173,0.45)"/>
      <circle cx="${50 + 20}" cy="75" r="${cheeks}" fill="rgba(255,158,173,0.45)"/>
      ${eye(39)}${eye(61)}
      <path d="M46 71 Q50 68 54 71 Q50 76 46 71 Z" fill="#ff8fa3"/>
      ${mouth}
    </g>
    <g class="b-paws">
      <ellipse cx="40" cy="96" rx="6" ry="5" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="60" cy="96" rx="6" ry="5" fill="${FUR}" stroke="${OUT}" stroke-width="2"/>
    </g>
  </svg>`;
}
