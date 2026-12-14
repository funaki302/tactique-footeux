// Terrain : dessin, glisser-déposer, flèches, passes et lecture des étapes.

const ui = { tool: 'move', trails: false, playing: false, view: null, speed: 1, step: -1 };
let svg, G = {}, drag = null, defsKey = '', anim = 0;

// Surfaces de terrain : couleurs, matière, lignes et couleurs des flèches (lisibles sur chaque fond)
const SURFACES = [
  { id: 'herbe', label: 'Herbe naturelle', base: '#2a7f48', band: '#30894f', line: 'rgba(255,255,255,.88)', run: '#ffffff', pass: '#a8daf2' },
  { id: 'synth', label: 'Synthétique', base: '#1f9a49', band: '#27a954', line: '#ffffff', run: '#ffffff', pass: '#c9ecff',
    tx: '<pattern id="tx-synth" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1" fill="rgba(0,0,0,.2)"/><circle cx="6.5" cy="7" r=".8" fill="rgba(20,20,20,.18)"/><circle cx="7" cy="2" r=".6" fill="rgba(255,255,255,.12)"/></pattern>' },
  { id: 'stab', label: 'Stabilisé', base: '#b5845a', line: 'rgba(255,255,255,.92)', run: '#ffffff', pass: '#16365e', lg: ['#ffffff', '#a8daf2'],
    tx: '<pattern id="tx-stab" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="6" cy="8" r="1.6" fill="#9c6e46"/><circle cx="30" cy="5" r="1.1" fill="#d2a67c"/><circle cx="19" cy="22" r="1.4" fill="#8f633e"/><circle cx="40" cy="28" r="1.8" fill="#c99b70"/><circle cx="10" cy="36" r="1.2" fill="#a77a50"/><circle cx="33" cy="41" r="1" fill="#7f5734"/><circle cx="24" cy="12" r=".8" fill="#e0b993"/></pattern>' },
  { id: 'salle', label: 'Salle (parquet)', futsal: true, base: '#c8925a', line: '#fbf7ee', run: '#ffffff', pass: '#173e6e', lg: ['#ffffff', '#a8daf2'],
    tx: '<pattern id="tx-salle" width="260" height="68" patternUnits="userSpaceOnUse"><rect width="260" height="34" fill="#c38c54"/><rect y="34" width="260" height="34" fill="#cd9a62"/><path d="M0 34H260M0 68H260M70 0V34M200 34V68" stroke="rgba(90,55,25,.35)" stroke-width="1.5"/><path d="M10 12H60M90 22H180M20 50H150M215 46H255" stroke="rgba(120,75,35,.18)" stroke-width="1"/></pattern>' },
  { id: 'bitume', label: 'Bitume (city stade)', base: '#4a5159', line: '#f2f2f2', run: '#ffffff', pass: '#ffd34d',
    tx: '<pattern id="tx-bitume" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r="1" fill="rgba(255,255,255,.12)"/><circle cx="18" cy="3" r=".8" fill="rgba(0,0,0,.3)"/><circle cx="11" cy="17" r="1.2" fill="rgba(0,0,0,.25)"/><circle cx="23" cy="22" r=".9" fill="rgba(255,255,255,.1)"/></pattern>' },
  { id: 'noir', label: 'Tableau noir', base: '#21342b', line: 'rgba(255,255,255,.72)', run: '#ffffff', pass: '#ffe17a' },
  { id: 'blanc', label: 'Tableau blanc', base: '#f5f7fa', line: '#9fb0c3', run: '#172a46', pass: '#2f80c3', lg: ['#ffffff', '#5aa9e6'],
    tx: '<pattern id="tx-blanc" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="rgba(23,42,70,.07)" stroke-width="1.5"/></pattern>' },
];
const surf = id => SURFACES.find(x => x.id === (id || S.surface)) || SURFACES[0];

