// État de l'application, historique (annuler / rétablir) et sauvegarde locale.
const W = 680, H = 1050;

const FORMATIONS = {
  5: ['2-1-1', '1-2-1', '2-2', '3-1', '1-1-2'],
  7: ['3-2-1', '2-3-1', '3-1-2', '2-1-2-1', '3-3', '2-2-2', '1-3-2', '2-1-3'],
  9: ['3-3-2', '3-2-3', '2-4-2', '3-4-1', '4-3-1', '4-2-2', '3-1-3-1', '2-3-3'],
  11: ['4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '4-1-4-1', '4-4-1-1', '3-4-3', '5-3-2', '5-4-1', '4-1-2-1-2', '3-4-1-2', '4-3-2-1'],
};

// Formations personnalisées, gardées sur cet appareil : [{name, fmt, base, pts}]
// base = système équivalent (ex. « 3-1-2 ») pour nommer les postes ; pts = positions, gardien d'abord.
const FKEY = 'tactique-formations-v1';
let CUSTOM = (() => { try { return JSON.parse(localStorage.getItem(FKEY)) || []; } catch (e) { return []; } })();
function saveCustom() { try { localStorage.setItem(FKEY, JSON.stringify(CUSTOM)); return true; } catch (e) { return false; } }
const curS = () => { try { return S; } catch (e) { return null; } }; // S n'existe pas encore pendant le chargement
function customOf(f) {
  const s = curS();
  if (s && s.customF && s.customF.name === f) return s.customF;
  return CUSTOM.find(c => c.name === f && (!s || c.fmt === s.fmt)) || null;
}
const baseOf = f => (customOf(f) || {}).base || f;
// Système équivalent à des positions : joueurs de champ groupés en lignes, du fond vers l'avant
function lineOrder(pts) {
  const idx = pts.map((p, i) => i).slice(1).sort((a, b) => pts[b].y - pts[a].y);
  const rows = [];
  idx.forEach(i => { const r = rows[rows.length - 1]; if (r && pts[r[r.length - 1]].y - pts[i].y < 70) r.push(i); else rows.push([i]); });
  rows.forEach(r => r.sort((a, b) => pts[a].x - pts[b].x));
  return { order: [0, ...rows.flat()], base: rows.map(r => r.length).join('-') };
}

const ROSTER = [
  ['Toavina', 1, 'Gardien, défenseur central'],
  ['Itokiana', 2, 'Latéral gauche ou droit'],
  ['Davida', 4, 'Défenseur central'],
  ['Hery', 3, 'Latéral droit, ailier droit'],
  ['Funaki', 11, 'Ailier gauche, pivot'],
  ['Tiavina', 7, 'Attaquant droit ou gauche'],
  ['Nandrandraina', 9, 'Pivot, ailier gauche'],
  ['Goldman', 10, 'Ailier, gardien'],
  ['Fiantso', 5, 'Latéral gauche'],
  ['Max', 6, 'Latéral gauche ou droit'],
];

const DEFAULT_KIT = {
  pattern: 'montagne',
  c: ['#ffffff', '#a8daf2', '#2f80c3', '#1a2c4c'],
  trim: '#ffffff', shorts: '#1b2640', num: '#1a2c4c', img: null,
};

// Maillot du gardien : différent de celui des joueurs de champ
const DEFAULT_GK = { pattern: 'uni', c: ['#f2b01e', '#1f2b3d', '#f7d36b', '#1f2b3d'], trim: '#1f2b3d', num: '#1f2b3d' };
const DEFAULT_OPP_GK = '#2f9e5b';
// Maillot à utiliser pour un poste (le poste 0 est toujours le gardien)
const kitFor = i => i === 0 ? S.gkKit : S.kit;

function layout(f) {
  const c = customOf(f); if (c) return c.pts.map(p => ({ x: p.x, y: p.y }));
  const rows = f.split('-').map(Number), R = rows.length;
  const pts = [{ x: 340, y: 985 }];
  rows.forEach((c, k) => {
    const y = R > 1 ? 870 - k * (300 / (R - 1)) : 720;
    for (let j = 0; j < c; j++) pts.push({ x: Math.round(90 + (j + 0.5) * 500 / c), y: Math.round(y) });
  });
  return pts;
}
const mirror = a => a.map(p => ({ x: W - p.x, y: H - p.y }));
const cp = a => a.map(p => ({ x: p.x, y: p.y }));
const snap = s => ({ home: cp(s.home), opp: cp(s.opp), ball: { x: s.ball.x, y: s.ball.y, own: s.ball.own ?? -1 }, arrows: structuredClone(s.arrows || []) });

function roleOf(formation, i) {
  if (i === 0) return 'Gardien';
  const rows = baseOf(formation).split('-').map(Number), R = rows.length;
  const names = R === 1 ? ['Joueur'] : R === 2 ? ['Défense', 'Attaque'] : R === 3 ? ['Défense', 'Milieu', 'Attaque'] : R === 4 ? ['Défense', 'Milieu défensif', 'Milieu offensif', 'Attaque'] : ['Défense', 'Milieu défensif', 'Milieu', 'Milieu offensif', 'Attaque'];
  let n = i - 1;
  for (let k = 0; k < R; k++) { if (n < rows[k]) return names[k]; n -= rows[k]; }
  return '';
}

function sample() {
  const home = layout('3-2-1');
  const at = (moves, ballOn) => {
    const h = cp(home);
    Object.entries(moves).forEach(([i, p]) => { h[i] = { x: p[0], y: p[1] }; });
    return { home: h, opp: mirror(layout('3-2-1')), ball: { x: h[ballOn].x + 30, y: h[ballOn].y + 28 } };
  };
  const f2 = { 1: [130, 770], 4: [150, 610], 5: [525, 570], 6: [330, 480] };
  const f3 = { 1: [150, 700], 4: [110, 390], 5: [520, 410], 6: [360, 330] };
  const f4 = { 1: [150, 700], 4: [120, 250], 5: [470, 240], 6: [330, 185] };
  return {
    frames: [at({}, 0), at(f2, 1), at({ ...f2, ...f3 }, 4), at({ ...f2, ...f3, ...f4 }, 6)],
    arrows: [],
  };
}

function defaultState() {
  const roster = ROSTER.map(([name, num, pos], i) => ({ id: 'p' + i, name, num: String(num), pos }));
  const smp = sample();
  return {
    v: 1, team: 'Mon équipe', name: 'Exemple : relance côté gauche',
    roster, fmt: 7, formation: '3-2-1',
    lineup: roster.slice(0, 7).map(p => p.id),
    home: layout('3-2-1'), opp: mirror(layout('3-2-1')), showOpp: false,
    ball: { x: 370, y: 1013, own: 0 },
    arrows: smp.arrows, frames: smp.frames,
    kit: structuredClone(DEFAULT_KIT), oppColor: '#d93a3a',
    gkKit: structuredClone(DEFAULT_GK), oppGkColor: DEFAULT_OPP_GK,
    surface: 'herbe',                // type de terrain (voir SURFACES dans pitch.js)
    roles: {},                       // capitaine et tireurs : {cap, ck, fk, pk} = id de joueur
  };
}

const KEY = 'tactique-pro-v1', LIB = 'tactique-pro-lib-v1';
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.home) return s; } catch (e) {}
  return null;
}
let S = load() || defaultState();
if (!S.roles) S.roles = {};
if (!S.surface) S.surface = 'herbe';
if (!S.gkKit) S.gkKit = structuredClone(DEFAULT_GK);
if (!S.oppGkColor) S.oppGkColor = DEFAULT_OPP_GK;

