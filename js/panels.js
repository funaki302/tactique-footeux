// Panneau latéral : composition, éditeur de maillot, tactiques enregistrées.

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
let el, tab = 'team', msg = '', fmsg = null;

function mountPanel(node) {
  el = node;
  el.addEventListener('change', onChange);
  el.addEventListener('input', onInput);
  el.addEventListener('click', onClick);
  try { tab = localStorage.getItem('tactique-tab') || 'team'; } catch (e) {}
}
function setTab(t) { tab = t; msg = ''; fmsg = null; try { localStorage.setItem('tactique-tab', t); } catch (e) {} render(); }
const currentTab = () => tab;
// Thème : clair par défaut, comme la maquette
const theme = () => { try { return localStorage.getItem('tactique-theme') || 'light'; } catch (e) { return 'light'; } };
const isDark = () => { const v = theme(); return v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); };
function setTheme(v) {
  try { localStorage.setItem('tactique-theme', v); } catch (e) {}
  document.documentElement.dataset.theme = v;
}
setTheme(theme());
const PHONE = matchMedia('(max-width: 760px)');
const isPhone = () => PHONE.matches;

function render() {
  if (!el) return;
  // Sur téléphone, l'onglet « Terrain » est sélectionné quand on voit le terrain
  const onPitch = isPhone() && document.body.dataset.view !== 'panel';
  document.querySelectorAll('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', onPitch ? b.dataset.tab === 'pitch' : b.dataset.tab === tab));
  el.innerHTML = (tab === 'team' ? teamView() : tab === 'kit' ? kitView() : libView()) + CREDIT;
  if (tab === 'lib' && query) filter();
}
function filter() {
  const q = norm(query);
  el.querySelectorAll('[data-q]').forEach(li => { li.hidden = !!q && !norm(li.dataset.q).includes(q); });
  el.querySelectorAll('.scns').forEach(u => { const h = u.previousElementSibling; if (h) h.hidden = ![...u.children].some(li => !li.hidden); });
}

// Signature : logo infinity (repris de l'artefact « Infinity — t-shirt et casquette brodés »)
const LOGO = '<g fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round"><path d="M55 28.6A44 44 0 1 1 28.6 55"/><path d="M185 111.3A44 44 0 1 1 211.3 85"/></g><g fill="currentColor"><circle cx="55" cy="28.6" r="17"/><circle cx="28.6" cy="55" r="17"/><circle cx="185" cy="111.3" r="17"/><circle cx="211.3" cy="85" r="17"/></g><polygon points="120,34 125.5,63.5 146,70 125.5,76.5 120,106 114.5,76.5 94,70 114.5,63.5" fill="#FF3B1F"/>';
const CREDIT = `<footer class="credit"><svg viewBox="0 0 240 140" aria-hidden="true">${LOGO}</svg><p>Application conçue par <b>infinity dev</b></p></footer>`;

// Options de la liste Système : systèmes de base, puis « Mes formations » du format en cours
function sysOptions() {
  const mine = CUSTOM.filter(c => c.fmt === S.fmt);
  if (S.customF && S.customF.fmt === S.fmt && !mine.some(c => c.name === S.customF.name)) mine.push(S.customF);
  const opt = (v, l) => `<option value="${esc(v)}"${v === S.formation ? ' selected' : ''}>${esc(l)}</option>`;
  return `<optgroup label="Systèmes">${FORMATIONS[S.fmt].map(f => opt(f, f)).join('')}</optgroup>`
    + (mine.length ? `<optgroup label="Mes formations">${mine.map(c => opt(c.name, `${c.name} (${c.base})`)).join('')}</optgroup>` : '');
}