function field(id) {
  const f = surf(id), w = W + 40, h = H + 40;
  let s = (f.tx ? `<defs>${f.tx}</defs>` : '') + `<rect x="-20" y="-20" width="${w}" height="${h}" fill="${f.base}"/>`;
  if (f.band) { const band = h / 12; for (let i = 1; i < 12; i += 2) s += `<rect x="-20" y="${-20 + i * band}" width="${w}" height="${band}" fill="${f.band}"/>`; }
  if (f.tx) s += `<rect x="-20" y="-20" width="${w}" height="${h}" fill="url(#tx-${f.id})"/>`;
  if (f.futsal) return s + futsalLines(f.line);
  s += `<g fill="none" stroke="${f.line}" stroke-width="4">
<rect x="30" y="30" width="620" height="990"/><line x1="30" y1="525" x2="650" y2="525"/><circle cx="340" cy="525" r="91.5"/>
<rect x="138.5" y="30" width="403" height="165"/><rect x="248.5" y="30" width="183" height="55"/><path d="M267 195 A91.5 91.5 0 0 0 413 195"/>
<rect x="138.5" y="855" width="403" height="165"/><rect x="248.5" y="965" width="183" height="55"/><path d="M267 855 A91.5 91.5 0 0 1 413 855"/>
<rect x="303.4" y="8" width="73.2" height="22"/><rect x="303.4" y="1020" width="73.2" height="22"/>
<path d="M30 42 A12 12 0 0 0 42 30M638 30 A12 12 0 0 0 650 42M30 1008 A12 12 0 0 1 42 1020M638 1020 A12 12 0 0 1 650 1008"/></g>
<g fill="${f.line}"><circle cx="340" cy="525" r="5"/><circle cx="340" cy="140" r="5"/><circle cx="340" cy="910" r="5"/></g>`;
  return s;
}
// Lignes de futsal (lois du jeu de la FIFA), à l'échelle du terrain : 990 unités = 40 m, soit 24,75 unités par mètre.
// Le terrain fait alors 25 × 40 m. Mêmes buts (3 m) et même rectangle que le terrain à 11, pour garder les positions.
function futsalLines(line) {
  const m = 24.75, r6 = 6 * m, d10 = 10 * m, top = 30, bot = 1020, l = 303, rt = 377;
  // Surface : quarts de cercle de 6 m depuis chaque poteau, reliés par une ligne de 3,16 m
  const area = (y, k) => `M${l - r6} ${y}A${r6} ${r6} 0 0 ${k} ${l} ${y + (k ? -r6 : r6)}L${rt} ${y + (k ? -r6 : r6)}A${r6} ${r6} 0 0 ${k} ${rt + r6} ${y}`;
  // Zones de remplacement : repères à 5 et 10 m de la ligne médiane, le long de la touche gauche
  const sub = [-2, -1, 1, 2].map(k => `M10 ${525 + k * 5 * m}H30`).join('');
  const dots = [[340, top + r6], [340, bot - r6], [340, top + d10], [340, bot - d10],
    [340 - 5 * m, top + d10], [340 + 5 * m, top + d10], [340 - 5 * m, bot - d10], [340 + 5 * m, bot - d10]];
  return `<g fill="none" stroke="${line}" stroke-width="4">
<rect x="30" y="30" width="620" height="990"/><line x1="30" y1="525" x2="650" y2="525"/><circle cx="340" cy="525" r="${3 * m}"/>
<path d="${area(top, 0)}"/><path d="${area(bot, 1)}"/>
<rect x="303" y="8" width="74" height="22"/><rect x="303" y="1020" width="74" height="22"/>
<path d="M30 42 A12 12 0 0 0 42 30M638 30 A12 12 0 0 0 650 42M30 1008 A12 12 0 0 1 42 1020M638 1020 A12 12 0 0 1 650 1008"/>
<path d="${sub}"/></g>
<g fill="${line}"><circle cx="340" cy="525" r="5"/>${dots.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < 4 ? 5 : 3.5}"/>`).join('')}</g>`;
}
const markers = f => `<marker id="mRun" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="${f.run}"/></marker>
<marker id="mPass" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="${f.pass}"/></marker>`;
let surfKey = '';

function mountPitch(el) {
  svg = el;
  svg.setAttribute('viewBox', `-20 -20 ${W + 40} ${H + 40}`);
  svg.innerHTML = `<defs id="gDefs"></defs><defs id="gMk"></defs><g id="gField"></g><g id="gTrails"></g><g id="gOpp"></g><g id="gArrows"></g><g id="gHome"></g><g id="gBall"></g><g id="gDraft"></g>`;
  ['gDefs', 'gMk', 'gField', 'gTrails', 'gArrows', 'gOpp', 'gHome', 'gBall', 'gDraft'].forEach(id => { G[id] = svg.querySelector('#' + id); });
  svg.addEventListener('pointerdown', down);
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', () => { drag = null; G.gDraft.innerHTML = ''; });
}

function defs() {
  // Surface : terrain et pointes de flèches redessinés seulement quand elle change
  const f = surf();
  if (f.id !== surfKey) { surfKey = f.id; G.gField.innerHTML = field(); G.gMk.innerHTML = markers(f); svg.dataset.surface = f.id; }
  const uni = c => ({ pattern: 'uni', c: [c, c, c, c], trim: '#ffffff' });
  const key = JSON.stringify(S.kit) + JSON.stringify(S.gkKit) + S.oppColor + S.oppGkColor;
  if (key === defsKey) return;
  defsKey = key;
  // kh / ko : joueurs de champ ; kg / kog : gardiens ; ks : short
  G.gDefs.innerHTML = shirtSymbol('kh', S.kit) + shortsSymbol('ks', S.kit) + shirtSymbol('ko', uni(S.oppColor))
    + shirtSymbol('kg', S.gkKit) + shirtSymbol('kog', uni(S.oppGkColor));
}

// Courbes : une course peut avoir un point de contrôle (cx, cy) de courbe quadratique
const curved = a => a.cx != null;
const arrowD = a => curved(a) ? `M${a.x1} ${a.y1}Q${a.cx} ${a.cy} ${a.x2} ${a.y2}` : `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
const quad = (a, t) => ({ x: (1 - t) ** 2 * a.x1 + 2 * t * (1 - t) * a.cx + t * t * a.x2, y: (1 - t) ** 2 * a.y1 + 2 * t * (1 - t) * a.cy + t * t * a.y2 });
const midOf = a => curved(a) ? quad(a, 0.5) : { x: (a.x1 + a.x2) / 2, y: (a.y1 + a.y2) / 2 };
// Points intermédiaires d'une flèche (pour l'animation)
const arrowPts = a => curved(a) ? Array.from({ length: 20 }, (_, k) => quad(a, (k + 1) / 20)) : [{ x: a.x2, y: a.y2 }];
// Point de contrôle pour que la courbe passe par m (sinon ligne droite si m est presque sur la corde)
function bendThrough(a, m, tol = 14) {
  const dx = a.x2 - a.x1, dy = a.y2 - a.y1, L = Math.hypot(dx, dy) || 1;
  const dev = ((m.x - a.x1) * dy - (m.y - a.y1) * dx) / L;
  if (Math.abs(dev) < tol) return null;
  const t = Math.max(0.2, Math.min(0.8, ((m.x - a.x1) * dx + (m.y - a.y1) * dy) / (L * L))), k = 2 * t * (1 - t);
  return { cx: Math.round((m.x - (1 - t) ** 2 * a.x1 - t * t * a.x2) / k), cy: Math.round((m.y - (1 - t) ** 2 * a.y1 - t * t * a.y2) / k) };
}
function fitCurve(a, pts) {
  const dx = a.x2 - a.x1, dy = a.y2 - a.y1, L = Math.hypot(dx, dy) || 1;
  let best = null, bd = 0;
  pts.forEach(p => { const d = Math.abs((p.x - a.x1) * dy - (p.y - a.y1) * dx) / L; if (d > bd) { bd = d; best = p; } });
  return best ? bendThrough(a, best, 18) : null;
}