let undo = [], redo = [];
const subs = [];
const on = f => subs.push(f);
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function emit(what) {
  save();
  subs.forEach(f => f(what));
}
function before() {
  undo.push(JSON.stringify(S));
  if (undo.length > 80) undo.shift();
  redo = [];
}
function doUndo() { if (!undo.length) return; redo.push(JSON.stringify(S)); S = JSON.parse(undo.pop()); S.roles = S.roles || {}; S.gkKit = S.gkKit || structuredClone(DEFAULT_GK); S.oppGkColor = S.oppGkColor || DEFAULT_OPP_GK; emit('all'); }
function doRedo() { if (!redo.length) return; undo.push(JSON.stringify(S)); S = JSON.parse(redo.pop()); emit('all'); }
const canUndo = () => undo.length > 0;
const canRedo = () => redo.length > 0;

function setFormat(fmt, formation) {
  before();
  const n = fmt;
  const used = S.lineup.filter(Boolean).slice(0, n);
  const bench = S.roster.map(p => p.id).filter(id => !used.includes(id));
  const lineup = [];
  for (let i = 0; i < n; i++) lineup.push(used[i] || bench.shift() || null);
  S.fmt = fmt; S.formation = formation; S.lineup = lineup;
  const c = CUSTOM.find(x => x.name === formation && x.fmt === fmt);
  if (c) S.customF = structuredClone(c); else if (FORMATIONS[fmt].includes(formation)) delete S.customF;
  S.home = layout(formation); S.opp = mirror(layout(formation));
  S.ball = { x: 340, y: 525, own: -1 };
  S.frames = [];
  emit('all');
}