/* ---------- Équipe ---------- */
const TRASH = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const ROLES = [['cap', 'Capitaine'], ['ck', 'Corners'], ['fk', 'Coups francs'], ['pk', 'Penaltys']];
const pname = p => `${esc(p.name)}${p.num ? ' (' + esc(p.num) + ')' : ''}`;
function roleOpts(sel) {
  return `<option value="">Non défini</option>` + S.roster.map(p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${pname(p)}${S.lineup.includes(p.id) ? '' : ' · banc'}</option>`).join('');
}
const head = (title, sub) => `<div class="ph"><h1>${title}</h1>${sub ? `<span>${sub}</span>` : ''}</div>`;
function teamView() {
  const opts = sel => `<option value="">Personne</option>` + S.roster.map(p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${pname(p)}</option>`).join('');
  const slots = S.lineup.map((id, i) => `<label for="slot${i}">${roleOf(S.formation, i)}</label><select class="sel" id="slot${i}" data-slot="${i}">${opts(id)}</select>`).join('');
  const rows = S.roster.map(p => {
    const on = S.lineup.includes(p.id);
    return `<li class="pr"><input class="num" data-id="${esc(p.id)}" data-f="num" value="${esc(p.num)}" inputmode="numeric" maxlength="3" aria-label="Numéro de ${esc(p.name)}">
<div class="who"><input class="nm-in" data-id="${esc(p.id)}" data-f="name" value="${esc(p.name)}" maxlength="24" aria-label="Nom">
<input class="pos-in" data-id="${esc(p.id)}" data-f="pos" value="${esc(p.pos)}" placeholder="Poste préféré" maxlength="40" aria-label="Poste préféré de ${esc(p.name)}"></div>
${on ? '' : '<span class="badge">Banc</span>'}<button class="x" data-del="${esc(p.id)}" aria-label="Retirer ${esc(p.name)}" title="Retirer">${TRASH}</button></li>`;
  }).join('');
  const n = S.lineup.filter(Boolean).length;
  return `${head('Équipe', `${esc(S.team)} · ${n} sur le terrain`)}
<section class="card only-mb"><h2>Format et système</h2>
<div class="field">Joueurs par équipe<div class="seg pseg" role="group" aria-label="Joueurs par équipe">${[5, 7, 9, 11].map(f => `<button data-pfmt="${f}" aria-pressed="${S.fmt === f}" aria-label="${f} contre ${f}">${f}</button>`).join('')}</div></div>
<label class="field">Système<select class="sel" data-psys>${sysOptions()}</select></label>
<p class="note">Changer de format ou de système efface les étapes.</p></section>
<section class="card"><h2>Composition sur le terrain</h2>
<div class="slots">${slots}</div>
<p class="note">Choisir un joueur déjà placé échange les deux joueurs.</p></section>
<section class="card"><h2>Mes formations</h2>
<p class="note">Placez les joueurs sur le terrain comme vous voulez, puis enregistrez la disposition. Elle s'ajoute à la liste « Système » du ${S.fmt} contre ${S.fmt}.</p>
<label class="field">Nom de la formation<input class="inp" id="fName" maxlength="24" placeholder="Par exemple : losange offensif" value="${esc(customOf(S.formation) ? S.formation : '')}"></label>
<button class="btn primary" data-act="fsave">Enregistrer la disposition actuelle</button>
${fmsg ? `<p class="toast${fmsg.err ? ' err' : ''}" aria-live="polite">${esc(fmsg.err || fmsg.ok)}</p>` : ''}
${(() => { const L = CUSTOM.filter(c => c.fmt === S.fmt); return L.length ? `<ul class="flist">${L.map(c => `<li${c.name === S.formation ? ' class="cur"' : ''}><div><b>${esc(c.name)}</b><small>${esc(c.base)}${c.name === S.formation ? ' · utilisée' : ''}</small></div>${c.name === S.formation ? '' : `<button class="btn outline" data-fuse="${esc(c.name)}">Utiliser</button>`}<button class="x" data-frm="${esc(c.name)}" aria-label="Supprimer la formation ${esc(c.name)}" title="Supprimer">${TRASH}</button></li>`).join('')}</ul>` : ''; })()}
</section>
<section class="card"><h2>Rôles</h2>
<div class="roles">${ROLES.map(([k, label]) => `<div><label for="role-${k}">${label}</label><select class="sel" id="role-${k}" data-role="${k}">${roleOpts(S.roles[k])}</select></div>`).join('')}</div>
<p class="note">Le capitaine porte le brassard. Les tireurs sont placés automatiquement dans les scénarios.</p></section>
<section class="card"><h2>Effectif (${S.roster.length})</h2>
<ul class="roster">${rows}</ul>
<button class="btn dashed" data-act="add">${PLUS}Ajouter un joueur</button>
<p class="note">Touchez un nom, un numéro ou un poste pour le modifier.</p></section>`;
}

