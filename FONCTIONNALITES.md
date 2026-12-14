# Tableau tactique — liste des fonctionnalités

Application web de tableau tactique de football pour une équipe amateur (foot à 5, 7, 9 ou 11).
Le coach place ses joueurs, trace des courses et des passes, construit une séquence en plusieurs étapes, la rejoue en animation et l'envoie à son équipe en vidéo.

Ce document décrit **tout ce que l'application fait aujourd'hui**, écran par écran. Il sert de cahier des charges pour la reconstruire avec un design propre et professionnel. Rien ne doit être perdu ; la section 10 liste ce qu'il faut améliorer au passage.

---

## 1. Principes généraux

- **Langue :** tout en français, libellés en casse de phrase (« Ajouter l'étape », pas « Ajouter L'Étape »).
- **Public :** un entraîneur amateur, souvent sur téléphone, au bord du terrain. Il doit comprendre chaque écran sans explication.
- **Mobile d'abord :** l'app doit être aussi agréable sur téléphone que sur ordinateur.
- **Tactile :** toutes les cibles font au moins 44 px. Glisser-déposer au doigt et à la souris.
- **Accessibilité :** focus visible au clavier, libellés lisibles par les lecteurs d'écran, animations coupées si l'utilisateur a demandé moins de mouvement (`prefers-reduced-motion`).
- **Pas de fenêtres système** (`alert`, `confirm`, `prompt`) : les messages s'affichent dans l'interface.
- **Identité visuelle actuelle :** bleu marine `#172a46`, bleu `#2f80c3`, bleu glace `#a8daf2`, rouge `#d93a3a` (adversaires), terrain vert rayé. Polices Barlow (texte) et Barlow Condensed (titres, numéros). Thème clair ou sombre selon le système.

---

## 2. Structure de l'écran

### Ordinateur et tablette
- **En-tête** en haut sur toute la largeur.
- **Zone terrain** à gauche : barre d'outils, terrain, puis étapes et lecture. Elle tient dans la hauteur de l'écran, sans défilement.
- **Panneau latéral** à droite (environ 320 à 400 px), avec trois onglets : **Équipe**, **Style**, **Tactiques**. Il défile indépendamment.

### Téléphone (≤ 760 px)
- **En-tête compact** sur une ligne : maillot, nom de l'équipe, **système de jeu** (menu déroulant), thème, annuler/rétablir. Le format (5, 7, 9, 11) se change dans l'onglet Équipe.
- **Un seul écran à la fois**, choisi par une **barre de navigation en bas** : Terrain, Équipe, Style, Tactiques. L'onglet actif est mis en évidence (icône dans une pastille bleue).
- **Écran Terrain sans défilement :** outils (icône + libellé court), terrain le plus grand possible, pastilles d'étapes, barre de lecture.
- **Bulle d'aide** posée par-dessus le terrain, qui s'efface après quelques secondes.
- La fenêtre **Partager** devient un panneau qui monte du bas.
- **Plein écran** (bouton à quatre coins avec les interrupteurs) : seuls le terrain, les outils et la lecture restent. Sur ordinateur, terrain sur toute la hauteur et outils à droite ; sur téléphone, terrain sur toute la largeur avec les outils dans la colonne de droite.
- **Présentation à la première visite** : diapositives animées sur fond marine (glisser ou flèches pour avancer, « Passer » à tout moment) :
  1. écran d'ouverture avec le logo infinity qui se dessine, « infinity dev présente » ;
  2. l'équipe sur le terrain ; 3. déplacer les joueurs (doigt animé) ; 4. courses et passes ; 5. séquence en étapes et consignes ; 6. lecture, vitesse et traces ; 7. les 12 scénarios ; 8. formations et rôles ; 9. style (maillots, terrains, thème) ; 10. partage (vidéo, image, fichier) ;
  11. « Prêt à coacher ? » avec « Application conçue par infinity dev ».
  Puis des **repères lumineux** sur l'écran réel : outils, terrain, « Ajouter l'étape », Lire, plein écran, menu. Bouton **Revoir la présentation** dans Style → Affichage. Animations coupées si l'appareil demande moins de mouvement.