function arrowLine(a, i, op) {
  const pass = a.k === 'pass', d = arrowD(a);
  return `<g data-a="${i}"${op != null ? ` opacity="${op}"` : ''}><path d="${d}" fill="none" stroke="transparent" stroke-width="34"/>
<path d="${d}" fill="none" stroke="${pass ? surf().pass : surf().run}" stroke-width="5" stroke-linecap="round" ${pass ? 'stroke-dasharray="16 12"' : ''} marker-end="url(#${pass ? 'mPass' : 'mRun'})" opacity=".95"/></g>`;
}
// Poignées pour courber les courses (outil Course)
function handles() {
  if (ui.tool !== 'run' || ui.view) return '';
  return S.arrows.map((a, i) => {
    if (a.k !== 'run') return '';
    const m = midOf(a);
    return `<g class="bend" data-h="${i}"><circle cx="${m.x}" cy="${m.y}" r="24" fill="transparent"/><circle cx="${m.x}" cy="${m.y}" r="9" fill="#172a46" stroke="#fff" stroke-width="3"/></g>`;
  }).join('');
}

function shirt(p, i, team) {
  const sz = 80, pl = team === 'h' ? playerAt(i) : null;
  const num = team === 'h' ? (pl ? pl.num : '') : '';
  const name = team === 'h' ? (pl ? pl.name : 'Joueur ' + (i + 1)) : '';
  const holder = team === 'h' && S.ball.own === i && !ui.view;
  return `<g class="pl${holder ? ' holder' : ''}" data-t="${team}" data-i="${i}">
<ellipse cx="${p.x}" cy="${p.y + 38}" rx="26" ry="6" fill="rgba(0,0,0,.22)"/>
<circle cx="${p.x}" cy="${p.y + 4}" r="44" fill="transparent"/>
<use class="shirt" href="#${team === 'h' ? (i === 0 ? 'kg' : 'kh') : (i === 0 ? 'kog' : 'ko')}" x="${p.x - sz / 2}" y="${p.y - sz / 2}" width="${sz}" height="${sz}"/>
${num !== '' ? `<text class="num" x="${p.x}" y="${p.y + 19}" fill="${kitFor(i).num}" stroke="${kitFor(i).pattern === 'image' ? 'rgba(255,255,255,.8)' : kitFor(i).c[0]}">${esc(num)}</text>` : ''}
${name ? `<text class="nm" x="${p.x}" y="${p.y + 66}">${esc(name)}</text>` : ''}
${pl && S.roles && S.roles.cap === pl.id ? `<g class="cap"><circle cx="${p.x + 28}" cy="${p.y - 22}" r="13" fill="#f5c518" stroke="#172a46" stroke-width="3"/><text x="${p.x + 28}" y="${p.y - 16.5}">C</text></g>` : ''}</g>`;
}

