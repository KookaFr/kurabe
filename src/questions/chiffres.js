/* ======================================================================
   けたくらべ : comparer deux nombres qui ont autant de chiffres, en commençant par la gauche.
   C'est la 1re aide (après une erreur ou わからない) de « cm で くらべる », « g で くらべる »,
   « mL で くらべる » et « どっちが 大きい？ » (かず), quand les deux nombres ont la même taille :
   - les deux nombres l'un sous l'autre, chiffre sous chiffre (couleurs des rangs : 100, 10, ばら) ;
   - on part toujours de la gauche, et la voix est collée à l'image (voir etapesChiffres) : flèche et bande
     sur le 1er chiffre, « 4と 4。 » (les chiffres battent), « 同じ だね。 » (＝ apparaît), « つぎの 数字を
     くらべよう。 » (flèche et bande glissent pendant la phrase) — une colonne à la fois ;
   - au 1er chiffre différent : « 5と 8。 どっちが 大きい？ » ; les chiffres se touchent alors ;
   - ensuite : « 7の ほうが 大きい。 だから 73の ほうが 大きい かず。 », et la question revient ;
   - si l'on se trompe (ou わからない) : une ligne 0 → 9 montre que 7 vient après 3.
   Les chiffres à droite de la colonne qui décide restent pâles : ils ne comptent plus.
   ====================================================================== */

import { activable } from '../tactile.js';
import { tp } from '../textes-perso.js';
import { CHIISA, htmlMots, OOKI } from '../texte.js';

const PLACES = ['u', 'd', 'c', 'm'];

// Le choix d'un chiffre est traité par la série de questions (session.js), qui se branche ici.
let surChoix = () => {};
export const brancherChoixChiffre = (fn) => { surChoix = fn; };
// Après le choix du chiffre, chaque nombre du tableau se touche pour répondre à la question elle-même.
let surReponse = () => {};
export const brancherReponseChiffres = (fn) => { surReponse = fn; };

// Deux entiers d'au moins 10, différents, avec autant de chiffres : l'aide s'ajoute en premier.
// petit : la question demande le plus petit (みじかい, かるい, すくない, 小さい).
export function preparerChiffres(q, a, b, petit) {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a === b || a < 10 || b < 10) return;
  const sa = String(a);
  const sb = String(b);
  if (sa.length !== sb.length) return;
  let col = 0;
  while (sa[col] === sb[col]) col += 1;
  // vue : la colonne montrée (on part de 0 et on avance jusqu'à col, la 1re colonne différente).
  // pret : les chiffres se touchent (après « どっちが 大きい？ ») ; egalVu : la colonne dont le ＝ est apparu.
  q.chiffres = { a: sa, b: sb, petit, col, vue: 0, choix: null, juste: null, montre: false, glisse: false, pret: false, egalVu: -1 };
  q.aideMax += 1;
}

// L'aide chiffre par chiffre est toujours la 1re : elle est à l'écran quand q.aide vaut 1.
export const etapeChiffres = (q) => Boolean(q.chiffres) && !q.preuve && !q.resolu && q.aide === 1;

const mot = (petit) => (petit ? [CHIISA, 'さい'] : [OOKI, 'きい']);
const chiffresDe = (c) => [Number(c.a[c.col]), Number(c.b[c.col])];

// Le nombre (0 ou 1) dont le chiffre décide, dans le sens demandé.
export function rangGagnant(c) {
  const [x, y] = chiffresDe(c);
  return c.petit ? (x < y ? 0 : 1) : (x > y ? 0 : 1);
}

// La colonne montrée ; une fois le chiffre choisi, c'est celle qui décide.
const vueDe = (c) => (c.choix !== null ? c.col : Math.min(c.vue ?? c.col, c.col));
const paire = (c, k) => tp('keta.paire', { あ: Number(c.a[k]), い: Number(c.b[k]) });

// La question sur les deux chiffres qui décident : « 2と 7。 どっちが 大きい？ » (aussi pour la relance).
export const questionChiffres = (q) => [...paire(q.chiffres, q.chiffres.col), ...tp('keta.question', { 大小: mot(q.chiffres.petit) })];