- **Indicateur de chargement** sur le terrain au démarrage et au retour depuis un onglet du menu.
- Respect de l'encoche et de la barre du bas de l'iPhone ; pas de zoom automatique dans les champs (texte à 16 px).
- **Écrans bas (≤ 700 px de haut) :** libellés des outils masqués, contrôles plus compacts.

---

## 3. En-tête

| Élément | Comportement |
|---|---|
| Maillot de l'équipe | Petite image du maillot actuel, mise à jour en direct. |
| Nom de l'équipe | Champ modifiable directement (40 caractères max). Vide → « Mon équipe ». |
| Format | Boutons 5 / 7 / 9 / 11 (nombre de joueurs par équipe). |
| Système | Liste déroulante des systèmes disponibles pour le format choisi (voir ci-dessous). |
| Annuler / Rétablir | Boutons ↶ ↷, désactivés quand il n'y a rien à annuler. Raccourcis Ctrl+Z et Ctrl+Maj+Z (pas quand on écrit dans un champ). 80 niveaux. |

**Systèmes par format :**
- 5 : 2-1-1, 1-2-1, 2-2, 3-1, 1-1-2
- 7 : 3-2-1, 2-3-1, 3-1-2, 2-1-2-1, 3-3, 2-2-2, 1-3-2, 2-1-3
- 9 : 3-3-2, 3-2-3, 2-4-2, 3-4-1, 4-3-1, 4-2-2, 3-1-3-1, 2-3-3
- 11 : 4-3-3, 4-4-2, 3-5-2, 4-2-3-1, 4-1-4-1, 4-4-1-1, 3-4-3, 5-3-2, 5-4-1, 4-1-2-1-2, 3-4-1-2, 4-3-2-1

**Mes formations (personnalisées)** : dans l'onglet Équipe, on place les joueurs où l'on veut puis « Enregistrer la disposition actuelle » avec un nom. La formation apparaît dans la liste Système (groupe « Mes formations ») avec son équivalent (« Losange (1-2-1) »). On peut l'utiliser, la mettre à jour (même nom) ou la supprimer. Elle suit la tactique dans les fichiers partagés.

**Thème** : bouton lune / soleil dans l'en-tête pour passer en clair ou en sombre ; Style → Affichage propose aussi « Comme l'appareil ».

Changer de format ou de système replace les joueurs selon le système, remet le ballon au centre et **efface les étapes**, car le nombre de joueurs change. Les joueurs déjà sur le terrain sont gardés autant que possible, puis on complète avec le banc.

---

## 4. Le terrain

