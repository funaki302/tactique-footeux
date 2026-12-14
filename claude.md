# Tableau tactique — notes pour Claude Code

Application web de tableau tactique de football pour une équipe amateur (foot à 5, 7, 9 ou 11). Le coach place les joueurs sur un terrain, trace des courses et des passes, enregistre des étapes et les rejoue en animation. Il peut aussi personnaliser le maillot. L'interface est entièrement en **français**.

## Lancer le projet

- Double-cliquer sur `index.html` : l'app doit marcher en `file://`, **sans serveur**.
- Aucune dépendance ni étape de build. Seule ressource externe : la police Google Fonts (Barlow / Barlow Condensed), avec une police de secours si elle ne charge pas.

## Contrainte importante : pas de modules ES

Les scripts sont des **scripts classiques**, chargés dans cet ordre à la fin de `<body>` :

```
js/store.js → js/kit.js → js/pitch.js → js/scenarios.js → js/panels.js → js/export.js → js/intro.js → js/app.js
```

- Pas de `import`/`export`, ni de `type="module"`. Chrome bloque les modules en `file://`, et c'était la cause d'un bug précédent (page vide).
- Les `const`/`let`/`function` déclarés au niveau racine sont partagés entre les fichiers, via la portée globale des scripts classiques.
- **Ne jamais redéclarer le même nom au niveau racine dans deux fichiers** : ça provoque une SyntaxError et tout le script s'arrête. Par exemple, `esc` existe une seule fois, dans `panels.js`.
- `app.js` est entièrement enveloppé dans un bloc `{ ... }` pour garder ses variables locales.
- `S` (l'état) est un `let` global, réassigné par `doUndo`/`doRedo`. Il faut toujours lire `S` au moment de l'appel, et ne jamais en garder une copie.

## Structure

```
index.html      Structure : en-tête (nom d'équipe, format 5/7/9/11, système, annuler/rétablir),
                zone terrain (outils, SVG #pitch, barre d'étapes), panneau latéral à onglets
css/app.css     Tout le style. Variables CSS dans :root, thème clair/sombre via light-dark()
                et [data-theme]. Couleurs : navy #172a46, bleu #2f80c3, bleu glace #a8daf2
js/store.js     État, formations, historique, sauvegarde localStorage, bibliothèque de tactiques
js/kit.js       Dessin des maillots en SVG (8 motifs + image importée), réduction d'image
js/pitch.js     Terrain SVG : rendu, glisser-déposer, flèches, gomme, passe animée, lecture des étapes
js/scenarios.js Scénarios prêts à l'emploi (SCENARIOS) et applyScenario(id)
js/panels.js    Panneau latéral : onglets Équipe / Maillot / Tactiques
js/export.js    Fenêtre « Partager » : vidéo MP4, image PNG, fichier .tactique.json (export/import). Un seul nom global : EXP
js/intro.js     Présentation à la première visite (11 diapositives animées en SVG/SMIL, puis repères sur l'écran). Un seul nom global : INTRO
js/app.js       Point d'entrée : relie en-tête, outils, séquence et panneau
```

## Modèle de données (`S` dans store.js)

```js
{
  v: 1, team, name,              // nom d'équipe, nom de la tactique en cours
  roster: [{id, name, num, pos}],// effectif (num et pos en texte)
  fmt: 7, formation: '3-2-1',    // FORMATIONS[fmt] liste les systèmes possibles, ou le nom d'une formation perso
  customF?: {name, fmt, base, pts}, // formation personnalisée en cours (copiée dans la tactique)
  lineup: [id|null, ...],        // un id de joueur par poste (index 0 = gardien)
  home: [{x,y}], opp: [{x,y}],   // positions, même index que lineup
  showOpp: false,
  ball: {x, y, own},             // own = index du joueur qui a le ballon, ou -1
  arrows: [{k:'run'|'pass', x1,y1,x2,y2, t?:'h'|'o', p?:index, cx?,cy?}], // t/p = joueur d'origine, cx/cy = contrôle de courbe (courses)
  frames: [{home, opp, ball:{x,y,own}, arrows, note?}], // étapes : positions de départ + flèches à jouer + consigne
  roles: {cap?, ck?, fk?, pk?},  // id du capitaine et des tireurs (corners, coups francs, penaltys)
  kit: {pattern, c:[4 couleurs], trim, shorts, num, img},
  oppColor
}
```

- Repère du terrain : `W=680`, `H=1050` (viewBox `-20 -20 720 1090`). Notre équipe attaque vers le haut et le gardien est en bas (y≈985).
- `layout(formation)` calcule les positions de départ. `mirror()` place les adversaires.
- Le ballon tenu par un joueur est décalé de `+30, +28` par rapport au joueur.

## Interface et responsive

- Toute la page tient dans la hauteur de l'écran (`body` en colonne, `height:100dvh`). Le terrain est dimensionné avec les unités de conteneur (`.board{container-type:size}`, largeur `min(100cqw, 100cqh × 720/1090)`) : il prend toute la place libre sans défilement.
- Design repris de la maquette artefact « Tableau tactique » : thème **clair par défaut** (fond `#f5f8fb`, cartes blanches, en-tête marine, action principale `#1d6aa5`). Thème au choix dans Style → Affichage (`tactique-theme` : `light` | `dark` | `auto`, appliqué par `setTheme()` dans panels.js via `html[data-theme]`).
- Terrain : 4 grandes tuiles d'outils, puis une ligne avec l'aide de l'outil (`#hint`) et les pastilles Adversaires / Traces / Effacer. Les messages (`say()` dans app.js) s'affichent dans une bulle en haut du terrain (`#say`, classe `.on`).
- Sous le terrain : pastilles d'étapes + « Ajouter l'étape » (pointillés), carte de consigne (`#noteCard`, compteur `#noteCount`), puis Tout lire / Étape N / vitesse (`#speed`, bouton qui alterne ×1, ×2, ×0,5) / Partager.
- Vidéo et image : signature « Conçu par infinity dev » avec le logo en bas à droite (`LOGO` de panels.js, réutilisé par export.js). Terrain de la vidéo à l'échelle 1,37 pour lui laisser la place.
- Signature : « Application conçue par infinity dev » avec le logo infinity (`CREDIT` dans panels.js, ajouté en bas de chaque onglet du panneau). Le logo sert aussi d'icône d'onglet (favicon en SVG dans index.html). Police Syne 800 pour le mot « infinity dev ».
- Panneau : titre de page (`.ph`), sections en cartes (`.card`). Tactiques a deux sous-onglets (`libTab` : « Mes tactiques » d'abord, puis « Scénarios »), une recherche (`#q`, filtrage sans reconstruire le panneau) et une miniature du terrain par tactique (`thumb()`).
- Téléphone (≤ 760 px) : en-tête sur deux lignes, navigation blanche en bas (Terrain / Équipe / Style / Tactiques). `body[data-view=pitch|panel]` choisit l'écran affiché ; le terrain caché reste dessiné (opacité 0, `inert`), car un SVG en `display:none` casse les dégradés des maillots utilisés par l'écusson. L'onglet « Terrain » (`.only-m`) n'existe que sur téléphone. `isPhone()` est défini dans panels.js.
- Téléphone, terrain le plus grand possible : en-tête sur une seule ligne (format et système passent dans la carte « Format et système » de l'onglet Équipe, `.only-mb`, `data-pfmt` / `data-psys`, options par `sysOptions()`), outils et interrupteurs sur une seule rangée (`.toolbar`), aide de l'outil affichée dans la bulle `#say` au changement d'outil, consigne sur une ligne, barre du bas de 62 px masquée pendant la saisie. Sous 640 px de haut, libellés des outils masqués.
- Téléphone, disposition actuelle (dernier bloc de app.css) : `.stage` en grille, terrain à gauche et colonne d'outils de 48 px à droite (icônes seules, libellés masqués visuellement mais lus par les lecteurs d'écran) ; une seule ligne Lire / Lire l'étape (icône) / pastilles + Ajouter / vitesse / Partager ; la consigne s'ouvre avec le crayon de la pastille ouverte (`.stepn`, `noteOpen`, `#noteCard.open`).
- Au doigt, `nearestObj()` (pitch.js) attrape le joueur ou le ballon le plus proche (75 unités) même si on touche à côté.
- Cache de GitHub Pages (10 min) : index.html charge `css/app.css?v=…` et `js/*.js?v=…`. **Changer ce numéro à chaque mise en ligne.**
- Ne pas utiliser `scrollIntoView` dans le terrain : sur téléphone il faisait défiler toute la page (en-tête et menu remontaient). La rangée d'étapes défile en réglant `scrollLeft`.
- Une étape ouverte affiche une croix sur sa pastille pour la supprimer (il n'y a plus de bouton séparé).
- La fenêtre Partager devient un panneau qui monte du bas sur téléphone.
- Plein écran (`#tFull`, dernière pastille des interrupteurs) : classe `body.full` qui masque en-tête, panneau et navigation ; sur ordinateur, terrain sur toute la hauteur avec outils et lecture dans une colonne à droite ; sur téléphone, même disposition qu'en temps normal (outils dans la colonne de droite) sans en-tête ni navigation. API plein écran du navigateur en plus quand elle existe (pas sur iPhone). Échap ou le même bouton pour sortir.
- Téléphone : le système de jeu reste dans l'en-tête (`.brand` en `display:contents`, `.fmtrow` réduit au sélecteur `.sys`, mot « Système » dans un `<em>` masqué). Le format se change dans l'onglet Équipe.
- Présentation (`INTRO` dans intro.js, clé `tactique-intro-v1`) : lancée par app.js à la première visite, et par le bouton « Revoir la présentation » (Style → Affichage, `data-act=intro` → événement `intro`). Diapositives : écran d'ouverture « infinity dev présente », toutes les fonctions, fin « Application conçue par infinity dev ». Puis repères (`.in-hole`) sur `.tools`, `#pitch`, `#addStep`, `#play`, `#tFull`, `.tabs`. Éviter les classes de l'app (ex. `.play`) dans le HTML des diapositives.
- Retour au terrain sur téléphone : `repaint()` (app.js) affiche `.loader` sur `.board` et redessine le terrain, car le terrain resté caché revenait parfois blanc. `.board.loading` est aussi présent au démarrage.

## Maillot du gardien

- `S.gkKit` (même forme que `S.kit`, sans short ni image) et `S.oppGkColor`. Valeurs par défaut `DEFAULT_GK` et `DEFAULT_OPP_GK` dans store.js.
- `kitFor(i)` renvoie le maillot du poste i (poste 0 = gardien). Symboles SVG : `kh` joueurs, `kg` gardien, `ko` adversaires, `kog` gardien adverse.
- Réglages dans l'onglet Style, section « Maillot du gardien » (`data-gpat`, `data-gcol`).

## Types de terrain

- `SURFACES` (pitch.js) : couleur de fond, bandes de tonte facultatives, matière en motif SVG (`tx`), couleur des lignes, couleurs des courses (`run`) et des passes (`pass`), et `lg` pour la légende de la vidéo si ces couleurs ne se voient pas sur fond marine.
- Une surface avec `futsal: true` (Salle) est dessinée par `futsalLines()` : lignes de futsal à 24,75 unités par mètre (25 × 40 m) dans le même rectangle, mêmes buts, donc aucun changement de positions.
- `S.surface` (défaut `herbe`). `field(id)` dessine le terrain ; il est redessiné dans `defs()` seulement quand la surface change, avec les pointes de flèches (`#gMk`).
- Le choix se fait en haut de l'onglet Style (ancien onglet Maillot).

## Scénarios (js/scenarios.js)

- Un scénario liste des « places » par ordre d'importance (`g`/`d`/`m`/`a` = ligne préférée, `r` = tireur désigné). Seules les N premières sont utilisées (N = joueurs du format) : il marche en 5, 7, 9 et 11. La place 0 est toujours le gardien.
- Attribution : d'abord les tireurs désignés (`S.roles`), puis chaque place reçoit le joueur libre de la ligne préférée le plus proche en x.
- Les étapes donnent des courses (`moves`), des passes (`passes`, vers une place ou un point) et des courses adverses (`opp`). Les positions de l'étape suivante sont calculées avec `actionClip(...).end`. `mirror: true` retourne le scénario gauche/droite.
- Une passe qui finit dans un but est un tir : elle n'a pas de receveur (`inGoal` dans actionClip). Viser entre x 305 et 375.
- `buildScenario(id)` calcule `{d, frames}` sans modifier l'état (il règle `S.showOpp` le temps du calcul, car `actionClip` le lit) ; `applyScenario` l'utilise, et panels.js s'en sert pour les miniatures des cartes (`scnThumb`).
- Après `applyScenario`, panels.js envoie l'événement `scenario` ; app.js revient au terrain et affiche la consigne de l'étape 1.
- Les flèches sont dessinées au-dessus des adversaires et sous notre équipe.

## Flux de mise à jour

- Toute modification qui doit pouvoir être annulée : `before()` (empile l'historique), puis on modifie `S`, puis `emit(quoi)`.
- `emit()` sauvegarde dans localStorage puis appelle les abonnés. `app.js` → `all(what)` redessine le terrain, l'en-tête, les outils, la séquence et le panneau (sauf `what==='pitch'` sur un autre onglet que Équipe).
- Les saisies en cours (nom de joueur, sélecteur de couleur) modifient `S` puis appellent seulement `draw()`. Le `emit` arrive à l'événement `change`, pour ne pas reconstruire le panneau pendant la saisie.
- `draw()` reconstruit les calques SVG. Les symboles de maillot (`#kh`, `#ko`, `#ks`) ne sont régénérés que si le kit change (cache `defsKey`).
- Lecture (`pitch.js`) : `timeline()` construit des clips. Pour chaque étape, `actionClip` joue ses flèches : les courses déplacent le joueur (enchaînables), les passes déplacent le ballon l'une après l'autre dans l'ordre de tracé ; le receveur est le joueur le plus proche de l'arrivée après les courses. Si deux étapes ne s'enchaînent pas, `moveClip` interpole les positions. Les flèches du terrain non enregistrées (`ui.step === -1`) sont jouées à la fin.
- Courses courbes : le tracé à main levée est converti en courbe quadratique (`fitCurve`) ; avec l'outil Course, une poignée au milieu de chaque course permet de la courber (`bendThrough`). L'animation suit la courbe (`arrowPts`).
- « Lire l'étape » (`playStep`) joue seulement l'étape ouverte depuis ce qu'on voit, puis ouvre l'étape suivante pour avancer pas à pas. « Tout lire » rejoue toute la séquence.
- L'étape ouverte (`ui.step >= 0`) enregistre automatiquement les modifications du terrain (dans `all()` de app.js) : il n'y a plus de bouton « Mettre à jour ».
- « Ajouter l'étape » enregistre positions + flèches, anime l'étape, puis place les joueurs à l'arrivée et vide les flèches pour préparer l'étape suivante.
- Pendant la lecture, `ui.view` contient les positions interpolées. `ui.playing` bloque l'édition.

## Formations personnalisées

- `CUSTOM` (store.js, clé `tactique-formations-v1`) : `[{name, fmt, base, pts}]`. `base` est le système équivalent (« 3-1-2 »), calculé par `lineOrder()` en groupant les joueurs de champ par lignes (écart en y < 70) ; `pts` est rangé gardien d'abord, puis de l'arrière vers l'avant et de gauche à droite.
- `customOf(f)` cherche d'abord `S.customF`, puis `CUSTOM` pour le format en cours ; `layout()`, `roleOf()` et `linesOf()` passent par `baseOf()` / `customOf()`. `curS()` évite l'erreur d'accès à `S` pendant le chargement.
- `saveFormation(name)` (onglet Équipe, carte « Mes formations ») : sans étapes, la formation est appliquée tout de suite (postes renumérotés, `lineup`, `ball.own` et `arrows.p` remappés) ; avec des étapes, elle est seulement ajoutée à la liste Système.
- Un fichier importé avec `customF` ajoute cette formation à `CUSTOM`.

## Sauvegarde (localStorage, toujours dans un try/catch)

- `tactique-pro-v1` : état courant
- `tactique-pro-lib-v1` : tactiques enregistrées `[{name, data, at}]`
- `tactique-tab` : dernier onglet ouvert
- `tactique-theme` : `light` (défaut), `dark` ou `auto` ; bouton lune/soleil dans l'en-tête (`#themeBtn`) et Style → Affichage
- `tactique-formations-v1` : formations personnalisées
- `tactique-intro-v1` : présentation déjà vue

Si la forme de l'état change, il faut garder la compatibilité ou convertir les anciennes données (vérifier `v`).

## Conventions

- Tout texte venant de l'utilisateur passe par `esc()` avant d'être inséré dans du HTML ou du SVG.
- Pas de `alert`, `confirm` ni `prompt` : l'app est aussi publiée dans un cadre isolé où ils sont bloqués. Les messages passent par les zones `.toast`.
- Cibles tactiles d'au moins 44 px, focus visible, animations coupées si `prefers-reduced-motion`.
- Libellés en français et en casse de phrase.

## Limites connues

- Les données restent dans le navigateur, sur un seul appareil : pas de partage entre coéquipiers.
- Enregistrement sur téléphone : sur iPhone/iPad (`IOS`), « Enregistrer dans la galerie » ouvre la feuille de partage (`navigator.share`, choix « Enregistrer la vidéo ») et « Télécharger le fichier » vient en second. Sur Android, la feuille de partage n'a pas d'option d'enregistrement : téléchargement direct (Téléchargements, visible dans la Galerie), « Partager (WhatsApp…) » en second. Dans le navigateur intégré d'une appli (`IN_APP` : WhatsApp, Facebook, Instagram…), on passe par le partage s'il existe et on conseille d'ouvrir la page dans Chrome ou Safari. Le lien de téléchargement est ajouté dans la fenêtre `#share` (modale : le reste de la page est inerte, Safari ignorait le clic).
- Partage : la vidéo est dessinée sur un canvas 1080 × 1920 (redessin complet en Canvas 2D, le terrain et les maillots sont convertis une fois en images depuis le SVG). Elle est encodée image par image avec WebCodecs (H.264) puis assemblée en MP4 par le petit écrivain `mp4()` : durée exacte, plus rapide que le temps réel. Sans WebCodecs, secours en temps réel avec MediaRecorder (moins fiable : l'encodeur peut perdre la fin).
- Pas d'export PDF.
- Changer de format ou de système efface les étapes, parce que le nombre de joueurs change.