/* La voix collée à l'image : chaque morceau de phrase a son geste, fait au moment où il commence.
   « 左の 数字から くらべよう。 »        la flèche et la bande sont sur le 1er chiffre
   « 4と 4。 »                           les deux chiffres battent, l'un après l'autre
   « 同じ だね。 »                       le ＝ apparaît
   « 同じ だから、 つぎの 数字を くらべよう。 »  flèche et bande glissent vers la droite pendant la phrase
   … jusqu'au chiffre qui décide :
   « 2と 7。 »                           les deux chiffres battent
   « どっちが 大きい？ »                 les deux chiffres deviennent des boutons
   nouveau : le texte affiché repart à zéro (une colonne à la fois à l'écran). */
export function etapesChiffres(q) {
  const c = q.chiffres;
  const etapes = [{ dire: tp('keta.debut'), faire: null, nouveau: true }];
  for (let k = 0; k < c.col; k++) {
    etapes.push({ dire: paire(c, k), faire: 'battre', vue: k });
    etapes.push({ dire: tp('keta.egal'), faire: 'egal', vue: k });
    etapes.push({ dire: tp('keta.suivant'), faire: 'glisser', vue: k + 1, nouveau: true });
  }
  etapes.push({ dire: paire(c, c.col), faire: 'battre', vue: c.col });
  etapes.push({ dire: tp('keta.question', { 大小: mot(c.petit) }), faire: 'pret', vue: c.col });
  return etapes;
}

// Faire le geste d'une étape. Renvoie true s'il faut redessiner le tableau (glisser, chiffres touchables).
export function faireEtape(q, e) {
  const c = q.chiffres;
  if (e.faire === 'glisser') {
    c.vue = e.vue;
    c.glisse = true;
    return true;
  }
  if (e.faire === 'pret') {
    c.pret = true;
    return true;
  }
  if (e.faire === 'egal') {
    c.egalVu = e.vue;
    const cel = document.querySelector(`.keta-milieu[data-colonne="${e.vue}"]`);
    if (cel) cel.classList.add('apparait');
  }
  if (e.faire === 'battre') {
    document.querySelectorAll(`.keta-chiffre[data-colonne="${e.vue}"]`).forEach((x) => {
      x.classList.remove('bat');
      void x.offsetWidth;
      x.classList.add('bat');
    });
  }
  return false;
}

export function messageChoixChiffre(q) {
  const c = q.chiffres;
  const g = rangGagnant(c);
  const nombre = [c.a, c.b][g];
  const donc = tp('keta.donc', { 数: nombre[c.col], 大小: mot(c.petit), かず: nombre });
  if (c.juste) return [...tp('keta.juste'), ...donc];
  const [x, y] = chiffresDe(c);
  return [...tp('keta.ordre', { 小: Math.min(x, y), 大: Math.max(x, y) }), ...donc];
}

