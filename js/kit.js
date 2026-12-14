// Dessin des maillots : motifs générés en SVG, dans un repère 40 × 40.
const SHIRT = 'M13 3 L17 2 Q20 5.5 23 2 L27 3 L37.5 9.5 L33.8 17.6 L29.6 15 L29.6 38 Q20 39.6 10.4 38 L10.4 15 L6.2 17.6 L2.5 9.5 Z';
const SHORTS = 'M7 6 L33 6 L36 33 L22.6 34.6 L20 17 L17.4 34.6 L4 33 Z';

const PATTERNS = [
  ['montagne', 'Montagne'], ['uni', 'Uni'], ['rayures', 'Rayures'], ['cerceaux', 'Cerceaux'],
  ['moities', 'Moitiés'], ['echarpe', 'Écharpe'], ['degrade', 'Dégradé'], ['damier', 'Damier'],
];
// Nombre de couleurs utilisées par chaque motif
const USES = { montagne: 4, uni: 1, rayures: 2, cerceaux: 2, moities: 2, echarpe: 2, degrade: 3, damier: 2, image: 0 };

function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hx = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function ramp(stops, t) {
  const s = clamp(t) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s));
  return mix(stops[i], stops[i + 1], s - i);
}
const shade = (c, a) => a > 0 ? mix(c, '#ffffff', a) : mix(c, '#000000', -a);

// Motif « montagne » : facettes triangulaires qui passent du clair au foncé vers le bas.
function montagne(c) {
  const r = rng(8), cols = 8, rows = 8, x0 = -3, x1 = 43, y0 = 13, y1 = 41, P = [];
  for (let i = 0; i <= rows; i++) {
    P[i] = [];
    for (let j = 0; j <= cols; j++) {
      const edgeX = j === 0 || j === cols, edgeY = i === rows;
      P[i][j] = [x0 + (x1 - x0) * j / cols + (edgeX ? 0 : (r() - 0.5) * 4), y0 + (y1 - y0) * i / rows + (edgeY || i === 0 ? 0 : (r() - 0.5) * 3.2)];
    }
  }
  for (let j = 0; j <= cols; j++) P[0][j][1] = y0 + r() * 7;
  const stops = [c[0], c[1], c[2], c[3]];
  let s = '';
  const tri = pts => {
    const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    let t = (cy - y0) / (y1 - y0);
    t = clamp(t * 1.12 - 0.08 + (r() - 0.5) * 0.22);
    const col = shade(ramp(stops, t), (r() - 0.5) * 0.14);
    s += `<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${col}" stroke="${col}" stroke-width=".3"/>`;
  };
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = P[i][j], b = P[i][j + 1], d = P[i + 1][j], e = P[i + 1][j + 1];
    if (r() < 0.5) { tri([a, b, e]); tri([a, e, d]); } else { tri([a, b, d]); tri([b, e, d]); }
  }
  return s;
}

function body(k, id) {
  const c = k.c;
  switch (k.pattern) {
    case 'image': return k.img ? `<image href="${k.img}" x="2" y="1" width="36" height="38" preserveAspectRatio="xMidYMid slice"/>` : '';
    case 'montagne': return montagne(c);
    case 'rayures': { let s = ''; for (let x = 2; x < 40; x += 7) s += `<rect x="${x}" y="0" width="3.5" height="40" fill="${c[1]}"/>`; return s; }
    case 'cerceaux': { let s = ''; for (let y = 6; y < 40; y += 7) s += `<rect x="0" y="${y}" width="40" height="3.5" fill="${c[1]}"/>`; return s; }
    case 'moities': return `<rect x="20" y="0" width="20" height="40" fill="${c[1]}"/>`;
    case 'echarpe': return `<path d="M27 0 L36 0 L12 40 L3 40 Z" fill="${c[1]}"/>`;
    case 'degrade': return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs><rect width="40" height="40" fill="url(#${id}g)"/>`;
    case 'damier': { let s = ''; for (let y = 0; y < 40; y += 5) for (let x = 0; x < 40; x += 5) if (((x + y) / 5) % 2) s += `<rect x="${x}" y="${y}" width="5" height="5" fill="${c[1]}"/>`; return s; }
    default: return '';
  }
}

// Symbole réutilisable <use href="#id"> pour un maillot.
function shirtSymbol(id, k) {
  return `<symbol id="${id}" viewBox="0 0 40 40"><clipPath id="${id}c"><path d="${SHIRT}"/></clipPath>
<g clip-path="url(#${id}c)"><rect x="-2" y="-2" width="44" height="44" fill="${k.c[0]}"/>${body(k, id)}
<path d="M36.3 9 L32.7 16.9M3.7 9 L7.3 16.9" stroke="${k.trim}" stroke-width="1.4" fill="none"/></g>
<path d="M17 2 Q20 5.5 23 2" fill="none" stroke="${k.trim}" stroke-width="1.8"/>
<path d="${SHIRT}" fill="none" stroke="rgba(10,22,40,.5)" stroke-width=".7" stroke-linejoin="round"/></symbol>`;
}
function shortsSymbol(id, k) {
  return `<symbol id="${id}" viewBox="0 0 40 40"><path d="${SHORTS}" fill="${k.shorts}" stroke="rgba(10,22,40,.5)" stroke-width=".7" stroke-linejoin="round"/>
<path d="M7.3 9 L32.7 9" stroke="rgba(255,255,255,.18)" stroke-width="1"/></symbol>`;
}

// Réduit une image importée pour qu'elle tienne dans la sauvegarde du navigateur.
function shrinkImage(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const m = 320, s = Math.min(1, m / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        res(cv.toDataURL('image/png'));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