/* ---------- Style ---------- */
const GK_PATS = PATTERNS.filter(([id]) => ['uni', 'rayures', 'cerceaux', 'moities', 'echarpe', 'degrade', 'damier', 'montagne'].includes(id));
function kitView() {
  const k = S.kit, n = USES[k.pattern] ?? 2;
  const pv = PATTERNS.map(([id]) => shirtSymbol('pv_' + id, { ...k, pattern: id })).join('');
  const pats = PATTERNS.map(([id, label]) => `<button class="pat" data-pat="${id}" aria-pressed="${k.pattern === id}"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#pv_${id}"/></svg>${label}</button>`).join('')
    + (k.img ? `<button class="pat" data-pat="image" aria-pressed="${k.pattern === 'image'}"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#pv_image"/></svg>Image</button>` : '');
  const col = (key, label, val, off) => `<label class="col${off ? ' off' : ''}"><input type="color" data-col="${key}" value="${val}">${label}</label>`;
  const gcol = (key, label, val, off) => `<label class="col${off ? ' off' : ''}"><input type="color" data-gcol="${key}" value="${val}">${label}</label>`;
  const gn = USES[S.gkKit.pattern] ?? 2;
  const pg = GK_PATS.map(([id]) => shirtSymbol('pg_' + id, { ...S.gkKit, pattern: id })).join('');
  const surfs = SURFACES.map(f => `<button class="surf" data-surf="${f.id}" aria-pressed="${S.surface === f.id}"><svg viewBox="-20 -20 ${W + 40} ${H + 40}" aria-hidden="true">${field(f.id)}<path d="M180 760 Q120 560 220 420" fill="none" stroke="${f.run}" stroke-width="14" stroke-linecap="round"/><path d="M480 820 L380 470" fill="none" stroke="${f.pass}" stroke-width="14" stroke-dasharray="36 26" stroke-linecap="round"/></svg><span>${f.label}</span></button>`).join('');
  return `${head('Style', esc(surf().label))}
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${pv}${pg}${k.img ? shirtSymbol('pv_image', { ...k, pattern: 'image' }) : ''}</defs></svg>
<section class="card"><h2>Terrain</h2>
<div class="surfs">${surfs}</div></section>
<section class="card"><h2>Maillot</h2>
<div class="kitprev"><svg viewBox="0 0 40 40" role="img" aria-label="Aperçu du maillot"><use href="#kh"/></svg><svg viewBox="0 0 40 40" role="img" aria-label="Aperçu du short"><use href="#ks"/></svg></div>
<h3>Motif</h3>
<div class="pats">${pats}</div>
<h3>Couleurs</h3>
<div class="colors">
${col('c0', 'Fond', k.c[0], false)}${col('c1', 'Couleur 2', k.c[1], n < 2)}${col('c2', 'Couleur 3', k.c[2], n < 3)}${col('c3', 'Couleur 4', k.c[3], n < 4)}
${col('trim', 'Col et manches', k.trim)}${col('num', 'Numéros', k.num)}${col('shorts', 'Short', k.shorts)}${col('opp', 'Adversaires', S.oppColor)}
</div></section>
<section class="card"><h2>Maillot du gardien</h2>
<p class="note">Le gardien porte un maillot différent, comme en match. Le gardien adverse aussi.</p>
<div class="gkrow"><div class="kitprev sm"><svg viewBox="0 0 40 40" role="img" aria-label="Aperçu du maillot du gardien"><use href="#kg"/></svg></div>
<div class="pats gk">${GK_PATS.map(([id, label]) => `<button class="pat" data-gpat="${id}" aria-pressed="${S.gkKit.pattern === id}"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#pg_${id}"/></svg>${label}</button>`).join('')}</div></div>
<div class="colors">
${gcol('g0', 'Fond', S.gkKit.c[0], false)}${gcol('g1', 'Couleur 2', S.gkKit.c[1], gn < 2)}${gcol('g2', 'Couleur 3', S.gkKit.c[2], gn < 3)}${gcol('g3', 'Couleur 4', S.gkKit.c[3], gn < 4)}
${gcol('gtrim', 'Col et manches', S.gkKit.trim)}${gcol('gnum', 'Numéro', S.gkKit.num)}${col('oppgk', 'Gardien adverse', S.oppGkColor)}
</div></section>
<section class="card"><h2>Votre propre maillot</h2>
<p class="note">Importez une photo ou un dessin du maillot, de face. L'image remplit la forme du maillot.</p>
<div class="row-btns"><label class="btn">Importer une image<input type="file" accept="image/*" data-act="img" hidden></label>
${k.img ? '<button class="btn danger" data-act="noimg">Retirer l\'image</button>' : ''}</div>
<p class="toast" aria-live="polite">${esc(msg)}</p></section>
<section class="card"><h2>Affichage</h2>
<div class="themes" role="group" aria-label="Thème">${[['light', 'Clair'], ['dark', 'Sombre'], ['auto', 'Comme l\'appareil']].map(([v, l]) => `<button data-theme="${v}" aria-pressed="${theme() === v}">${l}</button>`).join('')}</div>
<button class="btn outline" data-act="intro" style="margin-top:12px;width:100%">Revoir la présentation de l'application</button></section>
<button class="btn ghost" data-act="kitreset">Revenir au maillot de l'équipe</button>`;
}

