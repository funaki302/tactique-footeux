// Scénarios prêts à l'emploi : coups de pied arrêtés, attaque, défense, transitions.
// Chaque scénario décrit des « places » par ordre d'importance ; seules les N premières sont
// utilisées (N = nombre de joueurs du format), donc il s'adapte au foot à 5, 7, 9 ou 11.
// Repère : notre équipe attaque vers le haut (but adverse en y≈30), notre but est en bas (y≈1020).
//
// place : { id, g: 'g'|'d'|'m'|'a' (ligne préférée), r?: 'ck'|'fk'|'pk' (tireur désigné), p: [x, y] }
// étape : { note, moves: [[place, x, y, cx?, cy?]], passes: [[place|[x,y], place|[x,y]]], opp: [[indice, x, y]] }

const SCENARIOS = (() => {
  const corner = {
    ball: 'tir', opp: [[340, 42], [300, 85], [395, 88], [255, 118], [440, 122], [345, 160], [505, 185], [195, 185], [340, 265], [410, 430], [290, 440]],
    spots: [
      { id: 'gb', g: 'g', p: [340, 960] },
      { id: 'tir', g: 'm', r: 'ck', p: [648, 34] },
      { id: 'p1', g: 'a', p: [478, 250] },
      { id: 'p2', g: 'a', p: [222, 262] },
      { id: 'rest', g: 'd', p: [340, 540] },
      { id: 'pen', g: 'd', p: [345, 318] },
      { id: 'court', g: 'm', p: [565, 150] },
      { id: 'rest2', g: 'd', p: [190, 580] },
      { id: 'ret', g: 'm', p: [280, 380] },
      { id: 'gene', g: 'a', p: [372, 62] },
      { id: 'rest3', g: 'd', p: [490, 580] },
    ],
    steps: [
      { note: "Appels en même temps : un joueur attaque le premier poteau, un autre le second. Le tireur dépose le ballon au premier poteau.",
        moves: [['p1', 392, 78, 500, 140], ['p2', 292, 102, 210, 170], ['pen', 342, 150], ['ret', 330, 250], ['court', 560, 120]],
        passes: [['tir', 'p1']] },
      { note: "Déviation de la tête vers le second poteau, reprise immédiate. Les autres restent prêts pour le second ballon.",
        moves: [['ret', 340, 210]],
        passes: [['p1', 'p2'], ['p2', [312, 30]]] },
    ],
  };

  const DEFS = [
    /* ---------- Coups de pied arrêtés ---------- */
    { id: 'corner-d', cat: 'Coups de pied arrêtés', name: 'Corner à droite', desc: 'Premier poteau, déviation, reprise au second poteau.', ...corner },
    { id: 'corner-g', cat: 'Coups de pied arrêtés', name: 'Corner à gauche', desc: 'La même combinaison, côté gauche.', mirror: true, ...corner },
    { id: 'cf-direct', cat: 'Coups de pied arrêtés', name: 'Coup franc direct', desc: 'Feinte d\'un premier tireur, frappe en lucarne, suivi des rebonds.',
      ball: 'tir', opp: [[326, 40], [300, 212], [322, 212], [344, 212], [366, 212], [250, 150], [430, 150], [340, 115], [195, 200], [485, 200], [340, 420]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 960] },
        { id: 'tir', g: 'm', r: 'fk', p: [318, 318] },
        { id: 'r1', g: 'a', p: [285, 245] },
        { id: 'feinte', g: 'm', p: [372, 312] },
        { id: 'rest', g: 'd', p: [340, 580] },
        { id: 'r2', g: 'a', p: [420, 240] },
        { id: 'r3', g: 'm', p: [210, 260] },
        { id: 'rest2', g: 'd', p: [200, 620] },
        { id: 'bord', g: 'm', p: [480, 300] },
        { id: 'r4', g: 'a', p: [520, 230] },
        { id: 'rest3', g: 'd', p: [480, 620] },
      ],
      steps: [
        { note: "Le premier joueur court par-dessus le ballon sans le toucher pour tromper le mur et le gardien.",
          moves: [['feinte', 300, 250, 350, 270]] },
        { note: "Le tireur frappe au-dessus du mur, côté opposé au gardien. Tout le monde suit pour un éventuel rebond.",
          moves: [['r1', 300, 120], ['r2', 405, 118], ['r3', 240, 150], ['r4', 455, 110]],
          passes: [['tir', [366, 30]]] },
      ] },
    { id: 'cf-cote', cat: 'Coups de pied arrêtés', name: 'Coup franc excentré', desc: 'Centre tendu au second poteau et frappe.',
      ball: 'tir', opp: [[340, 42], [455, 215], [478, 218], [300, 95], [400, 100], [250, 140], [340, 150], [430, 165], [220, 230], [340, 300], [300, 460]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 960] },
        { id: 'tir', g: 'm', r: 'fk', p: [585, 262] },
        { id: 'loin', g: 'd', p: [420, 235] },
        { id: 'pres', g: 'a', p: [380, 250] },
        { id: 'rest', g: 'd', p: [340, 570] },
        { id: 'bord', g: 'm', p: [470, 330] },
        { id: 'ax', g: 'a', p: [320, 270] },
        { id: 'rest2', g: 'd', p: [200, 600] },
        { id: 'c2', g: 'm', p: [250, 245] },
        { id: 'c3', g: 'a', p: [290, 300] },
        { id: 'rest3', g: 'd', p: [470, 610] },
      ],
      steps: [
        { note: "Appels croisés : le joueur côté ballon attaque le premier poteau, un autre plonge au second. Centre tendu au second poteau.",
          moves: [['loin', 262, 108, 300, 190], ['pres', 410, 80], ['ax', 335, 140], ['c2', 220, 160], ['bord', 400, 250]],
          passes: [['tir', 'loin']] },
        { note: "Reprise immédiate vers le but. Le joueur à l'entrée de la surface reste pour le second ballon.",
          passes: [['loin', [318, 30]]] },
      ] },
    { id: 'penalty', cat: 'Coups de pied arrêtés', name: 'Penalty', desc: 'Le tireur désigné, placement des autres pour le rebond.',
      ball: [340, 140], opp: [[340, 36], [230, 228], [452, 228], [300, 245], [385, 245], [160, 220], [520, 220], [340, 300], [250, 500], [430, 500], [340, 560]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 960] },
        { id: 'tir', g: 'a', r: 'pk', p: [332, 222] },
        { id: 'r1', g: 'a', p: [258, 214] },
        { id: 'r2', g: 'm', p: [420, 214] },
        { id: 'rest', g: 'd', p: [340, 560] },
        { id: 'r3', g: 'm', p: [190, 205] },
        { id: 'r4', g: 'm', p: [490, 205] },
        { id: 'rest2', g: 'd', p: [220, 600] },
        { id: 'arc', g: 'm', p: [340, 262] },
        { id: 'r5', g: 'a', p: [560, 220] },
        { id: 'rest3', g: 'd', p: [460, 600] },
      ],
      steps: [
        { note: "Course d'élan courte, frappe forte et placée. Les autres entrent dans la surface au moment de la frappe pour suivre.",
          moves: [['tir', 328, 168], ['r1', 285, 150], ['r2', 395, 150], ['r3', 230, 170], ['r4', 450, 170]],
          passes: [[[340, 140], [314, 30]]] },
      ] },

    /* ---------- Défense ---------- */
    { id: 'def-corner', cat: 'Défense', name: 'Défendre un corner', desc: 'Marquage en zone, dégagement vers l\'attaquant resté devant.',
      ball: [40, 1012], opp: [[340, 120], [300, 905], [385, 912], [430, 880], [255, 885], [345, 850], [95, 960], [300, 560], [420, 560], [200, 800], [480, 800]],
      spots: [
        { id: 'gb', g: 'g', p: [345, 998] },
        { id: 'z1', g: 'd', p: [292, 962] },
        { id: 'z2', g: 'd', p: [368, 935] },
        { id: 'z3', g: 'm', p: [436, 958] },
        { id: 'pointe', g: 'a', p: [345, 700] },
        { id: 'z4', g: 'm', p: [252, 918] },
        { id: 'z5', g: 'd', p: [330, 882] },
        { id: 'bord', g: 'm', p: [300, 820] },
        { id: 'ailier', g: 'a', p: [530, 650] },
        { id: 'z6', g: 'm', p: [410, 885] },
        { id: 'court', g: 'd', p: [140, 975] },
      ],
      steps: [
        { note: "Chacun tient sa zone, face au ballon. Le joueur au premier poteau attaque le ballon de la tête.",
          moves: [['z1', 296, 955]],
          opp: [[1, 305, 945], [2, 370, 930], [3, 420, 920]],
          passes: [[[40, 1012], 'z1']] },
        { note: "Dégagement loin vers l'attaquant, qui décroche en appui. Tout le bloc remonte d'un coup.",
          moves: [['pointe', 380, 560], ['ailier', 570, 520], ['z2', 368, 820], ['z3', 430, 840], ['z5', 330, 790], ['z4', 260, 830]],
          passes: [['z1', 'pointe']] },
      ] },
    { id: 'bloc-bas', cat: 'Défense', name: 'Repli en bloc', desc: 'Toute l\'équipe se replie, compacte, et récupère le ballon.',
      ball: [370, 470], opp: [[340, 60], [340, 445], [220, 520], [470, 520], [130, 620], [560, 620], [300, 640], [420, 640], [250, 300], [430, 300], [340, 250]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 985] },
        { id: 'dc1', g: 'd', p: [235, 690] },
        { id: 'dc2', g: 'd', p: [455, 690] },
        { id: 'pivot', g: 'm', p: [340, 520] },
        { id: 'bu', g: 'a', p: [340, 360] },
        { id: 'md', g: 'm', p: [545, 470] },
        { id: 'mg', g: 'm', p: [135, 470] },
        { id: 'ld', g: 'd', p: [600, 610] },
        { id: 'lg', g: 'd', p: [80, 610] },
        { id: 'm2', g: 'm', p: [420, 420] },
        { id: 'a2', g: 'a', p: [235, 370] },
      ],
      steps: [
        { note: "Perte du ballon : tout le monde se replie derrière le ballon. Les lignes se resserrent, rien ne passe dans l'axe.",
          moves: [['gb', 340, 965], ['dc1', 270, 815], ['dc2', 410, 815], ['pivot', 340, 720], ['bu', 345, 575], ['md', 480, 705], ['mg', 200, 705],
            ['ld', 545, 800], ['lg', 135, 800], ['m2', 405, 650], ['a2', 280, 600]],
          opp: [[2, 220, 600], [3, 470, 600], [6, 300, 700], [7, 420, 700]] },
        { note: "Le milieu coupe la passe dans l'axe : ballon récupéré. On relance aussitôt vers l'avant.",
          passes: [[[370, 470], 'pivot']] },
      ] },
    { id: 'pressing', cat: 'Défense', name: 'Pressing haut', desc: 'On presse la relance adverse et on récupère haut.',
      ball: [362, 64], opp: [[340, 42], [235, 150], [445, 150], [120, 235], [560, 235], [340, 265], [215, 335], [465, 335], [340, 480], [180, 490], [500, 490]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 900] },
        { id: 'bu', g: 'a', p: [340, 440] },
        { id: 'a2', g: 'a', p: [220, 430] },
        { id: 'pivot', g: 'm', p: [340, 560] },
        { id: 'dc', g: 'd', p: [340, 700] },
        { id: 'md', g: 'm', p: [520, 520] },
        { id: 'mg', g: 'm', p: [160, 520] },
        { id: 'dc2', g: 'd', p: [460, 700] },
        { id: 'dc3', g: 'd', p: [220, 700] },
        { id: 'm2', g: 'm', p: [430, 580] },
        { id: 'ld', g: 'd', p: [600, 650] },
      ],
      steps: [
        { note: "Signal de pressing : l'attaquant court vers le gardien en fermant la passe à droite. Chacun prend un adversaire proche, le bloc monte.",
          moves: [['bu', 365, 120, 420, 260], ['a2', 205, 195], ['pivot', 345, 330], ['dc', 340, 545], ['md', 535, 270], ['mg', 150, 280],
            ['dc2', 455, 540], ['dc3', 225, 540], ['m2', 440, 380], ['ld', 600, 460], ['gb', 340, 800]] },
        { note: "Le gardien est forcé de jouer côté gauche : on intercepte et on part directement vers le but.",
          passes: [[[362, 64], [205, 205]], ['a2', [330, 30]]] },
      ] },

    /* ---------- Attaque ---------- */
    { id: 'relance', cat: 'Attaque', name: 'Relance courte', desc: 'Sortie de balle au sol depuis le gardien jusqu\'à l\'attaquant.',
      ball: 'gb', opp: [[340, 60], [340, 520], [220, 560], [460, 560], [340, 380], [130, 640], [550, 640], [250, 300], [430, 300], [200, 420], [480, 420]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 985] },
        { id: 'dc', g: 'd', p: [440, 900] },
        { id: 'dc2', g: 'd', p: [240, 900] },
        { id: 'pivot', g: 'm', p: [340, 760] },
        { id: 'bu', g: 'a', p: [340, 430] },
        { id: 'md', g: 'm', p: [540, 680] },
        { id: 'mg', g: 'm', p: [140, 680] },
        { id: 'ld', g: 'd', p: [600, 820] },
        { id: 'lg', g: 'd', p: [80, 820] },
        { id: 'm2', g: 'm', p: [430, 590] },
        { id: 'a2', g: 'a', p: [220, 420] },
      ],
      steps: [
        { note: "Les défenseurs centraux s'écartent, les latéraux montent. Le gardien joue court sur le défenseur libre.",
          moves: [['dc', 515, 905], ['dc2', 170, 905], ['ld', 610, 690], ['lg', 70, 690], ['pivot', 345, 815]] },
        { note: "Le milieu décroche entre les lignes, se retourne et reçoit dans les pieds.",
          moves: [['pivot', 360, 720, 300, 780], ['md', 560, 560], ['mg', 120, 560]],
          passes: [['gb', 'dc']] },
        { note: "Passe verticale vers le milieu, puis directement dans les pieds de l'attaquant qui vient en appui.",
          moves: [['bu', 345, 540], ['a2', 250, 330], ['m2', 470, 420]],
          passes: [['dc', 'pivot'], ['pivot', 'bu']] },
      ] },
    { id: 'aile', cat: 'Attaque', name: 'Débordement et centre', desc: 'Recentrage de l\'ailier, dédoublement, centre en retrait.',
      ball: 'ail', opp: [[340, 42], [290, 140], [400, 140], [520, 190], [170, 200], [340, 260], [450, 320], [250, 330], [340, 450], [520, 460], [180, 480]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 960] },
        { id: 'ail', g: 'a', p: [560, 390] },
        { id: 'bu', g: 'a', p: [340, 300] },
        { id: 'ld', g: 'd', p: [570, 590] },
        { id: 'm1', g: 'm', p: [420, 440] },
        { id: 'rest', g: 'd', p: [300, 650] },
        { id: 'mg', g: 'm', p: [160, 420] },
        { id: 'rest2', g: 'd', p: [180, 700] },
        { id: 'm2', g: 'm', p: [440, 560] },
        { id: 'a2', g: 'a', p: [220, 330] },
        { id: 'rest3', g: 'd', p: [460, 700] },
      ],
      steps: [
        { note: "L'ailier rentre vers l'axe et attire son défenseur. Le latéral dédouble à toute vitesse dans son dos.",
          moves: [['ail', 470, 340, 545, 330], ['ld', 612, 205, 650, 400], ['m1', 430, 380]],
          passes: [['ail', 'ld']] },
        { note: "Appels dans la surface : premier poteau, point de penalty et second poteau.",
          moves: [['bu', 392, 105, 420, 210], ['mg', 250, 140], ['a2', 300, 175], ['m1', 365, 230]] },
        { note: "Centre en retrait au point de penalty et frappe du plat du pied.",
          passes: [['ld', 'm1'], ['m1', [318, 30]]] },
      ] },
    { id: 'une-deux', cat: 'Attaque', name: 'Une-deux dans l\'axe', desc: 'Combinaison rapide avec l\'attaquant en appui.',
      ball: 'm1', opp: [[340, 42], [280, 165], [410, 165], [340, 245], [520, 220], [160, 220], [250, 340], [440, 340], [340, 420], [520, 450], [170, 450]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 960] },
        { id: 'm1', g: 'm', p: [335, 470] },
        { id: 'bu', g: 'a', p: [340, 330] },
        { id: 'a2', g: 'a', p: [525, 330] },
        { id: 'rest', g: 'd', p: [340, 680] },
        { id: 'mg', g: 'm', p: [170, 420] },
        { id: 'rest2', g: 'd', p: [200, 650] },
        { id: 'm2', g: 'm', p: [470, 480] },
        { id: 'a3', g: 'a', p: [200, 330] },
        { id: 'rest3', g: 'd', p: [480, 650] },
        { id: 'm3', g: 'm', p: [340, 560] },
      ],
      steps: [
        { note: "L'attaquant vient en appui. L'ailier part en diagonale pour emmener un défenseur avec lui.",
          moves: [['bu', 340, 360], ['a2', 470, 195, 560, 250], ['a3', 230, 200]],
          passes: [['m1', 'bu']] },
        { note: "Remise en une touche dans la course du milieu qui a enchaîné l'appel.",
          moves: [['m1', 385, 222, 300, 330]],
          passes: [['bu', 'm1']] },
        { note: "Frappe croisée à ras de terre.",
          passes: [['m1', [316, 30]]] },
      ] },

    /* ---------- Transitions ---------- */
    { id: 'contre', cat: 'Transitions', name: 'Contre-attaque', desc: 'Récupération basse, passe longue, finition à plusieurs.',
      ball: 'rec', opp: [[340, 45], [300, 380], [430, 380], [300, 860], [420, 850], [240, 760], [470, 760], [340, 700], [200, 640], [500, 640], [340, 560]],
      spots: [
        { id: 'gb', g: 'g', p: [340, 985] },
        { id: 'rec', g: 'd', p: [300, 800] },
        { id: 'bu', g: 'a', p: [360, 540] },
        { id: 'md', g: 'm', p: [560, 620] },
        { id: 'mg', g: 'm', p: [140, 620] },
        { id: 'pivot', g: 'm', p: [340, 680] },
        { id: 'dc', g: 'd', p: [430, 830] },
        { id: 'ld', g: 'd', p: [580, 760] },
        { id: 'lg', g: 'd', p: [100, 760] },
        { id: 'm2', g: 'm', p: [440, 650] },
        { id: 'a2', g: 'a', p: [240, 560] },
      ],
      steps: [
        { note: "Ballon récupéré : passe longue immédiate dans la course de l'attaquant. Les ailiers sprintent vers l'avant.",
          moves: [['bu', 420, 320, 440, 450], ['md', 570, 340], ['mg', 160, 350], ['a2', 250, 380], ['pivot', 340, 520]],
          opp: [[3, 320, 700], [4, 420, 700]],
          passes: [['rec', 'bu']] },
        { note: "L'attaquant fixe le dernier défenseur en conduisant le ballon. Les ailiers plongent vers le but.",
          moves: [['bu', 420, 225], ['md', 515, 170, 590, 240], ['mg', 245, 150, 160, 260], ['a2', 300, 230]],
          opp: [[1, 360, 250], [2, 430, 280]] },
        { note: "Passe en retrait au joueur démarqué de l'autre côté et frappe.",
          passes: [['bu', 'mg'], ['mg', [320, 30]]] },
      ] },
  ];

  const CATS = ['Coups de pied arrêtés', 'Attaque', 'Défense', 'Transitions'];
  return { list: DEFS, cats: CATS };
})();