// Le tableau : flèche, nombre du haut, rangée des ＝, nombre du bas (et l'unité à droite).
// W, H : la place disponible ; la taille des chiffres s'y adapte.
// etroit : à droite des nombres (petit téléphone) : la ligne 0 → 9 sur deux rangées (0–4, 5–9).
export function elementChiffres(q, { unite = '', W = 320, H = 260, etroit = false } = {}) {
  const c = q.chiffres;
  const n = c.a.length;
  const choisi = c.choix !== null;
  const vue = vueDe(c);
  const g = choisi ? rangGagnant(c) : -1;
  const ligne = choisi && !c.juste;
  // La flèche et la bande arrivent en glissant depuis la colonne de gauche (une seule fois par étape).
  const glisse = c.glisse && vue > 0;
  c.glisse = false;
  const t = Math.round(Math.max(32, Math.min(96, (W - (unite ? 48 : 28)) / (n + 0.4), (H - (ligne ? (etroit ? 100 : 84) : 28)) / 3.1)));
  // La ligne 0 → 9 : dix cases et « → 大きい » sur une ligne, à la taille des chiffres.
  const l = Math.round(Math.max(16, Math.min(40, t * 0.55, etroit ? (W - 40) / 5.6 : (W - 110) / 10.6)));
  const el = document.createElement('div');
  el.className = `keta${etroit ? ' a-droite' : ''}`;
  el.style.setProperty('--n', String(n));
  el.style.setProperty('--t', `${t}px`);
  el.style.setProperty('--l', `${l}px`);

  const grille = document.createElement('div');
  grille.className = `keta-grille${unite ? ' avec-unite' : ''}`;
  // Chaque case à une place fixe (rangée, colonne) : la bande et les boutons se posent par-dessus.
  // Rangées : 1 la flèche, 2 le nombre du haut, 3 les ＝, 4 le nombre du bas.
  const poser = (x, rangee, colonne) => {
    x.style.gridRow = String(rangee);
    x.style.gridColumn = String(colonne);
    grille.append(x);
    return x;
  };
  const cellule = (classe, texte, rangee, colonne) => {
    const s = document.createElement('span');
    s.className = classe;
    s.textContent = texte;
    return poser(s, rangee, colonne);
  };

  // La bande jaune derrière la colonne regardée (du nombre du haut au nombre du bas).
  const bande = document.createElement('span');
  bande.className = `keta-bande${glisse ? ' glisse' : ''}`;
  poser(bande, '2 / 5', vue + 1);
  // La flèche au-dessus.
  cellule(`keta-fleche${glisse ? ' glisse' : ''}`, '▼', 1, vue + 1);

  [0, 1].forEach((r) => {
    const nombre = r === 0 ? c.a : c.b;
    const rangee = r === 0 ? 2 : 4;
    for (let k = 0; k < n; k++) {
      const place = `place-${PLACES[n - 1 - k] || 'm'}`;
      // egal : déjà comparé, pareil ; colonne : regardé maintenant ; attente : pas encore regardé ;
      // pale : à droite de la colonne qui décide, ne compte plus.
      const etat = k < vue ? 'egal' : k === vue ? 'colonne' : vue < c.col ? 'attente' : 'pale';
      const classes = ['keta-chiffre', place, etat, `rang-${r}`];
      if (r === g && k === c.col) classes.push('gagne');
      if (k === c.col && vue === c.col && c.pret && !choisi) {
        const bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = [...classes, 'actif'].join(' ');
        bouton.textContent = nombre[k];
        bouton.setAttribute('aria-label', `${nombre[k]}`);
        activable(bouton, () => surChoix(r));
        bouton.dataset.colonne = String(k);
        poser(bouton, rangee, k + 1);
      } else {
        const s = cellule(classes.join(' '), nombre[k], rangee, k + 1);
        s.dataset.colonne = String(k);
        if (k === c.col && r === c.choix && !c.montre) s.classList.add(c.juste ? 'bien' : 'rate');
      }
    }
    if (unite) cellule(`keta-unite rang-${r}${r === g ? ' gagne' : ''}`, unite, rangee, n + 1);
  });

  // Entre les deux nombres : ＝ sous les chiffres égaux déjà comparés ; il apparaît quand la voix le dit.
  for (let k = 0; k < n; k++) {
    if (k > vue || (k === vue && vue === c.col)) continue;
    // La colonne regardée : le ＝ attend que la voix dise « 同じ », puis il apparaît (faireEtape).
    const attend = k === vue && c.egalVu !== vue;
    const cel = cellule(`keta-milieu${attend ? ' cache' : ''}`, '＝', 3, k + 1);
    cel.dataset.colonne = String(k);
  }

  // Le chiffre est choisi : chaque nombre devient un grand bouton (toute sa rangée), pour répondre
  // « どっちが みじかい？ » ici même, sans chercher les nombres plus haut.
  if (choisi) {
    [0, 1].forEach((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `keta-rangee rang-${r}`;
      b.setAttribute('aria-label', `${r === 0 ? c.a : c.b}${unite}`);
      activable(b, () => surReponse(r));
      poser(b, r === 0 ? 2 : 4, '1 / -1');
    });
  }
  el.append(grille);

  // Après une erreur : la suite des nombres, le plus grand vient après.
  if (ligne) {
    const [x, y] = chiffresDe(c);
    const suite = document.createElement('div');
    suite.className = 'keta-ligne';
    let h = '';
    for (let v = 0; v <= 9; v++) {
      const marque = v === x || v === y;
      const garde = marque && v === (c.petit ? Math.min(x, y) : Math.max(x, y));
      h += `<span class="${marque ? 'marque' : ''}${garde ? ' gagne' : ''}">${v}</span>`;
    }
    h += `<b class="keta-sens"><i>→</i>${htmlMots([OOKI, 'きい'])}</b>`;
    suite.innerHTML = h;
    el.append(suite);
  }
  return el;
}

// Dans une scène (g, mL, かず) : sous les réponses. Peu de hauteur : les cartes かず se font plus petites.
export function tableauChiffres(q, scene, rangee, W, H, unite = '') {
  scene.classList.add('avec-keta');
  if (q.theme === 'kazu' && rangee.getBoundingClientRect().height > H - (3.1 * 48 + 16)) rangee.classList.add('compacte');
  return elementChiffres(q, { unite, W: W - 8, H: H - rangee.getBoundingClientRect().height - 16 });
}
