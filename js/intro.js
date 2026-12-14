// Présentation de l'application à la première visite : diapositives animées, puis repères sur l'écran.
// Un seul nom global : INTRO. Les animations des illustrations sont en SVG (SMIL), coupées si l'utilisateur
// demande moins de mouvement.

const INTRO = (() => {
  const KEY = 'tactique-intro-v1';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Petit terrain commun aux illustrations (200 × 300)
  const pitch = inner => `<svg viewBox="0 0 200 300" aria-hidden="true"><rect width="200" height="300" rx="10" fill="#2a7f48"/>
<g fill="#30894f"><rect y="50" width="200" height="50"/><rect y="150" width="200" height="50"/><rect y="250" width="200" height="50"/></g>
<g fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.5"><rect x="12" y="12" width="176" height="276" rx="2"/><line x1="12" y1="150" x2="188" y2="150"/><circle cx="100" cy="150" r="26"/><rect x="55" y="12" width="90" height="42"/><rect x="55" y="246" width="90" height="42"/></g>${inner}</svg>`;
  const shirt = (x, y, n, c = '#ffffff') => `<g transform="translate(${x} ${y})"><path d="M-9-11l-8 5 3 7 4-2v13h20V-1l4 2 3-7-8-5c-1 3-3 4-5 4s-4-1-5-4z" fill="${c}" stroke="#172a46" stroke-width="1.2"/><text y="5" text-anchor="middle" font-size="9" font-weight="700" fill="#172a46" font-family="Barlow Condensed, sans-serif">${n}</text></g>`;
  const finger = '<circle r="11" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="2"/>';

  // Logo infinity dev animé : les deux boucles se dessinent, puis l'étoile tourne et grandit
  const logo = big => `<svg class="in-logo${big ? ' big' : ''}" viewBox="-10 -10 260 160" aria-hidden="true">
<g fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round">
<path d="M55 28.6A44 44 0 1 1 28.6 55" stroke-dasharray="260" stroke-dashoffset="260"><animate attributeName="stroke-dashoffset" from="260" to="0" dur="1s" begin=".2s" fill="freeze" calcMode="spline" keySplines=".2 .7 .2 1"/></path>
<path d="M185 111.3A44 44 0 1 1 211.3 85" stroke-dasharray="260" stroke-dashoffset="260"><animate attributeName="stroke-dashoffset" from="260" to="0" dur="1s" begin=".45s" fill="freeze" calcMode="spline" keySplines=".2 .7 .2 1"/></path></g>
<g fill="currentColor" opacity="0"><circle cx="55" cy="28.6" r="17"/><circle cx="28.6" cy="55" r="17"/><circle cx="185" cy="111.3" r="17"/><circle cx="211.3" cy="85" r="17"/><animate attributeName="opacity" from="0" to="1" begin="1.1s" dur=".3s" fill="freeze"/></g>
<g transform="translate(120 70)"><g transform="scale(0)"><polygon points="0,-36 5.5,-6.5 26,0 5.5,6.5 0,36 -5.5,6.5 -26,0 -5.5,-6.5" fill="#FF3B1F"/>
<animateTransform attributeName="transform" type="scale" values="0;1.35;1" keyTimes="0;.7;1" begin="1.2s" dur=".6s" fill="freeze"/></g>
<animateTransform attributeName="transform" type="rotate" additive="sum" from="0" to="360" begin="1.2s" dur=".9s" fill="freeze"/></g></svg>`;

  const SLIDES = [
    {
      splash: true,
      t: 'Tableau tactique',
      d: 'L\'application de tactique pour les coachs de foot à 5, 7, 9 et 11.',
      art: `<div class="in-splash">${logo(true)}<p class="in-by"><span>infinity dev</span> présente</p></div>`,
    },
    {
      t: 'Votre équipe sur le terrain',
      d: 'Choisissez le format et le système : vos joueurs se placent tout seuls, avec leur nom, leur numéro et le maillot de l\'équipe.',
      art: pitch([[100, 268, 1], [55, 225, 2], [100, 220, 4], [145, 225, 3], [70, 175, 7], [130, 175, 10], [100, 120, 9]].map(([x, y, n], k) =>
        `<g opacity="0">${shirt(x, y, n, n === 1 ? '#f2b01e' : '#ffffff')}<animate attributeName="opacity" from="0" to="1" begin="${0.2 + k * 0.16}s" dur=".3s" fill="freeze"/></g>`).join('')),
    },
    {
      t: 'Déplacez vos joueurs',
      d: 'Outil Déplacer : glissez un joueur du doigt. Touchez un joueur pour lui donner le ballon : la passe s\'anime.',
      art: pitch(`${shirt(70, 175, 7)}${shirt(100, 268, 1, '#f2b01e')}
<g>${shirt(0, 0, 10)}<animateMotion dur="2.6s" repeatCount="indefinite" keyTimes="0;.15;.65;1" keyPoints="0;0;1;1" calcMode="linear" path="M130 220 L150 110"/></g>
<g>${finger}<animateMotion dur="2.6s" repeatCount="indefinite" keyTimes="0;.15;.65;1" keyPoints="0;0;1;1" calcMode="linear" path="M138 228 L158 118"/><animate attributeName="opacity" dur="2.6s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.12;.72;1"/></g>`),
    },
    {
      t: 'Courses et passes',
      d: 'Course : glissez depuis un joueur, en arc pour une course courbe, et enchaînez-les. Passe : du porteur vers un partenaire. Une passe dans le but, c\'est un tir.',
      art: pitch(`${shirt(60, 210, 7)}${shirt(140, 200, 10)}
<path d="M140 190 Q175 140 140 90" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="130" stroke-dashoffset="130"><animate attributeName="stroke-dashoffset" values="130;0;0;130" keyTimes="0;.35;.9;1" dur="3.4s" repeatCount="indefinite"/></path>
<path d="M66 200 L138 98" fill="none" stroke="#a8daf2" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 7" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.35;.4;.9;1" dur="3.4s" repeatCount="indefinite"/></path>
<circle r="6" fill="#fff" stroke="#172a46" stroke-width="1.5"><animateMotion dur="3.4s" repeatCount="indefinite" keyTimes="0;.45;.75;1" keyPoints="0;0;1;1" calcMode="linear" path="M70 214 L140 98"/></circle>`),
    },
    {
      t: 'Une séquence en étapes',
      d: '« + » enregistre la phase, joue son animation et prépare la suivante. Ajoutez une consigne à chaque étape avec le crayon ✎.',
      art: `<div class="in-steps">${pitch(`<g>${shirt(0, 0, 9)}<animateMotion dur="3s" repeatCount="indefinite" path="M60 230 Q40 170 70 120 Q110 80 140 60"/></g>${shirt(100, 268, 1, '#f2b01e')}`)}
<div class="in-chips"><span style="--d:0s">Étape 1</span><span style="--d:.5s">Étape 2</span><span style="--d:1s">Étape 3</span></div>
<div class="in-note">« Le tireur dépose le ballon au premier poteau »</div></div>`,
    },
    {
      t: 'Rejouez en animation',
      d: '▶ lit toute la séquence, ⏭ une seule étape pour avancer pas à pas. Vitesse ×0,5, ×1 ou ×2, et les traces montrent le chemin de chacun.',
      art: `<div class="in-steps">${pitch(`<path d="M60 240 Q40 170 70 120 Q110 80 140 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 6" opacity=".8"/>
<g>${shirt(0, 0, 9)}<animateMotion dur="2.4s" repeatCount="indefinite" path="M60 240 Q40 170 70 120 Q110 80 140 60"/></g>
<circle r="6" fill="#fff" stroke="#172a46" stroke-width="1.5"><animateMotion dur="2.4s" repeatCount="indefinite" path="M150 250 L120 160 L148 72"/></circle>`)}
<div class="in-chips ctl"><b>▶</b><b>⏭</b><span style="--d:0s">×0,5</span><span style="--d:.3s" class="on">×1</span><span style="--d:.6s">×2</span></div></div>`,
    },
    {
      t: '12 scénarios prêts à l\'emploi',
      d: 'Corners, coups francs, penalty, relance, débordement, pressing, repli, contre-attaque… Ils s\'adaptent à votre format et à vos joueurs.',
      art: `<div class="in-cards"><div style="--d:0s"><i></i><b>Corner à droite</b><small>Premier poteau, déviation, reprise</small></div><div style="--d:.2s"><i></i><b>Coup franc direct</b><small>Feinte, frappe en lucarne</small></div><div style="--d:.4s"><i></i><b>Contre-attaque</b><small>Récupération, passe longue, finition</small></div><div style="--d:.6s"><i></i><b>Pressing haut</b><small>On récupère haut le ballon</small></div></div>`,
    },
    {
      t: 'Formations et rôles',
      d: 'Tous les systèmes du 5 au 11, et vos propres formations. Désignez le capitaine et les tireurs : ils prennent leur place dans les scénarios.',
      art: pitch(`${[[55, 225, 205, 2], [100, 220, 230, 4], [145, 225, 205, 3], [70, 175, 160, 7], [130, 175, 160, 10], [100, 120, 110, 9]].map(([x, y, y2, n]) =>
        `<g>${shirt(0, 0, n)}<animateTransform attributeName="transform" type="translate" values="${x} ${y};${x} ${y};${x === 100 ? x : x + (x < 100 ? -18 : 18)} ${y2};${x === 100 ? x : x + (x < 100 ? -18 : 18)} ${y2};${x} ${y}" keyTimes="0;.2;.45;.75;1" dur="4s" repeatCount="indefinite"/></g>`).join('')}
${shirt(100, 268, 1, '#f2b01e')}<g transform="translate(112 106)"><circle r="7" fill="#f5c518" stroke="#172a46" stroke-width="1"/><text y="3.5" text-anchor="middle" font-size="9" font-weight="700" fill="#172a46" font-family="Barlow Condensed, sans-serif">C</text></g>`),
    },
    {
      t: 'Votre style',
      d: 'Maillot de l\'équipe (8 motifs ou votre image), maillot du gardien, 7 terrains dont la salle avec les lignes de futsal, mode clair ou sombre.',
      art: `<svg viewBox="0 0 200 300" aria-hidden="true"><rect width="200" height="300" rx="10" fill="#2a7f48"><animate attributeName="fill" values="#2a7f48;#2a7f48;#c8925a;#c8925a;#21342b;#21342b;#f5f7fa;#f5f7fa;#2a7f48" dur="8s" repeatCount="indefinite"/></rect>
<g fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.5"><animate attributeName="stroke" values="#fff;#fff;#fff;#fff;#fff;#fff;#9fb0c3;#9fb0c3;#fff" dur="8s" repeatCount="indefinite"/><rect x="12" y="12" width="176" height="276" rx="2"/><line x1="12" y1="150" x2="188" y2="150"/><circle cx="100" cy="150" r="26"/></g>
<g transform="translate(100 150) scale(3.2)"><path d="M-9-11l-8 5 3 7 4-2v13h20V-1l4 2 3-7-8-5c-1 3-3 4-5 4s-4-1-5-4z" stroke="#172a46" stroke-width=".6"><animate attributeName="fill" values="#ffffff;#2f80c3;#d93a3a;#f2b01e;#ffffff" dur="4s" repeatCount="indefinite"/></path></g></svg>`,
    },
    {
      t: 'Partagez avec l\'équipe',
      d: 'Une vidéo verticale à envoyer sur WhatsApp ou à garder dans la galerie, une image du terrain, ou le fichier de la tactique pour vos coéquipiers.',
      art: `<div class="in-phone">${pitch(`${shirt(70, 200, 7)}${shirt(130, 140, 9)}<path d="M76 190 L126 150" stroke="#a8daf2" stroke-width="4" stroke-dasharray="8 7" fill="none"/>`)}<span class="in-share">⇪</span><div class="in-tags"><span>MP4</span><span>PNG</span><span>Fichier</span></div></div>`,
    },
    {
      final: true,
      t: 'Prêt à coacher ?',
      d: 'Enregistrez vos tactiques dans l\'onglet Tactiques et annulez n\'importe quelle action avec ↶. Vos données restent sur cet appareil.',
      art: `<div class="in-splash small">${logo(false)}<p class="in-by">Application conçue par <span>infinity dev</span></p></div>`,
    },
  ];

  // Repères sur l'écran après les diapositives : [sélecteur, texte]
  const MARKS = () => [
    ['.tools', 'Choisissez un outil : Déplacer, Course, Passe ou Gomme.'],
    ['#pitch', 'Glissez les joueurs et tracez vos flèches directement sur le terrain.'],
    ['#addStep', '« Ajouter l\'étape » enregistre la phase. Ensuite, tracez la suivante.'],
    ['#play', 'Lisez toute la séquence en animation.'],
    ['#tFull', 'Plein écran : le terrain prend toute la place.'],
    ['.tabs', 'Équipe, style des maillots, scénarios et tactiques enregistrées sont ici.'],
  ];

  let root, i = 0, onDone = null;

  function render() {
    const s = SLIDES[i], last = i === SLIDES.length - 1;
    root.classList.toggle('splash', !!s.splash);
    root.innerHTML = `<div class="in-card${s.splash ? ' sp' : ''}${s.final ? ' fin' : ''}" role="dialog" aria-modal="true" aria-labelledby="inT">
<button class="in-skip" data-i="skip">Passer</button>
<div class="in-art">${s.art}</div>
<h2 id="inT">${s.t}</h2><p>${s.d}</p>
<div class="in-dots" aria-label="Diapositive ${i + 1} sur ${SLIDES.length}">${SLIDES.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('')}</div>
<div class="in-nav">${i ? '<button class="btn" data-i="prev">Retour</button>' : '<span></span>'}<button class="btn primary" data-i="next">${last ? 'C\'est parti' : s.splash ? 'Découvrir' : 'Suivant'}</button></div></div>`;
    if (reduced()) root.querySelectorAll('svg').forEach(v => v.pauseAnimations && v.pauseAnimations());
    root.querySelector('[data-i=next]').focus();
  }

  function close(tour) {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    root.remove(); document.removeEventListener('keydown', key);
    if (tour) marks(); else if (onDone) onDone();
  }
  function key(e) {
    if (e.key === 'Escape') close(false);
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  }
  function go(d) {
    const n = i + d;
    if (n >= SLIDES.length) { close(true); return; }
    if (n < 0) return;
    i = n; render();
  }

  // Repères : un trou lumineux autour de l'élément, avec une bulle d'explication
  function marks() {
    const list = MARKS().filter(([sel]) => { const el = document.querySelector(sel); return el && el.getClientRects().length; });
    let k = 0;
    const box = document.createElement('div'); box.className = 'in-mark';
    box.innerHTML = '<div class="in-hole"></div><div class="in-tip" role="dialog" aria-live="polite"><p></p><div><button class="btn" data-m="skip">Terminer</button><button class="btn primary" data-m="next">Suivant</button></div></div>';
    document.body.appendChild(box);
    const hole = box.querySelector('.in-hole'), tip = box.querySelector('.in-tip');
    const show = () => {
      if (k >= list.length) { box.remove(); window.removeEventListener('resize', show); if (onDone) onDone(); return; }
      const [sel, txt] = list[k], r = document.querySelector(sel).getBoundingClientRect(), pad = 6;
      Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
      tip.querySelector('p').textContent = txt;
      tip.querySelector('[data-m=next]').textContent = k === list.length - 1 ? 'Terminer' : 'Suivant';
      tip.querySelector('[data-m=skip]').hidden = k === list.length - 1;
      // Bulle sous l'élément s'il y a la place, sinon au-dessus ; bornée à l'écran
      const tw = Math.min(300, innerWidth - 24), below = r.bottom + 150 < innerHeight;
      const big = r.height > innerHeight * 0.5;
      tip.style.width = tw + 'px';
      tip.style.left = Math.max(12, Math.min(innerWidth - tw - 12, r.left + r.width / 2 - tw / 2)) + 'px';
      tip.style.top = big ? (r.top + r.height / 2 - 60) + 'px' : below ? (r.bottom + 14) + 'px' : '';
      tip.style.bottom = big || below ? '' : (innerHeight - r.top + 14) + 'px';
      tip.querySelector('[data-m=next]').focus();
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      if (b.dataset.m === 'skip') k = list.length; else k++;
      show();
    });
    window.addEventListener('resize', show);
    show();
  }

  function start(done) {
    onDone = done || null; i = 0;
    root = document.createElement('div'); root.className = 'intro';
    document.body.appendChild(root);
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      if (b.dataset.i === 'skip') close(false); else go(b.dataset.i === 'next' ? 1 : -1);
    });
    // Glisser à gauche ou à droite pour changer de diapositive
    let sx = null;
    root.addEventListener('pointerdown', e => { sx = e.clientX; });
    root.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60 && !e.target.closest('button')) go(dx < 0 ? 1 : -1); });
    document.addEventListener('keydown', key);
    render();
  }

  const seen = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } };
  return { start, seen };
})();