// Ligne de chaque poste de la composition : g (gardien), d, m, a
function linesOf(formation) {
  const rows = baseOf(formation).split('-').map(Number), R = rows.length, g = ['g'];
  rows.forEach((c, k) => { const L = k === 0 ? 'd' : k === R - 1 ? 'a' : 'm'; for (let j = 0; j < c; j++) g.push(L); });
  return g;
}

// Calcule les étapes d'un scénario pour l'équipe actuelle, sans rien modifier
function buildScenario(id) {
  const d = SCENARIOS.list.find(s => s.id === id);
  if (!d) return null;
  const n = S.home.length, M = d.mirror ? (x => W - x) : (x => x);
  const pt = a => ({ x: M(a[0]), y: a[1] });
  const lines = linesOf(S.formation), base = layout(S.formation);
  const spots = d.spots.slice(0, n);
  const map = {}, home = base.map(p => ({ ...p })), used = new Set([0]);
  map[spots[0].id] = 0; home[0] = pt(spots[0].p);
  const roleIdx = r => { const pid = S.roles && S.roles[r]; const i = pid ? S.lineup.indexOf(pid) : -1; return i > 0 ? i : -1; };
  const PREF = { d: ['d', 'm', 'a'], m: ['m', 'a', 'd'], a: ['a', 'm', 'd'], g: ['d', 'm', 'a'] };
  const put = (sp, i) => { used.add(i); map[sp.id] = i; home[i] = pt(sp.p); };
  // 1. Les tireurs désignés d'abord ; 2. les autres places, par ligne préférée et au plus près
  spots.slice(1).forEach(sp => { if (sp.r) { const i = roleIdx(sp.r); if (i > 0 && !used.has(i)) put(sp, i); } });
  spots.slice(1).forEach(sp => {
    if (map[sp.id] != null) return;
    const target = pt(sp.p);
    for (const L of PREF[sp.g || 'm']) {
      const free = lines.map((l, i) => i).filter(i => i > 0 && !used.has(i) && lines[i] === L);
      if (!free.length) continue;
      free.sort((a, b) => Math.abs(base[a].x - target.x) - Math.abs(base[b].x - target.x));
      put(sp, free[0]); return;
    }
  });

  const opp = mirror(base).map((p, i) => d.opp && d.opp[i] ? pt(d.opp[i]) : p);
  const ballAt = b => {
    if (typeof b === 'string' && map[b] != null) { const p = home[map[b]]; return { x: p.x + 30, y: p.y + 28, own: map[b] }; }
    if (Array.isArray(b)) return { ...pt(b), own: -1 };
    return { x: 340, y: 525, own: -1 };
  };
  let st = { home, opp, ball: ballAt(d.ball) };
  const frames = [];
  // actionClip lit S.showOpp : on le règle le temps du calcul, puis on le remet
  const keep = S.showOpp; S.showOpp = !!d.opp;
  d.steps.forEach(step => {
    const arrows = [], end = cp(st.home), moved = new Set();
    (step.moves || []).forEach(([sid, x, y, cx, cy]) => {
      const i = map[sid]; if (i == null) return;
      const s = st.home[i], e = pt([x, y]);
      const a = { k: 'run', x1: Math.round(s.x), y1: Math.round(s.y), x2: e.x, y2: e.y, t: 'h', p: i };
      if (cx != null) { a.cx = M(cx); a.cy = cy; }
      arrows.push(a); end[i] = e; moved.add(i);
    });
    (step.opp || []).forEach(([j, x, y]) => {
      if (!d.opp || j >= n) return;
      const s = st.opp[j], e = pt([x, y]);
      arrows.push({ k: 'run', x1: Math.round(s.x), y1: Math.round(s.y), x2: e.x, y2: e.y, t: 'o', p: j });
    });
    (step.passes || []).forEach(([from, to], k) => {
      let s, i = -1;
      // Une passe enchaînée part de l'arrivée du joueur, la première de sa position de départ
      if (typeof from === 'string') { i = map[from]; if (i == null) return; s = k > 0 ? end[i] : st.home[i]; }
      else s = pt(from);
      let e;
      if (typeof to === 'string') { const j = map[to]; if (j == null) return; e = end[j]; }
      else e = pt(to);
      const a = { k: 'pass', x1: Math.round(s.x), y1: Math.round(s.y), x2: Math.round(e.x), y2: Math.round(e.y) };
      if (i >= 0) { a.t = 'h'; a.p = i; }
      arrows.push(a);
    });
    const f = { home: cp(st.home), opp: cp(st.opp), ball: { ...st.ball }, arrows, note: step.note };
    frames.push(f);
    const r = actionClip(f, 0).end;
    st = { home: r.home, opp: r.opp, ball: r.ball };
  });
  S.showOpp = keep;
  return { d, frames };
}

function applyScenario(id) {
  const b = buildScenario(id);
  if (!b) return null;
  const { d, frames } = b;
  stop(); before();
  S.showOpp = !!d.opp;
  S.name = d.name;
  S.frames = frames;
  const f0 = frames[0];
  S.home = cp(f0.home); S.opp = cp(f0.opp); S.ball = { ...f0.ball }; S.arrows = structuredClone(f0.arrows);
  ui.step = 0; ui.tool = 'move';
  emit('all');
  return d;
}
