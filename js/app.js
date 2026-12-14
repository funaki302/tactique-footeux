// Point d'entrée : relie l'en-tête, les outils, la séquence et le panneau.

{
  const renderPanel = render;
  const $ = s => document.querySelector(s);
  let noteT = 0, noteOpen = false;
  const HINTS = {
    move: 'Glissez pour déplacer, touchez pour passer.',
    run: 'Glissez depuis un joueur. Le rond au milieu courbe la course.',
    pass: 'Glissez le porteur vers un partenaire ou vers l\'espace.',
    erase: 'Touchez une flèche pour l\'effacer.',
  };

  function header() {
    if (document.activeElement !== $('#team')) $('#team').value = S.team;
    document.querySelectorAll('#fmt button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === S.fmt));
    // Systèmes de base, puis « Mes formations » de ce format (et celle de la tactique ouverte si elle vient d'ailleurs)
    $('#formation').innerHTML = sysOptions();
    $('.sys span').innerHTML = '<em>Système </em>' + esc(S.formation);
    // Bouton clair / sombre : l'icône montre le mode vers lequel on passe
    const dark = isDark();
    $('#themeBtn').innerHTML = dark ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
    $('#themeBtn').setAttribute('aria-label', dark ? 'Passer en mode clair' : 'Passer en mode sombre');
    $('#themeBtn').title = $('#themeBtn').getAttribute('aria-label');
    $('#undo').disabled = !canUndo();
    $('#redo').disabled = !canRedo();
  }
  function tools() {
    document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === ui.tool));
    $('#tOpp').setAttribute('aria-pressed', !!S.showOpp);
    $('#tTrail').setAttribute('aria-pressed', ui.trails);
    $('#tClear').disabled = !S.arrows.length;
    $('#hint').textContent = HINTS[ui.tool];
  }
  function seq() {
    const n = S.frames.length;
    if (ui.step >= n) ui.step = -1;
    $('#steps').innerHTML = S.frames.map((_, i) => {
      const cur = i === ui.step && !ui.playing;
      const done = ui.step >= 0 && i < ui.step;
      return `<span class="stepw${cur ? ' cur' : ''}" role="listitem"><button class="step" data-step="${i}" aria-current="${i === ui.step}">${done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>' : ''}Étape ${i + 1}</button>${cur ? `<button class="stepn" data-note aria-label="Consigne de l'étape ${i + 1}" aria-expanded="${noteOpen}" title="Consigne"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button class="stepx" data-del="${i}" aria-label="Supprimer l'étape ${i + 1}" title="Supprimer l'étape"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button>` : ''}</span>`;
    }).join('');
    $('#addStep').disabled = ui.playing;
    // Fait défiler seulement la rangée d'étapes (scrollIntoView faisait remonter toute la page sur téléphone)
    const cur = $('#steps .stepw.cur'), row = $('#steps');
    if (cur) { const l = cur.offsetLeft - row.offsetLeft, r = l + cur.offsetWidth; if (l < row.scrollLeft) row.scrollLeft = l; else if (r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth; }
    // Consigne de l'étape ouverte
    const sn = $('#stepNote'), fr = ui.step >= 0 && !ui.playing ? S.frames[ui.step] : null;
    $('#noteCard').hidden = !fr;
    $('#noteCard').classList.toggle('open', noteOpen);
    if (fr) {
      if (document.activeElement !== sn) sn.value = fr.note || '';
      $('#noteLbl').textContent = `Consigne de l'étape ${ui.step + 1}`;
      sn.placeholder = isPhone() ? `Consigne de l'étape ${ui.step + 1} (facultatif)` : 'Facultatif, par exemple : le tireur dépose le ballon au premier poteau';
      count();
    }
    $('#shareBtn').disabled = ui.playing;
    const ok = ui.playing || canPlay();
    $('#play').disabled = !ok;
    $('#play').querySelector('span').textContent = ui.playing ? 'Arrêter' : n ? 'Tout lire' : 'Lire';
    const ps = $('#playStep');
    ps.hidden = !n || ui.playing || !(ui.step >= 0 || S.arrows.length);
    ps.disabled = !stepClips().length;
    ps.querySelector('span').textContent = ui.step >= 0 ? `Étape ${ui.step + 1}` : 'La suite';
    ps.setAttribute('aria-label', ui.step >= 0 ? `Lire l'étape ${ui.step + 1} seulement` : 'Lire les flèches tracées');
    ps.title = ps.disabled ? 'Cette étape ne contient aucun mouvement' : '';
    $('#play').querySelector('svg').innerHTML = ui.playing ? '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>' : '<path d="M7 5v14l12-7z"/>';
    $('#play').title = ok ? '' : 'Tracez des courses ou des passes, ou ajoutez des étapes, pour lire le mouvement';
  }
  function all(what) {
    // L'étape ouverte enregistre automatiquement les modifications du terrain
    if (what === 'pitch' && ui.step >= 0 && !ui.playing && S.frames[ui.step]) { const nt = S.frames[ui.step].note; S.frames[ui.step] = snap(S); if (nt) S.frames[ui.step].note = nt; save(); }
    draw(); header(); tools(); seq();
    if (what !== 'pitch' || currentTab() === 'team') renderPanel();
  }

  mountPitch($('#pitch'));
  mountPanel($('#panel'));
  on(all);

  // En-tête
  $('#team').addEventListener('change', e => { before(); S.team = e.target.value.trim() || 'Mon équipe'; emit('team'); });
  $('#fmt').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b || +b.dataset.f === S.fmt) return;
    stop(); ui.step = -1; const f = +b.dataset.f; setFormat(f, FORMATIONS[f][0]);
  });
  $('#formation').addEventListener('change', e => { stop(); ui.step = -1; setFormat(S.fmt, e.target.value); });
  $('#themeBtn').addEventListener('click', () => { setTheme(isDark() ? 'light' : 'dark'); header(); renderPanel(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => header());
  $('#undo').addEventListener('click', () => { stop(); doUndo(); });
  $('#redo').addEventListener('click', () => { stop(); doRedo(); });
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || e.target.matches('input,select,textarea')) return;
    e.preventDefault(); stop(); e.shiftKey ? doRedo() : doUndo();
  });

  // Outils
  document.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => { ui.tool = b.dataset.tool; tools(); draw(); if (isPhone()) say(HINTS[ui.tool]); }));
  $('#tOpp').addEventListener('click', () => { before(); S.showOpp = !S.showOpp; emit('pitch'); });
  $('#tTrail').addEventListener('click', () => { ui.trails = !ui.trails; tools(); draw(); });
  $('#tClear').addEventListener('click', () => { before(); S.arrows = []; emit('pitch'); });

  // Séquence
  // Messages : bulle posée en haut du terrain, qui s'efface toute seule
  const say = t => {
    const b = $('#say'); clearTimeout(noteT);
    b.textContent = t; b.classList.toggle('on', !!t);
    if (t) noteT = setTimeout(() => b.classList.remove('on'), 5000);
  };
  const count = () => { $('#noteCount').textContent = `${$('#stepNote').value.length} / 160`; };
  const open = i => {
    const f = S.frames[i];
    S.home = structuredClone(f.home); S.opp = structuredClone(f.opp);
    S.ball = { x: f.ball.x, y: f.ball.y, own: f.ball.own ?? -1 }; S.arrows = structuredClone(f.arrows || []);
    ui.step = i; emit('pitch');
  };
  const load = i => {
    stop(); before(); open(i);
    const f = S.frames[i];
    say(f.note ? `Étape ${i + 1} : ${f.note}` : `Étape ${i + 1} ouverte : vos modifications y sont enregistrées.`);
  };
  $('#steps').addEventListener('click', e => {
    if (ui.playing) return;
    // Téléphone : le crayon de l'étape ouverte affiche ou masque la consigne
    if (e.target.closest('[data-note]')) { noteOpen = !noteOpen; seq(); if (noteOpen) $('#stepNote').focus(); return; }
    const x = e.target.closest('[data-del]');
    if (x) { const i = +x.dataset.del; before(); S.frames.splice(i, 1); ui.step = -1; emit('pitch'); say(`Étape ${i + 1} supprimée. Ctrl+Z ou ↶ pour annuler.`); return; }
    const b = e.target.closest('[data-step]'); if (b) load(+b.dataset.step);
  });
  // Enregistre l'étape, joue ses flèches, puis place les joueurs à l'arrivée pour préparer la suivante
  $('#addStep').addEventListener('click', () => {
    if (ui.playing) return;
    before(); const f = snap(S); S.frames.push(f); const n = S.frames.length;
    ui.step = -1; emit('pitch');
    $('#steps').scrollLeft = 1e6;
    const c = actionClip(f, n - 1);
    const done = () => {
      const e = c.end; S.home = e.home; S.opp = e.opp; S.ball = e.ball; S.arrows = [];
      ui.step = -1; emit('pitch');
      say(f.arrows.length ? `Étape ${n} enregistrée. Les joueurs sont à l'arrivée : tracez la suite, puis ajoutez l'étape ${n + 1}.` : `Étape ${n} enregistrée. Déplacez les joueurs ou tracez des flèches, puis ajoutez l'étape ${n + 1}.`);
    };
    if (c.T) { run([c], done, 0); seq(); } else done();
  });
  // Vitesse : ×1 → ×2 → ×0,5
  $('#speed').addEventListener('click', e => {
    const V = [1, 2, 0.5], L = { 1: '1 fois', 2: '2 fois', 0.5: 'moitié' };
    ui.speed = V[(V.indexOf(ui.speed) + 1) % V.length];
    e.currentTarget.textContent = '×' + String(ui.speed).replace('.', ',');
    e.currentTarget.setAttribute('aria-label', `Vitesse de lecture : ${L[ui.speed]}`);
  });
  // Lire une seule étape, puis ouvrir la suivante pour avancer pas à pas
  $('#playStep').addEventListener('click', () => {
    if (ui.playing) return;
    const cur = ui.step;
    const ok = playStep(() => {
      ui.step = cur;
      if (cur >= 0 && cur + 1 < S.frames.length) { open(cur + 1); say(`Étape ${cur + 2} prête. Touchez « Étape ${cur + 2} » pour la jouer.`); }
      else { seq(); if (cur >= 0) say(`Dernière étape jouée. Touchez « Étape ${cur + 1} » pour la revoir.`); }
    });
    if (ok) seq();
  });
  let sel = -1;
  $('#play').addEventListener('click', () => {
    if (ui.playing) { stop(); ui.step = sel; seq(); return; }
    sel = ui.step;
    if (play(() => { ui.step = sel; seq(); })) seq();
  });
  // Met en évidence l'étape en cours pendant la lecture
  let last = -2;
  const watch = () => {
    if (ui.playing && ui.step !== last) {
      last = ui.step;
      document.querySelectorAll('.step').forEach((b, i) => b.setAttribute('aria-current', i === ui.step));
      const f = S.frames[ui.step];
      if (f && f.note) say(`Étape ${ui.step + 1} : ${f.note}`);
    }
    if (!ui.playing) last = -2;
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);

  // Onglets
  // Onglets ; sur téléphone, la barre du bas bascule entre le terrain et le panneau
  // Sur téléphone, le terrain caché reste dessiné (dégradés des maillots) mais n'est plus atteignable
  // Retour au terrain : indicateur de chargement, puis terrain redessiné (sur téléphone le navigateur
  // ne repeint pas toujours le terrain resté caché, ce qui donnait un écran blanc)
  const repaint = () => {
    const b = $('.board'); b.classList.add('loading');
    requestAnimationFrame(() => { draw(); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('loading'))); });
  };
  const view = v => {
    const back = v === 'pitch' && document.body.dataset.view === 'panel';
    document.body.dataset.view = v; $('.stage').inert = v === 'panel' && isPhone();
    if (back && isPhone()) repaint();
  };
  const setView = v => { view(v); renderPanel(); };
  document.querySelectorAll('.tabs [data-tab]').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.tab;
    if (t === 'pitch') { setView('pitch'); return; }
    if (ui.playing) { stop(); seq(); }
    view('panel'); setTab(t);
    $('.app').scrollTop = 0; window.scrollTo(0, 0);
  }));
  view('pitch');
  PHONE.addEventListener('change', () => { view(document.body.dataset.view); renderPanel(); });

  // Plein écran : le terrain et ses outils occupent tout l'écran (API plein écran si le navigateur l'a,
  // sinon seulement la mise en page, comme sur iPhone)
  const isFull = () => document.body.classList.contains('full');
  const setFull = on => {
    if (on) view('pitch');
    document.body.classList.toggle('full', on);
    const b = $('#tFull'), t = on ? 'Quitter le plein écran' : 'Plein écran';
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', t); b.title = t; b.querySelector('span').textContent = t;
    repaint();
  };
  $('#tFull').addEventListener('click', () => {
    const on = !isFull(), d = document, r = d.documentElement;
    setFull(on);
    try {
      if (on && !d.fullscreenElement) { const p = (r.requestFullscreen || r.webkitRequestFullscreen)?.call(r, { navigationUI: 'hide' }); p?.catch?.(() => {}); }
      if (!on && d.fullscreenElement) d.exitFullscreen().catch(() => {});
    } catch {}
    if (on) say('Plein écran. Touchez le même bouton pour revenir.');
  });
  // Échap ou geste du navigateur : on quitte aussi la mise en page plein écran
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && isFull()) setFull(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isFull() && !document.fullscreenElement && !$('#share').open) setFull(false);
  });

  // Consigne : enregistrée pendant la saisie, sans reconstruire l'interface
  $('#stepNote').addEventListener('input', e => {
    const f = S.frames[ui.step]; if (!f) return;
    const v = e.target.value.trim(); if (v) f.note = e.target.value; else delete f.note; save(); count();
  });
  $('#stepNote').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

  // Scénario chargé depuis l'onglet Tactiques : retour au terrain, étape 1 ouverte
  document.addEventListener('scenario', e => {
    view('pitch');
    all('all');
    const f = S.frames[0];
    say(`${e.detail.name} chargé. Étape 1 : ${f && f.note ? f.note : ''} Touchez « Étape 1 » ou « Tout lire ».`);
  });

  EXP.mount();
  all('all');
  requestAnimationFrame(() => requestAnimationFrame(() => $('.board').classList.remove('loading')));

  // Présentation : à la première visite, et sur demande depuis Style → Affichage
  const intro = () => { if (isFull()) setFull(false); view('pitch'); INTRO.start(); };
  document.addEventListener('intro', intro);
  if (!INTRO.seen()) setTimeout(intro, 300);

}