/* ---------- Tactiques ---------- */
let libTab = 'mine', query = '';
const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Miniature du terrain : surface, lignes, positions de départ et flèches de la première étape
function thumb(d, fr = d.frames?.[0] || d) {
  const f = surf(d.surface || 'herbe');
  const dot = (p, c, r) => `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${c}"/>`;
  const opp = d.showOpp ? (fr.opp || []).map(p => dot(p, d.oppColor || '#d93a3a', 44)).join('') : '';
  const home = (fr.home || []).map(p => dot(p, d.kit?.c?.[0] || '#172a46', 48)).join('');
  const arrows = (fr.arrows || []).map(a => {
    const path = a.cx != null ? `M${a.x1} ${a.y1}Q${a.cx} ${a.cy} ${a.x2} ${a.y2}` : `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
    return `<path d="${path}" stroke="${a.k === 'pass' ? f.pass : f.run}"${a.k === 'pass' ? ' stroke-dasharray="40 30"' : ''}/>`;
  }).join('');
  const ball = fr.ball ? `<circle cx="${fr.ball.x}" cy="${fr.ball.y}" r="26" fill="#fff" stroke="#172a46" stroke-width="8"/>` : '';
  return `<svg class="thumb" viewBox="0 0 680 1050" aria-hidden="true"><rect width="680" height="1050" fill="${f.base}"/><g fill="none" stroke="${f.line}" stroke-width="14"><rect x="30" y="30" width="620" height="990"/><line x1="30" y1="525" x2="650" y2="525"/><circle cx="340" cy="525" r="92"/></g>${opp}<g fill="none" stroke-width="18" stroke-linecap="round">${arrows}</g><g stroke="#fff" stroke-width="10">${home}</g>${ball}</svg>`;
}
// Miniature d'un scénario, calculée pour l'équipe et le format actuels
function scnThumb(id) {
  const b = buildScenario(id); if (!b) return '';
  return thumb({ surface: S.surface, kit: S.kit, oppColor: S.oppColor, showOpp: !!b.d.opp }, b.frames[0]);
}
function libView() {
  const L = library(), q = norm(query);
  const hide = t => q && !norm(t).includes(q) ? ' hidden' : '';
  const tabs = `<div class="segtabs" role="tablist" aria-label="Affichage">
<button role="tab" data-lt="mine" aria-selected="${libTab === 'mine'}">Mes tactiques (${L.length})</button>
<button role="tab" data-lt="scn" aria-selected="${libTab === 'scn'}">Scénarios (${SCENARIOS.list.length})</button></div>`;
  const search = label => `<label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><span class="sr">${label}</span><input id="q" type="search" placeholder="${label}" value="${esc(query)}" autocomplete="off"></label>`;
  if (libTab === 'scn') {
    const scn = SCENARIOS.cats.map(c => {
      const items = SCENARIOS.list.filter(s => s.cat === c).map(s => `<li data-q="${esc(s.name + ' ' + s.desc + ' ' + c)}"${hide(s.name + ' ' + s.desc + ' ' + c)}><button class="scn" data-scn="${s.id}">${scnThumb(s.id)}<b>${esc(s.name)}</b><small>${esc(s.desc)}</small><span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></button></li>`).join('');
      return `<h3 class="cat">${esc(c)}</h3><ul class="scns">${items}</ul>`;
    }).join('');
    return `${head('Tactiques')}${tabs}
<p class="note">Adaptés à votre format (${S.fmt} contre ${S.fmt}) et à vos joueurs, avec une consigne par étape. Le terrain actuel est remplacé ; ↶ permet de revenir en arrière.</p>
${search('Rechercher un scénario')}
<div class="scnlist">${scn}</div>`;
  }
  const items = L.map(t => {
    const d = t.data, steps = d.frames?.length || 0, cur = t.name === S.name;
    return `<li class="tac${cur ? ' cur' : ''}" data-q="${esc(t.name)}"${hide(t.name)}>${thumb(d)}<div class="meta"><b>${esc(t.name)}</b><small>${d.fmt} contre ${d.fmt} · ${esc(d.formation)} · ${steps} étape${steps > 1 ? 's' : ''}</small>${cur ? '<span class="badge ice">En cours</span>' : ''}</div>
<button class="btn ${cur ? 'solid' : 'outline'}" data-open="${esc(t.name)}" aria-label="Ouvrir ${esc(t.name)}">Ouvrir</button><button class="x" data-rm="${esc(t.name)}" aria-label="Supprimer ${esc(t.name)}" title="Supprimer">${TRASH}</button></li>`;
  }).join('');
  return `${head('Tactiques')}${tabs}
<section class="card"><h2>Tactique en cours</h2>
<label class="field">Nom de la tactique<input class="inp" id="tacName" value="${esc(S.name)}" maxlength="50"></label>
<div class="row-btns two"><button class="btn primary" data-act="save">Enregistrer</button><button class="btn outline" data-act="new">${PLUS}Nouvelle</button></div>
<p class="toast" aria-live="polite">${esc(msg)}</p></section>
${L.length > 2 ? search('Rechercher une tactique') : ''}
${items ? `<ul class="lib" aria-label="Mes tactiques enregistrées">${items}</ul>` : `<div class="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></svg><p><b>Aucune tactique enregistrée</b>Placez les joueurs, ajoutez des étapes, puis touchez « Enregistrer ». Ou partez d'un scénario.</p><button class="btn outline" data-lt="scn">Voir les scénarios</button></div>`}
<p class="note">Les tactiques restent dans ce navigateur, sur cet appareil.</p>`;
}

/* ---------- Événements ---------- */
let kitDirty = false;
function onInput(e) {
  const t = e.target;
  if (t.id === 'q') {
    // Filtre sans reconstruire le panneau, pour garder le clavier ouvert
    query = t.value; filter(); return;
  }
  if (t.dataset.f) {
    const p = S.roster.find(x => x.id === t.dataset.id); if (!p) return;
    p[t.dataset.f] = t.value; draw();
  } else if (t.dataset.col) {
    if (!kitDirty) { before(); kitDirty = true; }
    const k = t.dataset.col, v = t.value;
    if (k === 'opp') S.oppColor = v;
    else if (k === 'oppgk') S.oppGkColor = v;
    else if (k[0] === 'c' && k.length === 2) S.kit.c[+k[1]] = v;
    else S.kit[k] = v;
    draw();
  } else if (t.dataset.gcol) {
    if (!kitDirty) { before(); kitDirty = true; }
    const k = t.dataset.gcol, v = t.value;
    if (/^g\d$/.test(k)) S.gkKit.c[+k[1]] = v; else S.gkKit[k.slice(1)] = v;
    draw();
  }
}
async function onChange(e) {
  const t = e.target;
  if (t.dataset.psys !== undefined) { stop(); ui.step = -1; setFormat(S.fmt, t.value); return; }
  if (t.dataset.slot !== undefined) {
    before();
    const i = +t.dataset.slot, id = t.value || null, j = id ? S.lineup.indexOf(id) : -1;
    if (j >= 0) S.lineup[j] = S.lineup[i];
    S.lineup[i] = id;
    emit('all');
  } else if (t.dataset.role) {
    before(); S.roles[t.dataset.role] = t.value || undefined; if (!t.value) delete S.roles[t.dataset.role]; emit('all');
  } else if (t.dataset.f) {
    emit('team');
  } else if (t.dataset.col || t.dataset.gcol) {
    kitDirty = false; emit('kit');
  } else if (t.dataset.act === 'img' && t.files[0]) {
    try {
      const url = await shrinkImage(t.files[0]);
      before(); S.kit.img = url; S.kit.pattern = 'image'; msg = 'Image importée.'; emit('kit');
    } catch (err) { msg = 'Cette image ne peut pas être lue. Essayez un fichier JPEG ou PNG.'; render(); }
  }
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.lt) { libTab = b.dataset.lt; query = ''; msg = ''; render(); el.querySelector(`[data-lt="${libTab}"]`)?.focus(); return; }
  if (b.dataset.pfmt) { const f = +b.dataset.pfmt; if (f !== S.fmt) { stop(); ui.step = -1; setFormat(f, FORMATIONS[f][0]); } return; }
  if (b.dataset.fuse) { stop(); ui.step = -1; fmsg = null; setFormat(S.fmt, b.dataset.fuse); return; }
  if (b.dataset.frm) { deleteFormation(b.dataset.frm); fmsg = { ok: 'Formation supprimée.' }; render(); return; }
  if (b.dataset.act === 'fsave') { stop(); fmsg = saveFormation(el.querySelector('#fName').value || ''); render(); return; }
  if (b.dataset.theme) { setTheme(b.dataset.theme); render(); return; }
  if (b.dataset.surf) { before(); S.surface = b.dataset.surf; emit('all'); return; }
  if (b.dataset.gpat) { before(); S.gkKit.pattern = b.dataset.gpat; emit('kit'); return; }
  if (b.dataset.pat) { before(); S.kit.pattern = b.dataset.pat; emit('kit'); return; }
  if (b.dataset.del) {
    before();
    const id = b.dataset.del;
    S.roster = S.roster.filter(p => p.id !== id);
    Object.keys(S.roles).forEach(k => { if (S.roles[k] === id) delete S.roles[k]; });
    const bench = S.roster.map(p => p.id).filter(x => !S.lineup.includes(x));
    S.lineup = S.lineup.map(x => x === id ? (bench.shift() || null) : x);
    emit('all'); return;
  }
  if (b.dataset.scn) {
    const d = applyScenario(b.dataset.scn);
    if (d) { msg = ''; document.dispatchEvent(new CustomEvent('scenario', { detail: d })); }
    return;
  }
  if (b.dataset.open) { openTactic(b.dataset.open); msg = 'Tactique ouverte.'; render(); return; }
  if (b.dataset.rm) { deleteTactic(b.dataset.rm); msg = 'Tactique supprimée.'; render(); return; }
  switch (b.dataset.act) {
    case 'intro': document.dispatchEvent(new CustomEvent('intro')); return;
    case 'add': {
      before();
      const id = 'p' + Date.now().toString(36);
      S.roster.push({ id, name: 'Nouveau joueur', num: '', pos: '' });
      const k = S.lineup.indexOf(null); if (k >= 0) S.lineup[k] = id;
      emit('all');
      el.querySelector(`[data-id="${id}"][data-f="name"]`)?.select();
      break;
    }
    case 'noimg': before(); S.kit.img = null; if (S.kit.pattern === 'image') S.kit.pattern = 'montagne'; msg = ''; emit('kit'); break;
    case 'kitreset': before(); S.kit = structuredClone(DEFAULT_KIT); S.gkKit = structuredClone(DEFAULT_GK); S.oppColor = '#d93a3a'; S.oppGkColor = DEFAULT_OPP_GK; msg = ''; emit('kit'); break;
    case 'save': {
      const name = (el.querySelector('#tacName').value || '').trim() || 'Tactique sans nom';
      const r = saveTactic(name);
      msg = r === 'full' ? "Enregistrement impossible : la mémoire du navigateur est pleine. Supprimez une ancienne tactique ou l'image du maillot." : r === 'updated' ? 'Tactique mise à jour.' : 'Tactique enregistrée.';
      render(); break;
    }
    case 'new': newTactic(); msg = 'Nouvelle tactique prête.'; render(); break;
  }
}