const playerAt = i => S.roster.find(p => p.id === S.lineup[i]) || null;

const PICK = ['name', 'fmt', 'formation', 'customF', 'lineup', 'home', 'opp', 'showOpp', 'ball', 'arrows', 'frames'];
function library() { try { return JSON.parse(localStorage.getItem(LIB)) || []; } catch (e) { return []; } }
function setLibrary(l) { try { localStorage.setItem(LIB, JSON.stringify(l)); return true; } catch (e) { return false; } }
function saveTactic(name) {
  S.name = name;
  const data = {}; PICK.forEach(k => { data[k] = structuredClone(S[k]); });
  const l = library(), i = l.findIndex(t => t.name === name);
  const item = { name, data, at: Date.now() };
  if (i >= 0) l[i] = item; else l.unshift(item);
  const ok = setLibrary(l); emit('lib'); return ok ? (i >= 0 ? 'updated' : 'saved') : 'full';
}
function openTactic(name) {
  const t = library().find(x => x.name === name); if (!t) return;
  before(); delete S.customF; Object.assign(S, structuredClone(t.data));
  S.lineup = S.lineup.map(id => S.roster.some(p => p.id === id) ? id : null);
  emit('all');
}
function deleteTactic(name) { setLibrary(library().filter(t => t.name !== name)); emit('lib'); }
function newTactic() {
  before();
  S.name = 'Nouvelle tactique'; S.arrows = []; S.frames = [];
  S.home = layout(S.formation); S.opp = mirror(layout(S.formation));
  S.ball = { x: 340, y: 525, own: -1 };
  emit('all');
}

// Enregistre la disposition actuelle comme formation personnalisée et l'utilise si possible
function saveFormation(name) {
  name = name.trim();
  if (!name) return { err: 'Donnez un nom à la formation.' };
  if (FORMATIONS[S.fmt].includes(name)) return { err: `« ${name} » existe déjà dans les systèmes de base. Choisissez un autre nom.` };
  const { order, base } = lineOrder(S.home);
  const pts = order.map(i => ({ x: Math.round(S.home[i].x), y: Math.round(S.home[i].y) }));
  const f = { name, fmt: S.fmt, base, pts };
  const k = CUSTOM.findIndex(c => c.name === name && c.fmt === S.fmt);
  if (k >= 0) CUSTOM[k] = f; else CUSTOM.push(f);
  if (!saveCustom()) return { err: 'Enregistrement impossible : la mémoire du navigateur est pleine.' };
  // Sans étapes, on l'applique tout de suite : postes renumérotés de l'arrière vers l'avant
  if (!S.frames.length) {
    before();
    const remap = i => order.indexOf(i);
    S.home = order.map(i => S.home[i]); S.lineup = order.map(i => S.lineup[i]);
    if (S.ball.own >= 0) S.ball.own = remap(S.ball.own);
    S.arrows.forEach(a => { if (a.t === 'h' && a.p >= 0) a.p = remap(a.p); });
    S.formation = name; S.customF = structuredClone(f);
    emit('all');
    return { ok: `Formation « ${name} » (${base}) enregistrée et utilisée.` };
  }
  emit('lib');
  return { ok: `Formation « ${name} » (${base}) enregistrée. Choisissez-la dans « Système » pour l'utiliser (les étapes seront effacées).` };
}
function deleteFormation(name) { CUSTOM = CUSTOM.filter(c => !(c.name === name && c.fmt === S.fmt)); saveCustom(); emit('lib'); }