- **Terrain vertical** aux proportions réelles, toutes les lignes : surfaces, points de penalty, rond central, arcs de corner, buts.
- **Type de terrain au choix** (voir 8.2) : herbe naturelle, synthétique, stabilisé, salle (parquet), bitume, tableau noir, tableau blanc.
- **Notre équipe attaque vers le haut** ; notre gardien est en bas.
- **Joueurs :** dessinés avec le maillot de l'équipe, une ombre au sol, le **numéro** sur le maillot et le **nom** dessous.
- **Capitaine :** pastille jaune « C » sur l'épaule.
- **Porteur du ballon :** léger halo bleu glace autour du maillot.
- **Ballon :** blanc avec pentagone noir et ombre. Quand un joueur l'a, il est collé à son pied droit.
- **Gardiens :** notre gardien porte son propre maillot (jaune par défaut) ; le gardien adverse a une couleur à part (vert par défaut).
- **Adversaires** (si affichés) : maillots unis de la couleur choisie, sans nom ni numéro.
- **Flèches :** courses en trait plein, passes en pointillé, avec une pointe de flèche. Leurs couleurs dépendent du terrain pour rester lisibles (blanc et bleu glace sur l'herbe, bleu marine sur le tableau blanc, jaune craie sur le tableau noir…). Ordre d'affichage : adversaires, puis flèches, puis notre équipe.

---

## 5. Outils du terrain

### Groupe 1 : mode d'édition (un seul actif à la fois)

| Outil | Ce qu'il fait |
|---|---|
| **Déplacer** | Glisser un joueur, un adversaire ou le ballon pour le déplacer. **Toucher un joueur** (sans glisser) lui envoie le ballon avec une petite animation de passe. Quand on déplace le porteur, le ballon suit. Les flèches qui partent d'un joueur suivent ce joueur. |
| **Course** | Glisser depuis un joueur pour tracer sa course. **Tracé à main levée en arc → flèche courbe** ; tracé droit → flèche droite. Partir du bout d'une course existante l'**enchaîne** (le joueur fera les deux à la suite). Chaque course a un **rond au milieu** : le glisser courbe la flèche ; le ramener sur la ligne la redresse. |
| **Passe** | Glisser du porteur (ou du ballon) vers un partenaire ou vers l'espace. Les passes se jouent **dans l'ordre où elles sont tracées**. Une passe qui finit dans le but adverse est un **tir**. |
| **Gomme** | Toucher une flèche pour la supprimer. |

Une flèche de moins de 30 unités (simple clic) n'est pas créée.

### Groupe 2 : actions

| Bouton | Ce qu'il fait |
|---|---|
| **Adversaires** | Affiche ou masque l'équipe adverse (placée en miroir de notre système). |
| **Traces** | Affiche le chemin parcouru par chaque joueur et par le ballon sur toutes les étapes (pointillés et points). |
| **Effacer** | Supprime toutes les flèches du terrain (désactivé s'il n'y en a pas). |

### Aide contextuelle
Une ligne d'aide change selon l'outil, par exemple : « Glissez du porteur vers un partenaire ou vers l'espace. » Les messages importants (étape enregistrée, scénario chargé…) s'y affichent pendant quelques secondes.

---

## 6. Étapes (séquence)

Une **étape** est une phase de jeu : les positions de départ, les flèches à jouer et une **consigne** facultative.

- **Ajouter l'étape :** enregistre le terrain actuel (positions + flèches). Elle est **jouée une fois en animation**, puis les joueurs restent à leur point d'arrivée et les flèches sont vidées, prêts pour l'étape suivante. Message : « Étape 1 enregistrée. Les joueurs sont à l'arrivée : tracez la suite, puis ajoutez l'étape 2. »
- **Pastilles « Étape 1, Étape 2… »** dans une rangée qui défile horizontalement. Toucher une pastille **ouvre l'étape** : le terrain affiche ses positions et ses flèches.
- **Une étape ouverte enregistre automatiquement** toutes les modifications faites sur le terrain. Il n'y a pas de bouton « Mettre à jour ».
- **Supprimer :** une croix apparaît sur la pastille de l'étape ouverte. On peut annuler.
- **Consigne de l'étape :** un champ texte (160 caractères) apparaît quand une étape est ouverte, par exemple « Le tireur dépose le ballon au premier poteau ». Elle s'affiche à l'ouverture de l'étape, pendant la lecture et dans la vidéo.
- **Sans étape**, un texte d'aide explique : tracer des flèches puis Lire, et « Ajouter l'étape » pour enregistrer une phase.

---

## 7. Lecture (animation)

### Commandes
| Bouton | Comportement |
|---|---|
| **Tout lire** (ou « Lire » s'il n'y a pas d'étape) | Joue toute la séquence depuis l'étape 1, puis les flèches tracées non enregistrées. Pendant la lecture le bouton devient **Arrêter**. |
| **Lire l'étape N** | Joue seulement l'étape ouverte, puis **ouvre automatiquement l'étape suivante** : on avance pas à pas. Sur la dernière étape, il la rejoue. S'il n'y a pas d'étape ouverte mais des flèches tracées : « Lire la suite ». |
| **Vitesse** | ×0,5 / ×1 / ×2. |

### Règles de l'animation
- Les **courses** déplacent les joueurs le long de la flèche (droite ou courbe), à vitesse régulière, pendant toute l'étape.
- Les **passes** partent **l'une après l'autre** dans l'ordre de tracé. Le ballon part du porteur, là où il se trouve à ce moment.
- **Receveur automatique :** le joueur de notre équipe qui sera le plus proche de l'arrivée de la passe, une fois les courses faites, dans un rayon d'environ 90 unités. Une passe dans l'espace sur un appel arrive donc chez le joueur qui fait l'appel. Sans receveur, le ballon s'arrête au bout de la flèche.
- **Tir :** une passe qui finit dans le but n'a jamais de receveur.
- Le ballon tenu suit son porteur.
- Si deux étapes ne s'enchaînent pas (joueurs déplacés à la main entre les deux), les positions glissent de l'une à l'autre.
- Les flèches restent visibles en transparence et s'estompent à mesure qu'elles sont jouées.
- Pause courte entre deux étapes ; l'image finale reste affichée un instant.
- L'étape en cours est mise en évidence dans les pastilles, et sa consigne s'affiche.
- Pendant la lecture, on ne peut pas modifier le terrain.

---

## 8. Panneau latéral

### 8.1 Onglet Équipe

**Sur le terrain (composition)**
- Une ligne par poste, avec son rôle (Gardien, Défense, Milieu, Milieu défensif, Milieu offensif, Attaque) et une liste pour choisir le joueur ou « Personne ».
- Choisir un joueur déjà placé **échange les deux joueurs**.

**Rôles**
- Capitaine, Corners, Coups francs, Penaltys : une liste des joueurs de l'effectif pour chacun (« Non défini » possible ; les remplaçants sont marqués « banc »).
- Le capitaine porte le brassard. Les tireurs sont placés automatiquement dans les scénarios de coups de pied arrêtés.

**Effectif**
- Titre avec le nombre de joueurs, par exemple « Effectif (10) ».
- Pour chaque joueur : **numéro** (3 caractères), **nom** (24), **poste préféré** (40), bouton **retirer**. Mention « Banc » s'il n'est pas sur le terrain.
- **Ajouter un joueur** : crée « Nouveau joueur », le place sur un poste libre s'il y en a un, et sélectionne son nom pour le renommer.
- Modifier un nom ou un numéro met le terrain à jour en direct.

Effectif de départ : Toavina (1, gardien, défenseur central), Itokiana (2), Davida (4), Hery (3), Funaki (11), Tiavina (7), Nandrandraina (9), Goldman (10), Fiantso (5), Max (6).

### 8.2 Onglet Style

**Terrain** (en haut de l'onglet) : 7 types, chacun présenté par une vignette du terrain avec une course et une passe d'exemple.

| Terrain | Rendu | Lignes | Course / passe |
|---|---|---|---|
| Herbe naturelle | Vert, bandes de tonte | Blanches | Blanc / bleu glace |
| Synthétique | Vert vif, bandes, petits granulés | Blanches nettes | Blanc / bleu très clair |
| Stabilisé | Terre ocre, gravillons | Blanches | Blanc / bleu marine |
| Salle (parquet) | Lames de bois décalées | Blanc cassé | Blanc / bleu marine |
| Bitume (city stade) | Gris, grain d'asphalte | Blanches | Blanc / jaune |
| Tableau noir | Vert ardoise uni | Craie blanche | Blanc / jaune craie |
| Tableau blanc | Blanc, quadrillage léger | Gris bleu | Bleu marine / bleu |

Le terrain choisi s'applique partout : terrain, traces, vidéo et image exportées. Les lignes sont celles d'un terrain de foot à 11, sauf sur **Salle (parquet)**, qui a les lignes de futsal (surface en arc, points à 6 et 10 m, zones de remplacement). Le rectangle et les buts restent les mêmes partout.

**Maillot**

- **Aperçu** en grand du maillot et du short.
- **8 motifs** avec vignette : Montagne (facettes en dégradé), Uni, Rayures, Cerceaux, Moitiés, Écharpe, Dégradé, Damier. Plus « Image » si une image a été importée.
- **Couleurs :** Fond, Couleur 2, Couleur 3, Couleur 4 (grisées si le motif ne les utilise pas), Col et manches, Numéros, Short, Adversaires.
- **Maillot du gardien :** aperçu, 8 motifs (Montagne, Uni, Rayures, Cerceaux, Moitiés, Écharpe, Dégradé, Damier), couleurs Fond, Couleur 2 à 4 (grisées si inutiles), Col et manches, Numéro. Plus la couleur du **gardien adverse**. Appliqué sur le terrain, dans la vidéo et l'image.
- **Votre propre maillot :** importer une photo ou un dessin (réduit automatiquement à 320 px), qui remplit la forme du maillot ; bouton « Retirer l'image ». Message d'erreur clair si l'image est illisible.
- **Revenir au maillot de l'équipe :** remet les maillots par défaut (joueurs, gardien, adversaires).

### 8.3 Onglet Tactiques

**Scénarios prêts à l'emploi** (12), groupés par catégorie, chacun sur une carte avec un titre et une phrase :

| Catégorie | Scénario | Résumé |
|---|---|---|
| Coups de pied arrêtés | Corner à droite | Premier poteau, déviation, reprise au second poteau |
| | Corner à gauche | La même combinaison, côté gauche |
| | Coup franc direct | Feinte d'un premier tireur, frappe en lucarne, suivi des rebonds |
| | Coup franc excentré | Centre tendu au second poteau et frappe |
| | Penalty | Le tireur désigné, placement des autres pour le rebond |
| Attaque | Relance courte | Sortie de balle au sol depuis le gardien jusqu'à l'attaquant |
| | Débordement et centre | Recentrage de l'ailier, dédoublement, centre en retrait |
| | Une-deux dans l'axe | Combinaison rapide avec l'attaquant en appui |
| Défense | Défendre un corner | Marquage en zone, dégagement vers l'attaquant resté devant |
| | Repli en bloc | Toute l'équipe se replie, compacte, et récupère le ballon |
| | Pressing haut | On presse la relance adverse et on récupère haut |
| Transitions | Contre-attaque | Récupération basse, passe longue, finition à plusieurs |

- Chaque scénario a 1 à 3 étapes, **avec une consigne par étape**.
- Il **s'adapte au format** (5, 7, 9, 11) et aux joueurs : chaque place va au joueur de la bonne ligne le plus proche, et le **tireur désigné** prend le ballon.
- Les adversaires sont affichés quand c'est utile (mur, surface, pressing).
- Charger un scénario **remplace le terrain** (on peut annuler), ouvre l'étape 1, revient à l'écran Terrain sur téléphone et affiche la consigne.

**Enregistrer**
- Champ **Nom de la tactique** (50 caractères).
- **Enregistrer la tactique** : ajoute ou met à jour (même nom = mise à jour). Messages : « Tactique enregistrée », « Tactique mise à jour », ou mémoire pleine.
- **Nouvelle tactique** : terrain vide aux positions du système, sans flèches ni étapes.

**Mes tactiques**
- Liste des tactiques enregistrées : nom, format, système et nombre d'étapes (« 7 contre 7, 3-2-1, 3 étapes »). La tactique en cours est mise en évidence.
- Boutons **Ouvrir** et **Supprimer**.
- Sans tactique : un texte explique comment en enregistrer une.
- Note : les tactiques restent dans ce navigateur, sur cet appareil.

---

## 9. Partager avec l'équipe

Bouton **Partager** dans la barre de lecture, qui ouvre une fenêtre avec trois options.

### Vidéo de la séquence (MP4)
- Toute la séquence, comme « Tout lire », à la vitesse choisie.
- **Format vertical 1080 × 1920** pour téléphone et WhatsApp.
- Mise en page :
  - en haut : maillot, nom de l'équipe, nom de la tactique, format et système ;
  - au centre : le terrain animé ;
  - en bas : « Étape 2 / 3 », légende Course / Passe, consigne de l'étape sur deux lignes, barre de progression.
- Pause plus longue sur les étapes qui ont une consigne, le temps de la lire.
- Barre de progression pendant la création, bouton **Annuler**.
- Une fois prête : aperçu qui se lance tout seul, puis :
  - ordinateur : **Télécharger la vidéo**, et **Partager…** si l'appareil le permet ;
  - iPhone : **Enregistrer dans la galerie** (feuille de partage, choix « Enregistrer la vidéo », ou WhatsApp directement) et **Télécharger le fichier** (app Fichiers, dossier Téléchargements) ;
  - Android : **Télécharger la vidéo** (dossier Téléchargements, visible dans la Galerie) et **Partager (WhatsApp…)** ;
  - page ouverte dans le navigateur d'une application (WhatsApp, Facebook, Instagram…) : message qui conseille de l'ouvrir dans Chrome ou Safari, car le téléchargement y est souvent bloqué.
- Technique actuelle : encodage image par image en H.264 (WebCodecs) puis assemblage MP4, donc durée exacte et création plus rapide que le temps réel. Secours : enregistrement en temps réel (MediaRecorder, MP4 ou WebM) si WebCodecs n'existe pas.

### Image du terrain (PNG)
Même mise en page que la vidéo, avec les positions et flèches affichées et la consigne de l'étape ouverte.

### Fichier de tactique (.tactique.json)
- **Télécharger** : exporte la tactique complète (étapes, flèches, consignes, composition, joueurs concernés).
- **Importer un fichier** : ouvre la tactique d'un coéquipier ; ajoute à l'effectif les joueurs qui manquent ; refuse proprement un fichier qui ne vient pas de l'application.

---

## 10. Améliorations de design et d'ergonomie à intégrer

0. ✅ *Fait pour le terrain Salle.* **Lignes de futsal** : surface en arc (quarts de cercle de 6 m reliés par 3,16 m), points de penalty à 6 et 10 m, repères à 5 m du second point, rond central de 3 m, zones de remplacement. Échelle 25 × 40 m dans le même rectangle, mêmes buts. Reste à faire : proportions vraiment plus courtes.

1. ✅ *Fait.* **Onglet Tactiques : mes tactiques en premier.** Aujourd'hui les tactiques enregistrées sont tout en bas, sous les 12 scénarios, et il faut beaucoup défiler pour les retrouver. Ordre proposé :
   - **Mes tactiques** en haut, avec le champ de nom et les boutons Enregistrer / Nouvelle ;
   - **Scénarios** en dessous, repliables par catégorie ou présentés dans des sous-onglets (« Mes tactiques » / « Scénarios »).
2. ✅ *Fait.* **Recherche ou filtre** dans les scénarios et les tactiques quand la liste grandit.
3. ✅ *Fait.* **Aperçu miniature** du terrain sur chaque carte de tactique et de scénario (positions de départ et flèches de l'étape 1, adaptées au format et aux joueurs).
4. **Confirmation douce** avant de remplacer le terrain par un scénario ou une tactique quand le terrain actuel n'est pas enregistré, par exemple un message « Terrain remplacé — Annuler » plutôt qu'une fenêtre système.
5. **Consigne d'étape plus visible** sur le terrain pendant la lecture (bandeau en bas du terrain plutôt que la ligne d'aide).
6. **Glisser pour réordonner les étapes**, et dupliquer une étape.
7. ✅ *Fait.* **Thème clair / sombre** au choix : Style → Affichage (clair par défaut, sombre, ou comme l'appareil).
8. **États vides soignés** (pas d'étape, pas de tactique) avec une illustration ou une icône et une action claire.
9. **Retour tactile léger** (vibration courte) quand on ajoute une étape ou qu'une passe arrive, sur téléphone.
10. **Cohérence des icônes** (même trait, même taille) et hiérarchie claire : une seule action principale par zone (Lire, Enregistrer, Créer la vidéo).

---

## 11. Données

```text
État courant
  équipe, nom de la tactique
  effectif : [{id, nom, numéro, poste préféré}]
  format (5/7/9/11), système (ex. « 3-2-1 »)
  composition : un id de joueur par poste (0 = gardien), ou vide
  positions de notre équipe et des adversaires (même ordre que la composition)
  adversaires affichés : oui/non
  ballon : {x, y, porteur ou aucun}
  flèches : [{type course|passe, départ, arrivée, point de courbe facultatif, joueur d'origine}]
  étapes : [{positions, ballon, flèches, consigne}]
  maillot : {motif, 4 couleurs, col et manches, short, numéros, image}
  maillot du gardien : {motif, 4 couleurs, col et manches, numéro}
  couleur du gardien adverse
  type de terrain (herbe, synthétique, stabilisé, salle, bitume, tableau noir, tableau blanc)
  couleur des adversaires
  rôles : {capitaine, corners, coups francs, penaltys}

Bibliothèque : [{nom, données de la tactique, date}]
```

- Repère du terrain : 680 × 1050 unités (marges comprises : 720 × 1090). Notre but en bas (y ≈ 1020), but adverse en haut (y ≈ 30).
- Sauvegarde automatique de l'état à chaque modification. La bibliothèque et le dernier onglet ouvert sont aussi gardés.
- Les anciennes sauvegardes doivent rester lisibles (étapes sans flèches ni consigne, flèches sans joueur d'origine).

---

## 12. Contraintes techniques à respecter dans l'artefact

- **Pas de `alert`, `confirm`, `prompt`** : bloqués dans un artefact.
- **Stockage :** utiliser le stockage disponible dans l'artefact. Si `localStorage` n'y est pas disponible, prévoir un équivalent, sinon les tactiques sont perdues à la fermeture.
- **Téléchargements et partage :** vérifier que le téléchargement de fichiers (MP4, PNG, JSON) et `navigator.share` fonctionnent dans le cadre de l'artefact ; sinon proposer une alternative (ouvrir la vidéo dans un nouvel onglet, copier le JSON).
- **Encodage vidéo :** WebCodecs peut être indisponible dans un cadre isolé ; garder le secours MediaRecorder.
- **Polices :** Barlow et Barlow Condensed, avec une police système de secours.
- **Performance :** animation fluide à 60 images/s sur un téléphone moyen.

---

## 13. Liste de vérification finale

- [ ] Sur un téléphone de 360 × 640, l'écran Terrain tient sans défiler et tout est utilisable au doigt.
- [ ] Glisser un joueur, tracer une course courbe, une passe, gommer : tout marche à la souris et au doigt.
- [ ] Ajouter 3 étapes, puis « Tout lire » et « Lire l'étape » pas à pas.
- [ ] Le ballon arrive chez le bon receveur ; un tir finit dans le but.
- [ ] Chaque scénario se charge et se joue en 5, 7, 9 et 11.
- [ ] Le tireur désigné est bien au ballon ; le capitaine a son brassard.
- [ ] Mes tactiques : enregistrer, rouvrir, supprimer ; elles sont visibles **sans défiler**.
- [ ] Vidéo MP4 complète (pas coupée), lisible sur WhatsApp, avec les consignes.
- [ ] Export puis import d'un fichier de tactique sur un autre appareil.
- [ ] Annuler / rétablir fonctionne après chaque action.
- [ ] Chaque type de terrain reste lisible (lignes, flèches, noms), à l'écran et dans la vidéo.
