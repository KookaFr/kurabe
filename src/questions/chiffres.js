/* ======================================================================
   けたくらべ : comparer deux nombres qui ont autant de chiffres, en commençant par la gauche.
   C'est la 1re aide (après une erreur ou わからない) de « cm で くらべる », « g で くらべる »,
   « mL で くらべる » et « どっちが 大きい？ » (かず), quand les deux nombres ont la même taille :
   - les deux nombres l'un sous l'autre, chiffre sous chiffre (couleurs des rangs : 100, 10, ばら) ;
   - les chiffres égaux à gauche sont marqués ＝ (« ここまでは 同じ ») ;
   - la 1re colonne différente est éclairée : « 3と 7、 どっちが 大きい？ », on touche un chiffre ;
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
  q.chiffres = { a: sa, b: sb, petit, col, choix: null, juste: null, montre: false };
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

export function messageChiffres(q) {
  const c = q.chiffres;
  const [x, y] = chiffresDe(c);
  return [
    ...tp('keta.debut'),
    ...(c.col > 0 ? tp('keta.onaji') : []),
    ...tp('keta.question', { あ: x, い: y, 大小: mot(c.petit) }),
  ];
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
  const g = choisi ? rangGagnant(c) : -1;
  const ligne = choisi && !c.juste;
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
  const cellule = (classe, texte = '') => {
    const s = document.createElement('span');
    s.className = classe;
    s.textContent = texte;
    grille.append(s);
    return s;
  };
  const finRangee = (classe, texte = '') => { if (unite) cellule(classe, texte); };

  // La flèche au-dessus de la colonne à regarder.
  for (let k = 0; k < n; k++) cellule(`keta-fleche${k === c.col ? ' ici' : ''}`, k === c.col ? '▼' : '');
  finRangee('keta-vide');

  const rangee = (r) => {
    const nombre = r === 0 ? c.a : c.b;
    for (let k = 0; k < n; k++) {
      const place = `place-${PLACES[n - 1 - k] || 'm'}`;
      const etat = k < c.col ? 'egal' : k > c.col ? 'pale' : 'colonne';
      const classes = ['keta-chiffre', place, etat, `rang-${r}`];
      if (r === g) classes.push('gagne');
      if (k === c.col && !choisi) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = [...classes, 'actif'].join(' ');
        b.textContent = nombre[k];
        b.setAttribute('aria-label', `${nombre[k]}`);
        activable(b, () => surChoix(r));
        grille.append(b);
      } else {
        const s = cellule(classes.join(' '), nombre[k]);
        if (k === c.col && r === c.choix && !c.montre) s.classList.add(c.juste ? 'bien' : 'rate');
      }
    }
    finRangee(`keta-unite rang-${r}${r === g ? ' gagne' : ''}`, unite);
  };

  rangee(0);
  // Entre les deux nombres : ＝ sous les chiffres égaux, rien ailleurs.
  for (let k = 0; k < n; k++) cellule(`keta-milieu${k === c.col ? ' colonne' : ''}`, k < c.col ? '＝' : '');
  finRangee('keta-vide');
  rangee(1);
  // Le chiffre est choisi : chaque nombre devient un grand bouton (toute sa rangée), pour répondre
  // « どっちが みじかい？ » ici même, sans chercher les nombres plus haut.
  if (choisi) {
    // Toutes les cases à une place fixe : les boutons peuvent alors se poser par-dessus (sinon la grille les évite).
    const colonnes = n + (unite ? 1 : 0);
    [...grille.children].forEach((x, i) => {
      x.style.gridRow = String(Math.floor(i / colonnes) + 1);
      x.style.gridColumn = String((i % colonnes) + 1);
    });
    [0, 1].forEach((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `keta-rangee rang-${r}`;
      b.style.gridRow = String(r === 0 ? 2 : 4);
      b.setAttribute('aria-label', `${r === 0 ? c.a : c.b}${unite}`);
      activable(b, () => surReponse(r));
      grille.append(b);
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