function ball(b) {
  return `<g id="ball" data-t="b"><circle cx="${b.x}" cy="${b.y}" r="26" fill="transparent"/>
<ellipse cx="${b.x + 2}" cy="${b.y + 11}" rx="10" ry="3.5" fill="rgba(0,0,0,.3)"/>
<circle cx="${b.x}" cy="${b.y}" r="11" fill="#fff" stroke="#1b1b1b" stroke-width="2"/>
<path d="M${b.x} ${b.y - 4.5} l4.3 3.1 -1.6 5 h-5.4 l-1.6 -5Z" fill="#1b1b1b"/></g>`;
}

function trails() {
  const F = S.frames;
  if (!ui.trails || F.length < 2) return '';
  let s = '';
  const line = (pts, col, w, dash) => `<polyline points="${pts.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}" opacity=".8"/>`;
  S.home.forEach((_, i) => {
    const pts = F.map(f => f.home[i]).filter(Boolean);
    if (pts.some(p => p.x !== pts[0].x || p.y !== pts[0].y)) {
      s += line(pts, surf().pass, 4, '3 9');
      s += pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="5" fill="${surf().pass}"/>`).join('');
    }
  });
  if (S.showOpp) S.opp.forEach((_, i) => {
    const pts = F.map(f => f.opp[i]).filter(Boolean);
    if (pts.some(p => p.x !== pts[0].x || p.y !== pts[0].y)) s += line(pts, S.oppColor, 4, '3 9');
  });
  s += line(F.map(f => f.ball), surf().run, 3, '1 8');
  return s;
}

function draw() {
  if (!svg) return;
  defs();
  const v = ui.view || S;
  G.gTrails.innerHTML = trails();
  G.gArrows.innerHTML = ui.view ? (ui.view.arrows || []).map((a, i) => arrowLine(a, i, Math.max(0.12, 0.5 - 0.45 * (ui.view.done || 0)))).join('') : S.arrows.map((a, i) => arrowLine(a, i)).join('') + handles();
  G.gOpp.innerHTML = S.showOpp ? v.opp.map((p, i) => shirt(p, i, 'o')).join('') : '';
  G.gHome.innerHTML = v.home.map((p, i) => shirt(p, i, 'h')).join('');
  G.gBall.innerHTML = ball(v.ball);
  svg.classList.toggle('drawing', ui.tool === 'run' || ui.tool === 'pass');
  svg.classList.toggle('erasing', ui.tool === 'erase');
}

function pt(e) {
  const m = svg.getScreenCTM().inverse();
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  return { x: Math.max(-10, Math.min(W + 10, p.x)), y: Math.max(-10, Math.min(H + 10, p.y)) };
}
const posOf = (t, i) => t === 'h' ? S.home[i] : t === 'o' ? S.opp[i] : S.ball;

// Au doigt, on attrape le joueur (ou le ballon) le plus proche même si on le touche à côté
function nearestObj(p) {
  const R = 75, cand = [];
  if (Math.hypot(S.ball.x - p.x, S.ball.y - p.y) < 40) return { dataset: { t: 'b', i: '0' } };
  S.home.forEach((q, i) => cand.push(['h', i, q]));
  if (S.showOpp) S.opp.forEach((q, i) => cand.push(['o', i, q]));
  let best = null, bd = R;
  cand.forEach(([t, i, q]) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = { dataset: { t, i: String(i) } }; } });
  return best;
}
function down(e) {
  if (ui.playing || e.button > 0) return;
  const p = pt(e);
  let g = e.target.closest('[data-t]');
  if (!g && e.pointerType !== 'mouse' && ui.tool !== 'erase' && !e.target.closest('[data-h]')) {
    // Course enchaînée : partir du bout d'une flèche reste prioritaire
    const chain = (ui.tool === 'run' || ui.tool === 'pass') && S.arrows.some(a => a.k === ui.tool && Math.hypot(a.x2 - p.x, a.y2 - p.y) < 30);
    if (!chain) g = nearestObj(p);
  }
  if (ui.tool === 'erase') {
    const a = e.target.closest('[data-a]');
    if (a) { before(); S.arrows.splice(+a.dataset.a, 1); emit('pitch'); }
    return;
  }
  const hd = e.target.closest('[data-h]');
  if (hd && ui.tool === 'run') {
    drag = { kind: 'bend', i: +hd.dataset.h, moved: false };
    svg.setPointerCapture(e.pointerId); e.preventDefault();
    return;
  }
  if (ui.tool === 'run' || ui.tool === 'pass') {
    let s = p, t = null, i = -1;
    if (g && g.dataset.t !== 'b') { t = g.dataset.t; i = +g.dataset.i; const q = posOf(t, i); s = { x: q.x, y: q.y }; }
    else if (g && ui.tool === 'pass') { s = { x: S.ball.x, y: S.ball.y }; if (S.ball.own >= 0) { t = 'h'; i = S.ball.own; } }
    else {
      // Course enchaînée : on part de la fin d'une course existante
      const prevRun = S.arrows.find(a => a.k === ui.tool && Math.hypot(a.x2 - p.x, a.y2 - p.y) < 30);
      if (prevRun) s = { x: prevRun.x2, y: prevRun.y2 };
    }
    drag = { kind: 'arrow', x1: s.x, y1: s.y, x2: s.x, y2: s.y, t, i, pts: [] };
    svg.setPointerCapture(e.pointerId);
    return;
  }
  if (!g) return;
  const t = g.dataset.t, i = +g.dataset.i || 0, o = posOf(t, i);
  drag = { kind: 'obj', t, i, moved: false, sx: p.x, sy: p.y, dx: o.x - p.x, dy: o.y - p.y };
  svg.setPointerCapture(e.pointerId);
  e.preventDefault();
}

function move(e) {
  if (!drag) return;
  const p = pt(e);
  if (drag.kind === 'bend') {
    if (!drag.moved) { drag.moved = true; before(); }
    const a = S.arrows[drag.i], c = bendThrough(a, p, 8);
    if (c) { a.cx = c.cx; a.cy = c.cy; } else { delete a.cx; delete a.cy; }
    draw();
    return;
  }
  if (drag.kind === 'arrow') {
    drag.x2 = p.x; drag.y2 = p.y;
    const last = drag.pts[drag.pts.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 6) drag.pts.push(p);
    const a = { k: ui.tool, x1: drag.x1, y1: drag.y1, x2: p.x, y2: p.y };
    // Course : le tracé à main levée devient une courbe
    if (ui.tool === 'run') Object.assign(a, fitCurve(a, drag.pts) || {});
    G.gDraft.innerHTML = arrowLine(a, -1);
    return;
  }
  if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) < 8) return;
  if (!drag.moved) { drag.moved = true; before(); }
  const x = Math.round(p.x + drag.dx), y = Math.round(p.y + drag.dy);
  if (drag.t === 'b') { S.ball = { x, y, own: -1 }; }
  else {
    const arr = drag.t === 'h' ? S.home : S.opp;
    const old = arr[drag.i];
    S.arrows.forEach(a => { if (Math.abs(a.x1 - old.x) < 3 && Math.abs(a.y1 - old.y) < 3 && (a.t === drag.t || a.t == null)) { a.x1 = x; a.y1 = y; } });
    arr[drag.i] = { x, y };
    if (drag.t === 'h' && S.ball.own === drag.i) S.ball = { x: x + 30, y: y + 28, own: drag.i };
  }
  draw();
}

function up() {
  if (!drag) return;
  const d = drag; drag = null;
  if (d.kind === 'bend') { if (d.moved) emit('pitch'); return; }
  if (d.kind === 'arrow') {
    G.gDraft.innerHTML = '';
    if (Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 30) {
      before();
      const a = { k: ui.tool, x1: Math.round(d.x1), y1: Math.round(d.y1), x2: Math.round(d.x2), y2: Math.round(d.y2) };
      if (d.t) { a.t = d.t; a.p = d.i; }
      if (a.k === 'run') Object.assign(a, fitCurve(a, d.pts) || {});
      S.arrows.push(a);
      emit('pitch');
    }
    return;
  }
  if (d.moved) { emit('pitch'); return; }
  if (d.t === 'h') passTo(d.i);
}

const ease = t => t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
const rm = matchMedia('(prefers-reduced-motion: reduce)');

function passTo(i) {
  before();
  const from = { ...S.ball }, p = S.home[i], to = { x: p.x + 30, y: p.y + 28 };
  cancelAnimationFrame(anim);
  const t0 = performance.now(), D = rm.matches ? 1 : 380;
  const step = now => {
    const t = Math.min(1, (now - t0) / D), e = ease(t);
    S.ball = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, own: -1 };
    draw();
    if (t < 1) anim = requestAnimationFrame(step);
    else { S.ball = { ...to, own: i }; emit('pitch'); }
  };
  anim = requestAnimationFrame(step);
}

const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const lerpA = (A, B, t) => A.map((p, i) => lerp(p, B[i] || p, t));
const OFF = p => ({ x: p.x + 30, y: p.y + 28 });

// Joueur le plus proche d'un point (dans un rayon r), ou -1
function near(arr, p, r) {
  let b = -1, d = r;
  arr.forEach((q, i) => { const e = Math.hypot(q.x - p.x, q.y - p.y); if (e < d) { d = e; b = i; } });
  return b;
}
// Position le long d'une ligne brisée, u entre 0 et 1
function along(pts, u) {
  if (pts.length < 2) return pts[0];
  const L = []; let tot = 0;
  for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y); L.push(l); tot += l; }
  let d = u * tot;
  for (let k = 0; k < L.length; k++) { if (d <= L[k] || k === L.length - 1) return lerp(pts[k], pts[k + 1], L[k] ? Math.min(1, d / L[k]) : 1); d -= L[k]; }
  return pts[pts.length - 1];
}
function holderOf(st) {
  if (st.ball.own != null) return st.ball.own;
  return near(st.home, { x: st.ball.x - 30, y: st.ball.y - 28 }, 25);
}

// Une étape jouée : les courses déplacent les joueurs, les passes déplacent le ballon (l'une après l'autre).
function actionClip(st, step) {
  const showOpp = S.showOpp, cur = { h: cp(st.home), o: cp(st.opp) };
  const paths = { h: st.home.map(p => [p]), o: st.opp.map(p => [p]) };
  const passes = [], arrows = st.arrows || [];
  arrows.forEach(a => {
    const s = { x: a.x1, y: a.y1 }, e = { x: a.x2, y: a.y2 };
    if (a.k === 'pass') { passes.push({ e, from: a.t === 'h' && a.p >= 0 ? a.p : near(cur.h, s, 60) }); return; }
    let t = a.t, i = a.p;
    if (!(t === 'h' || t === 'o') || !(i >= 0) || (t === 'o' && !showOpp)) {
      i = near(cur.h, s, 55); t = 'h';
      if (i < 0 && showOpp) { i = near(cur.o, s, 55); t = 'o'; }
    }
    if (i < 0 || !cur[t][i]) return;
    paths[t][i].push(...arrowPts(a)); cur[t][i] = e;
  });
  // Receveur : le joueur qui sera le plus proche de l'arrivée de la passe (après les courses)
  // Une passe qui finit dans un but est un tir : pas de receveur
  const inGoal = e => (e.y <= 42 || e.y >= H - 12) && e.x > 290 && e.x < 390;
  passes.forEach(p => { p.to = inGoal(p.e) ? -1 : near(cur.h, p.e, 90); if (p.to >= 0) p.tgt = OFF(cur.h[p.to]); });
  const base = rm.matches ? 250 : 1300, slot = rm.matches ? 200 : 950;
  const T = Math.max(arrows.length ? base : 0, passes.length * slot), PS = passes.length ? T / passes.length : 0;
  const at = (side, i, t) => along(paths[side][i], T ? ease(Math.min(1, t / T)) : 1);
  const h0 = holderOf(st);
  function ballAt(t) {
    let hold = h0, free = { x: st.ball.x, y: st.ball.y };
    for (let j = 0; j < passes.length; j++) {
      const s0 = j * PS, s1 = s0 + PS, ps = passes[j];
      if (t < s0) break;
      if (hold < 0 && ps.from >= 0 && Math.hypot(free.x - OFF(st.home[ps.from]).x, free.y - OFF(st.home[ps.from]).y) < 40) hold = ps.from;
      const start = hold >= 0 ? OFF(at('h', hold, s0)) : free;
      const tgt = ps.to >= 0 ? OFF(at('h', ps.to, s1)) : ps.e;
      if (t < s1) { const e = ease((t - s0) / PS); return { x: start.x + (tgt.x - start.x) * e, y: start.y + (tgt.y - start.y) * e, own: -1 }; }
      hold = ps.to; free = tgt;
    }
    return hold >= 0 ? { ...OFF(at('h', hold, t)), own: hold } : { ...free, own: -1 };
  }
  const view = t => ({
    home: st.home.map((_, i) => at('h', i, t)), opp: st.opp.map((_, i) => at('o', i, t)),
    ball: ballAt(t), arrows, done: T ? Math.min(1, t / T) : 1,
  });
  const fin = view(T);
  return { T, step, at: view, end: { home: cp(fin.home), opp: cp(fin.opp), ball: { x: Math.round(fin.ball.x), y: Math.round(fin.ball.y), own: fin.ball.own }, arrows: [] } };
}
// Passage direct d'une position à une autre (étapes placées à la main)
function moveClip(a, b, step) {
  const T = rm.matches ? 300 : 1100;
  return { T, step, at: t => { const e = ease(t / T); return { home: lerpA(a.home, b.home, e), opp: lerpA(a.opp, b.opp, e), ball: lerp(a.ball, b.ball, e), arrows: [] }; } };
}
const samePos = (a, b) => a.home.every((p, i) => b.home[i] && Math.abs(p.x - b.home[i].x) < 2 && Math.abs(p.y - b.home[i].y) < 2)
  && (!S.showOpp || a.opp.every((p, i) => b.opp[i] && Math.abs(p.x - b.opp[i].x) < 2 && Math.abs(p.y - b.opp[i].y) < 2))
  && Math.abs(a.ball.x - b.ball.x) < 2 && Math.abs(a.ball.y - b.ball.y) < 2;

// Toutes les étapes enregistrées, puis le terrain actuel s'il contient une suite non enregistrée
function timeline() {
  const st = S.frames.map(f => ({ ...f, arrows: f.arrows || [] }));
  const clips = []; let prev = null;
  st.forEach((f, k) => {
    if (prev && !samePos(prev, f)) clips.push(moveClip(prev, f, k));
    const c = actionClip(f, k);
    if (c.T) clips.push(c);
    prev = c.end;
  });
  if (ui.step === -1 && S.arrows.length) {
    const cur = { home: S.home, opp: S.opp, ball: S.ball, arrows: S.arrows };
    if (prev && !samePos(prev, cur)) clips.push(moveClip(prev, cur, -1));
    const c = actionClip(cur, -1);
    if (c.T) clips.push(c);
  }
  return clips;
}
const canPlay = () => timeline().length > 0;

function run(clips, onEnd, hold = 700) {
  if (ui.playing || !clips.length) return false;
  ui.playing = true;
  const sp = ui.speed, PAUSE = 280;
  let c = 0, t0 = performance.now();
  const step = now => {
    if (!ui.playing) return;
    const cl = clips[c], t = Math.max(0, Math.min(cl.T, (now - t0) * sp));
    ui.view = cl.at(t); ui.step = cl.step; draw();
    if (t < cl.T) { anim = requestAnimationFrame(step); return; }
    c++;
    if (c < clips.length) { t0 = now + PAUSE / sp; anim = requestAnimationFrame(step); }
    else anim = setTimeout(() => { stop(); onEnd && onEnd(); }, hold);
  };
  anim = requestAnimationFrame(step);
  return true;
}
const play = onEnd => run(timeline(), onEnd);

// Une seule étape : celle ouverte (ou la suite tracée sur le terrain), depuis ce qu'on voit
function stepClips() {
  const cur = { home: S.home, opp: S.opp, ball: S.ball, arrows: S.arrows };
  const c = actionClip(cur, ui.step), clips = c.T ? [c] : [];
  const next = ui.step >= 0 && S.frames[ui.step + 1];
  if (next && !samePos(c.end, next)) clips.push(moveClip(c.end, next, ui.step + 1));
  return clips;
}
const playStep = onEnd => run(stepClips(), onEnd);

function stop() {
  cancelAnimationFrame(anim); clearTimeout(anim);
  ui.playing = false; ui.view = null; draw();
}
