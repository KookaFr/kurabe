/* ======================================================================
   ならべよう : ranger 3 ou 4 choses dans l'ordre (activités 51 ながさ, 52 かず, 53 おかね).
   On sait déjà trouver « le plus long parmi trois » ; ranger, c'est recommencer avec ce qui reste :
   « いちばん みじかいのは どれ？ », puis « のこりで いちばん みじかいのは どれ？ »… Chaque chose touchée
   dans l'ordre glisse dans la rangée numérotée (1, 2, 3, 4) ; la dernière s'y range toute seule.
   Une erreur (ou わからない), longueurs : 1re aide, les objets s'alignent à gauche et leurs bouts sont marqués ;
   2e aide, la bonne chose s'allume. Nombres et prix : aucune aide ne donne la réponse avant la dernière.
   1re aide, l'outil : des tours sur toutes les cartes (pièces de 10円, ou blocs de 10 et de 1 ; plus c'est
   grand, plus la tour est haute), et pourquoi la carte touchée n'est pas la bonne, en la comparant à une
   autre qui la bat sans être la réponse (« 290と 150… だから アイスは いちばん やすく ない ») ; 2e aide,
   « ２つずつ くらべよう » : l'enfant compare lui-même, deux par deux (jamais d'abord la touchée contre la
   bonne) ; 3e aide, la bonne chose s'allume. Après chaque chose rangée, on repart de la 1re aide (les tours
   restent). À la fin : l'escalier des longueurs avec les cm, ou celui des tours, et 5 ＜ 8 ＜ 12.
   ====================================================================== */

import { couleurs, objetDessine, SORTES } from '../dessins.js';
import { dessinObjet } from '../objets.js';
import { animationsReduites } from '../ecrans.js';
import { $, aleatoire, choisir, entier, melanger } from '../outils.js';
import { reglages } from '../reglages.js';
import { activable } from '../tactile.js';
import { tp } from '../textes-perso.js';
import {
  CHIISA, html, MIJIKA, NAGA, nombreUnite, nombreYomi, OOKI, segCm, segPrix, segU, uniteHtml,
} from '../texte.js';
import { elementChiffres, etapeChiffres } from './chiffres.js';
import { cible } from './mv.js';
import { articlePour, svgPiece } from './okane.js';

/* ----- Les questions ----- */

let ids = 0;
const item = (v, extra = {}) => ({ id: `o${++ids}`, v, ...extra });

// n valeurs entières distinctes, chacune au moins r fois la précédente (r tiré entre rmin et rmax).
function suite(n, depart, rmin, rmax, max) {
  for (let essai = 0; essai < 40; essai++) {
    const t = [depart()];
    while (t.length < n) {
      const p = t[t.length - 1];
      t.push(Math.max(p + 1, Math.round(p * aleatoire(rmin, rmax))));
    }
    if (t[n - 1] <= max) return t;
  }
  return Array.from({ length: n }, (_, k) => k + 2);
}

export function genererOrdre(niveau, derniere, i, n) {
  const theme = niveau === 51 ? 'nagasa' : niveau === 52 ? 'kazu' : 'okane';
  const etage = derniere ? 0 : i < Math.ceil(n / 3) ? 0 : i < Math.ceil((2 * n) / 3) ? 1 : 2;
  const nb = etage === 0 ? 3 : etage === 1 ? choisir([3, 4]) : 4;
  const sens = reglages.court && !derniere && i > 0 && Math.random() < 0.35 ? 'moins' : 'plus';
  const base = {
    niveau, essais: new Set(), resolu: false, indices: false, type: 'ordre', sens, ordre: [], aide: 0, aideMax: theme === 'nagasa' ? 2 : 3, bonne: null,
    ...(theme === 'nagasa' ? {} : { theme }),
  };
  let items;
  if (theme === 'nagasa') {
    const [rmin, rmax] = etage === 0 ? [1.4, 1.8] : etage === 1 ? [1.2, 1.45] : [1.12, 1.3];
    const v = suite(nb, () => entier(4, 8), rmin, rmax, 30);
    const sorte = choisir(Object.keys(SORTES));
    const cs = couleurs(nb);
    const max = v[nb - 1];
    // Plus tard, les objets ne partent plus du même bord (il faut regarder les deux bouts).
    const decale = etage === 2;
    items = v.map((x, k) => item(x, { objet: objetDessine(sorte, x, cs[k]), depart: decale ? aleatoire(0, max * 0.35) : 0 }));
  } else if (theme === 'kazu') {
    let v;
    if (etage === 0) v = suite(nb, () => entier(1, 5), 1.5, 2.6, 20);
    else if (etage === 1) v = suite(nb, () => entier(10, 25), 1.2, 1.6, 99);
    else {
      // Pièges : chiffres inversés (34 / 43), 1 chiffre contre 2 (9 / 12), même dizaine (52 / 57).
      const d = entier(2, 4);
      const u = entier(d + 2, 9);
      v = melanger([d * 10 + u, u * 10 + d, u, d * 10 + entier(0, u - 1)]).filter((x, k, t) => x > 0 && t.indexOf(x) === k).slice(0, nb);
      while (v.length < nb) { const x = entier(10, 99); if (!v.includes(x)) v.push(x); }
    }
    items = v.map((x) => item(x));
  } else {
    let v;
    const dix = (x) => Math.round(x / 10) * 10;
    if (etage === 0) v = suite(nb, () => dix(entier(20, 80)), 1.6, 2.4, 900).map(dix);
    else if (etage === 1) v = suite(nb, () => dix(entier(60, 200)), 1.15, 1.5, 990).map(dix);
    else v = melanger([entier(85, 98), entier(100, 109), dix(entier(120, 190)), dix(entier(210, 400))]).slice(0, nb);
    v = [...new Set(v)];
    while (v.length < nb) { const x = dix(entier(30, 900)); if (!v.includes(x)) v.push(x); }
    const pris = [];
    items = v.map((x) => {
      const a = articlePour(x, pris);
      pris.push(a.nom);
      return item(x, { article: a });
    });
  }
  return { ...base, items: melanger(items), n: nb };
}

/* ----- L'ordre ----- */

const tries = (q) => [...q.items].sort((a, b) => (q.sens === 'plus' ? a.v - b.v : b.v - a.v));
const restants = (q) => tries(q).filter((x) => !q.ordre.includes(x.id));
export const prochainOrdre = (q) => restants(q)[0]?.id;
// « おしい » : la 2e plus petite de ce qui reste.
export const presqueOrdre = (q, id) => restants(q)[1]?.id === id;

// Une chose rangée (la dernière se range toute seule) ; on retient où étaient les choses (elles glissent).
export function placerOrdre(q, id) {
  q.flip = new Map([...document.querySelectorAll('.ordre [data-id]')].map((el) => [el.dataset.id, el.getBoundingClientRect()]));
  q.ordre.push(id);
  if (restants(q).length === 1) q.ordre.push(restants(q)[0].id);
  // L'aide qui montre la bonne chose ne passe pas à la suivante (l'alignement et les tours, eux, restent).
  // Nombres et prix : on repart de la 1re aide (pourquoi celle-là n'est pas la bonne), sans la refaire pousser.
  q.aide = Math.min(q.aide, q.theme ? 0 : 1);
  q.duel = null;
  q.battues = null;
  q.comparees = null;
  delete q.chiffres;
  if (q.tours) q.tours = 'fini';
}
// Réponse montrée : tout ce qui reste se range dans l'ordre.
export function completerOrdre(q) {
  restants(q).forEach((x) => q.ordre.push(x.id));
}
export const avancerAideOrdre = (q) => { q.aide = Math.min(q.aideMax, q.aide + 1); };
// Nombres et prix (les cartes) : les duels et les tours. Longueurs : l'alignement.
export const cartesOrdre = (q) => Boolean(q.theme);

/* ----- ２つずつ くらべよう : l'état des duels -----
   q.duel : a et b (les deux cartes du duel, a à gauche), file (celles qui attendent), battues (celles qui ont
   perdu), gagnes ([gagnante, perdante] de chaque duel), champion, etape ('duel' | 'suite' | 'fin'),
   premier (le 1er duel : ensuite on demande si l'on continue), faute (dans ce duel), tours (l'aide du duel). */
const parId = (q, id) => q.items.find((x) => x.id === id);
export const valeurOrdre = (q, id) => parId(q, id).v;
export const nomOrdre = (q, id) => (q.theme === 'okane' ? [parId(q, id).article.nom] : [String(parId(q, id).v)]);
// Gagne la plus grande (on range du plus grand) ou la plus petite.
const gagnante = (q, a, b) => ((parId(q, a).v > parId(q, b).v) === (q.sens === 'moins') ? a : b);

// Le 1er duel ne donne pas la réponse : la carte touchée contre une autre qui n'est pas la bonne ; la bonne
// n'arrive que s'il ne reste qu'elle. C'est l'enfant qui compare.
export function commencerDuel(q, touchee) {
  const reste = q.items.filter((x) => !q.ordre.includes(x.id)).map((x) => x.id);
  const bonne = prochainOrdre(q);
  // Celles qui sont pâles (on a déjà expliqué que ce n'étaient pas elles) ne reviennent pas.
  const libres = reste.filter((id) => id !== bonne && !(q.battues && q.battues.has(id)));
  const a = libres.includes(touchee) ? touchee : libres[0] || reste.find((id) => id !== bonne);
  const b = libres.find((id) => id !== a) || bonne;
  q.duel = {
    a, b, file: reste.filter((id) => id !== a && id !== b), battues: [], gagnes: [], champion: null,
    etape: 'duel', premier: true, faute: 0, tours: false,
  };
  q.comparees = null;
  delete q.chiffres;
}
export const gagnanteDuel = (q) => gagnante(q, q.duel.a, q.duel.b);
// La réponse : 0 (à gauche) ou 1 (à droite).
export const idDuel = (q, r) => (r === 0 ? q.duel.a : r === 1 ? q.duel.b : r);
// Le duel est gagné (ou montré) : la perdante sort ; ensuite on demande (1er duel), on continue, ou c'est fini.
export function gagnerDuel(q) {
  const d = q.duel;
  const w = gagnanteDuel(q);
  const l = w === d.a ? d.b : d.a;
  d.gagnes.push([w, l]);
  d.battues.push(l);
  d.champion = w;
  d.faute = 0;
  d.tours = false;
  delete q.chiffres;
  if (!d.file.length) d.etape = 'fin';
  else if (d.premier) d.etape = 'suite';
  else continuerDuel(q);
  d.premier = false;
}
export function continuerDuel(q) {
  const d = q.duel;
  d.a = d.champion;
  d.b = d.file.shift();
  d.etape = 'duel';
}
// « もう いい » : retour à la question ; celles qui ont perdu restent pâles jusqu'à la prochaine rangée.
export function arreterDuel(q) {
  q.battues = new Set([...(q.battues || []), ...q.duel.battues]);
  q.duel = null;
  delete q.chiffres;
}
export const phraseDuel = (q, cle, id) => tp(cle, { あ: nomOrdre(q, id), 形: mot(q) });
// La gagnante du duel, avec sa raison : « 70と 150、 すうじが 小さいのは 70。 だから ふうせんの ほうが やすい。 »
// (les nombres, eux, se disent tout seuls : « 19の ほうが 小さい。 »). montre : la réponse est donnée.
export function phraseGagne(q, montre) {
  const d = q.duel;
  const w = gagnanteDuel(q);
  if (q.theme !== 'okane') return phraseDuel(q, montre ? 'ordre.duelMontre' : 'ordre.duelGagne', w);
  return tp(montre ? 'ordre.duelMontrePrix' : 'ordre.duelGagnePrix', {
    一: String(valeurOrdre(q, d.a)), 二: String(valeurOrdre(q, d.b)), 勝: String(valeurOrdre(q, w)),
    大小: q.sens === 'plus' ? [CHIISA, 'さい'] : [OOKI, 'きい'], あ: nomOrdre(q, w), 形: mot(q),
  });
}

/* ----- Les tours (1re aide) : la voix et le geste ensemble -----
   La pièce de 10円 de face puis couchée (une fois par séance), les tours qui poussent sur toutes les cartes,
   puis pourquoi la carte touchée (q.fauteOrdre) n'est pas la bonne, et la question. Quand les tours sont déjà
   là (après une chose rangée), seulement le pourquoi et la question. */
let pieceVue = false;
// La carte touchée, et une qui la bat sans être la bonne (la plus proche) ; null si elle était la bonne.
function pourquoiPas(q) {
  const r = restants(q);
  const k = r.findIndex((x) => x.id === q.fauteOrdre);
  if (k < 1) return null;
  return { t: r[k], autre: k >= 2 ? r[k - 1] : null };
}
export function etapesTours(q) {
  const plus = q.sens === 'plus';
  const okane = q.theme === 'okane';
  const vars = { 形: mot(q), 高低: [plus ? 'ひくい' : 'たかい'] };
  const etapes = [];
  if (!toursVisibles(q)) {
    if (okane && !pieceVue) {
      pieceVue = true;
      etapes.push(
        { dire: tp('ordre.piece'), faire: 'piece', nouveau: true },
        { dire: tp('ordre.tourner'), faire: 'tourner', duree: 1500 },
      );
    }
    etapes.push({ dire: tp(okane ? 'ordre.toursOkane' : 'ordre.toursKazu', vars), faire: 'pile', duree: 1700, nouveau: true });
  }
  const p = pourquoiPas(q);
  if (p) {
    const pas = { 形く: okane ? [plus ? 'やすく' : 'たかく'] : plus ? [CHIISA, 'さく'] : [OOKI, 'きく'] };
    const nom = (x) => (okane ? [x.article.nom] : [String(x.v)]);
    const dire = !p.autre ? tp('ordre.pourquoiPlus', { あ: nom(p.t), ...vars, ...pas })
      : tp(okane ? 'ordre.pourquoiPrix' : 'ordre.pourquoiKazu', {
        あ: nom(p.t), い: nom(p.autre), 一: [segU(p.t.v, 'yen')], 二: [segU(p.autre.v, 'yen')], 数: String(p.autre.v),
        大小: plus ? [CHIISA, 'さい'] : [OOKI, 'きい'], ...vars, ...pas,
      });
    etapes.push({ dire, faire: 'comparer', comparees: p.autre ? [p.t.id, p.autre.id] : [p.t.id], nouveau: true });
  }
  etapes.push({ dire: tp('ordre.toursQuestion', vars), faire: 'fini', question: true, nouveau: !p });
  return etapes;
}
// Le geste ; true s'il faut redessiner. À la fin, la carte expliquée pâlit (ce n'est pas elle).
export function faireTours(q, e) {
  if (e.faire === 'comparer') {
    q.tours = 'fini';
    q.comparees = e.comparees;
    return true;
  }
  q.tours = e.faire;
  if (e.faire !== 'fini') return true;
  const t = q.comparees && q.comparees[0];
  q.comparees = null;
  if (t) q.battues = new Set([...(q.battues || []), t]);
  return Boolean(t);
}

/* ----- Phrases ----- */

// Le mot : みじかい / ながい, ちいさい / おおきい, やすい / たかい.
function mot(q) {
  const plus = q.sens === 'plus';
  if (!q.theme) return plus ? [MIJIKA, 'い'] : [NAGA, 'い'];
  if (q.theme === 'kazu') return plus ? [CHIISA, 'さい'] : [OOKI, 'きい'];
  return [plus ? 'やすい' : 'たかい'];
}
const valeurSeg = (q, x) => {
  if (!q.theme) return [segCm(x.v)];
  if (q.theme === 'kazu') return [String(x.v)];
  return [x.article.nom, ' ', segU(x.v, 'yen')];
};

export function consigneOrdre(q) {
  const vars = { 形: mot(q) };
  const d = q.duel;
  if (d && !q.resolu && d.etape === 'duel') return tp('ordre.duelQuestion', { あ: nomOrdre(q, d.a), い: nomOrdre(q, d.b), 形: mot(q) });
  if (d && !q.resolu && d.etape === 'suite') return tp('ordre.duelSuite');
  if (q.resolu || !q.ordre.length) return [...tp('ordre.debut', vars), ...(q.resolu ? [] : tp('ordre.premier', vars))];
  return tp('ordre.suivant', vars);
}
export const rappelOrdre = (q) => (q.theme === 'okane'
  ? [...tp('ordre.rappel', { 形: mot(q) }), '。 ', ...tp('ordre.rappelPrix', { 形: mot(q), 大小: q.sens === 'plus' ? [CHIISA, 'さい'] : [OOKI, 'きい'] })]
  : tp('ordre.rappel', { 形: mot(q) }));

export function explicationOrdre(q) {
  const segs = [...mot(q), ' じゅんに、 '];
  tries(q).forEach((x, k) => segs.push(...valeurSeg(q, x), k < q.items.length - 1 ? '、 ' : '。 '));
  if (!q.theme) segs.push('だんだん ', ...(q.sens === 'plus' ? [NAGA, 'く'] : [MIJIKA, 'く']), ' なるね。');
  // Nombres et prix : le lien avec les nombres, et ce que montrent les tours.
  const plus = q.sens === 'plus';
  const vars = { 変化数: plus ? [OOKI, 'く'] : [CHIISA, 'く'], 変化: [plus ? 'たかく' : 'ひくく'] };
  if (q.theme === 'okane') segs.push(...tp('ordre.finPrix', { 形: mot(q), 大小: plus ? [CHIISA, 'さく'] : [OOKI, 'きく'], 高低: [plus ? 'ひくい' : 'たかい'] }));
  if (q.theme === 'kazu') segs.push(...tp('ordre.finKazu', vars));
  return segs;
}
// Ce que dit la voix quand une chose est rangée : « 5 cm。 のこりで いちばん みじかいのは どれ？ ».
export const ditPlace = (q, id) => valeurSeg(q, q.items.find((x) => x.id === id));

export function messageOrdre(q) {
  const vars = { 形: mot(q) };
  if (q.aide >= q.aideMax) return tp('ordre.montre', vars);
  return tp('ordre.aligne', vars);
}

/* ----- Dessin ----- */

export function rendreOrdre(q, etabli) {
  etabli.classList.add('scene-ordre');
  const st = getComputedStyle(etabli);
  const W = etabli.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
  const H = etabli.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
  const choix = $('choix-mots');
  choix.hidden = true;
  choix.replaceChildren();
  const zone = document.createElement('div');
  zone.className = `ordre ordre-${q.theme || 'nagasa'}`;
  etabli.append(zone);
  if (!q.theme) rendreObjets(q, zone, W, H);
  else rendreCartes(q, zone, W, H);
  glisser(q, zone);
}

const fini = (q) => q.resolu || q.preuve;
const suivante = (q) => (q.aide >= q.aideMax && !fini(q) ? prochainOrdre(q) : null);

// Longueurs : la rangée numérotée (l'escalier qui se construit) en haut, ce qui reste en bas.
function rendreObjets(q, zone, W, H) {
  const n = q.items.length;
  const reste = fini(q) ? [] : q.items.filter((x) => !q.ordre.includes(x.id));
  // Toutes les lignes tiennent : les places, ce qui reste, les écarts (4 px), la séparation (22 px).
  const lignes = n + reste.length;
  const hLigne = Math.max(24, Math.min(64, (H - 6 - 4 * lignes - (reste.length ? 22 : 0)) / lignes));
  const hObjet = Math.max(18, Math.min(hLigne - 8, 46));
  const aligne = q.aide >= 1 || fini(q);
  const max = Math.max(...q.items.map((x) => x.v + (aligne ? 0 : x.depart)));
  const etiq = fini(q) ? 64 : 8;
  const ppc = Math.max(3, (W - 40 - etiq) / max);
  zone.style.setProperty('--h', `${hLigne}px`);
  // Le numéro de la place : jamais plus haut que la ligne.
  zone.style.setProperty('--b', `${Math.round(Math.max(18, Math.min(28, hLigne - 8)))}px`);
  const dessin = (x) => {
    const o = x.objet;
    return SORTES[o.sorte].dessin(Math.round(x.v * ppc), `var(--o${o.couleur})`, Math.round(hObjet));
  };
  const rangee = document.createElement('div');
  rangee.className = 'ordre-rangee';
  for (let k = 0; k < n; k++) {
    const place = document.createElement('div');
    const id = q.ordre[k];
    place.className = `ordre-place${id ? ' pleine' : ''}`;
    const num = document.createElement('b');
    num.className = 'ordre-num';
    num.textContent = String(k + 1);
    place.append(num);
    if (id) {
      const x = q.items.find((y) => y.id === id);
      const obj = document.createElement('span');
      obj.className = 'ordre-objet';
      obj.dataset.id = id;
      obj.innerHTML = dessin(x);
      place.append(obj);
      if (fini(q)) {
        const cm = document.createElement('span');
        cm.className = 'ordre-mesure';
        cm.innerHTML = nombreUnite(x.v, 'cm');
        place.append(cm);
      }
    }
    rangee.append(place);
  }
  zone.append(rangee);
  if (!reste.length) return;
  const pile = document.createElement('div');
  pile.className = `ordre-pile${aligne ? ' alignee' : ''}`;
  const montre = suivante(q);
  reste.forEach((x) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `ordre-ligne${montre === x.id ? ' montree' : ''}`;
    const obj = document.createElement('span');
    obj.className = 'ordre-objet';
    obj.dataset.id = x.id;
    obj.style.marginLeft = `${aligne ? 0 : Math.round(x.depart * ppc)}px`;
    obj.innerHTML = dessin(x);
    b.append(obj);
    // 1re aide : le bout de chaque objet est marqué (on compare les bouts).
    if (q.aide >= 1) {
      const bout = document.createElement('i');
      bout.className = 'ordre-bout';
      obj.append(bout);
    }
    cible(b, x.id, `${x.objet.yomi}`);
    pile.append(b);
  });
  zone.append(pile);
}

// Nombres et prix : les cases numérotées (avec « ちいさい → おおきい ») en haut, les cartes qui restent en bas.
// 1re aide : ２つずつ くらべよう (les duels, rendreDuel). 2e aide : des tours sur les cartes (pièces de 10円 ou
// blocs), d'autant plus hautes que la valeur est grande. À la fin, les tours restent : l'escalier.
const etiquette = (v) => `<span class="okane-prix">${v}<span class="u">${uniteHtml('yen')}</span></span>`;
const labelDe = (q, x) => (q.theme === 'okane' ? `${x.article.nom} ${x.v}えん` : String(x.v));

function carteOrdre(q, x, bouton) {
  const el = document.createElement(bouton ? 'button' : 'div');
  if (bouton) el.type = 'button';
  el.className = 'ordre-carte';
  el.dataset.id = x.id;
  el.innerHTML = q.theme === 'okane'
    ? `<span class="ordre-emoji">${dessinObjet(x.article.e)}</span><span class="ordre-nom">${html([x.article.nom])}</span>${etiquette(x.v)}`
    : nombreYomi(x.v);
  return el;
}

const toursVisibles = (q) => fini(q) || q.tours === 'pile' || q.tours === 'fini';
const introPiece = (q) => !fini(q) && (q.tours === 'piece' || q.tours === 'tourner');
// La place des tours au-dessus des cartes : la plus haute mesure --ht ; --marge ajoute les écarts entre les
// centaines (pièces de 10円) et l'espace au-dessus de la carte.
const hauteurTours = (H) => Math.round(Math.max(60, Math.min(180, (H - 60) * 0.38)));
const margeTours = (q) => (q.theme === 'okane' ? 22 : 12);

function rendreCartes(q, zone, W, H) {
  if (q.duel) {
    rendreDuel(q, zone, W, H);
    return;
  }
  const n = q.items.length;
  const okane = q.theme === 'okane';
  const reste = fini(q) ? [] : q.items.filter((x) => !q.ordre.includes(x.id));
  const tours = toursVisibles(q);
  const legende = tours;
  // L'escalier de la fin pousse une seule fois ; l'aide, pendant qu'elle se dit.
  const anime = fini(q) ? !q.escalierVu : q.tours === 'pile';
  if (fini(q)) q.escalierVu = true;
  const ht = tours ? hauteurTours(H) : 0;
  // La plus haute tour (celle de la plus grande valeur qui reste) remplit la place des tours.
  const echelle = Math.max(...(reste.length ? reste : q.items).map((x) => x.v));
  const c = Math.floor(Math.max(54, Math.min(150, (W - 12 - (n - 1) * 24) / n,
    (H - 70 - (ht ? ht + 20 : 0) - (legende ? 30 : 0)) / (okane ? 2.9 : 2.5))));
  zone.style.setProperty('--c', `${c}px`);
  zone.style.setProperty('--ht', `${ht}px`);
  zone.style.setProperty('--marge', `${margeTours(q)}px`);
  // Les cases : 1, 2, 3, 4 ; entre elles « ＜ » (ou « ＞ ») une fois rangées.
  const cases = document.createElement('div');
  cases.className = `ordre-cases${tours && !reste.length ? ' avec-tours' : ''}`;
  for (let k = 0; k < n; k++) {
    if (k > 0) {
      const signe = document.createElement('span');
      signe.className = `ordre-signe${q.ordre.length > k ? ' vu' : ''}`;
      signe.textContent = q.sens === 'plus' ? '＜' : '＞';
      cases.append(signe);
    }
    const place = document.createElement('div');
    const id = q.ordre[k];
    place.className = `ordre-case${id ? ' pleine' : ''}`;
    if (id) {
      const x = q.items.find((y) => y.id === id);
      place.append(carteOrdre(q, x, false));
      if (tours && !reste.length) place.append(tour(q, x, anime, echelle));
    } else {
      place.innerHTML = `<b class="ordre-num">${k + 1}</b>`;
    }
    cases.append(place);
  }
  const sensMots = document.createElement('div');
  sensMots.className = 'ordre-sens';
  const [debut, fin] = okane ? ['やすい', 'たかい'] : [[CHIISA, 'さい'], [OOKI, 'きい']];
  const gauche = q.sens === 'plus' ? debut : fin;
  const droiteMot = q.sens === 'plus' ? fin : debut;
  sensMots.innerHTML = `<span>${html([gauche].flat())}</span><i aria-hidden="true"></i><span>${html([droiteMot].flat())}</span>`;
  if (legende && !reste.length) zone.append(legendeTours(q, q.items));
  zone.append(cases, sensMots);
  if (!reste.length) {
    ajusterCartes(zone, W, H, c, ht);
    return;
  }
  if (legende) zone.append(legendeTours(q, reste));
  const pile = document.createElement('div');
  pile.className = `ordre-pile-cartes${tours ? ' avec-tours' : ''}${tours && okane ? ' avec-nombres' : ''}`;
  const montre = suivante(q);
  reste.forEach((x) => {
    const b = carteOrdre(q, x, true);
    if (montre === x.id) b.classList.add('montree');
    // Après les duels : celles qui ont perdu ne sont pas les plus grandes (ou les plus petites) ; elles pâlissent.
    if (q.battues && q.battues.has(x.id)) b.classList.add('battue');
    if (q.comparees && q.comparees.includes(x.id)) b.classList.add('comparee');
    if (tours) b.append(tour(q, x, anime, echelle));
    // Le prix, comme un nombre : c'est lui qu'on compare.
    if (tours && okane) b.insertAdjacentHTML('beforeend', `<span class="ordre-sous" aria-hidden="true">${x.v}</span>`);
    cible(b, x.id, labelDe(q, x));
    pile.append(b);
  });
  zone.append(pile);
  if (introPiece(q)) zone.append(pieceIntro(q));
  ajusterCartes(zone, W, H, c, ht);
}

// Une tour : une pile de pièces de 10円 vue de trois quarts (le dessus de la pièce du haut, « 10 », et la tranche
// de chaque pièce ; un trait plus marqué tous les 100円 ; les 1円 en fine bande d'argent), ou des blocs (un bloc bleu ＝ 10, un bloc orange ＝ 1, comme dans かず). Toutes à la
// même échelle, --ht étant la hauteur de la plus grande valeur (max) : --f, la part de la pile ; --u, celle d'un bloc.
function tour(q, x, anime, max) {
  const el = document.createElement('div');
  el.className = `ordre-tour${anime && !animationsReduites() ? ' anime' : ''}`;
  el.setAttribute('aria-hidden', 'true');
  if (q.theme === 'okane') {
    // Dessinée plus tard (dessinerPieces), quand sa taille est connue ; elle pousse à la même vitesse que les autres.
    el.classList.add('pieces');
    el.dataset.n = String(Math.floor(x.v / 10));
    el.dataset.r = String(x.v % 10);
    el.style.setProperty('--f', String(x.v / max));
    el.style.setProperty('--duree', `${Math.round(1500 * (x.v / max))}ms`);
    return el;
  }
  let h = '';
  let k = 0;
  for (let j = 0; j < Math.floor(x.v / 10); j++) h += `<i class="dix" style="--k:${k++}"></i>`;
  for (let j = 0; j < x.v % 10; j++) h += `<i class="un" style="--k:${k++}"></i>`;
  el.style.setProperty('--u', String(1 / max));
  // Toutes les tours poussent ensemble, en 1,5 s au plus.
  el.style.setProperty('--pas', `${Math.round(Math.min(45, 1500 / Math.max(1, Math.floor(max / 10) + 9)))}ms`);
  el.innerHTML = h;
  return el;
}

// La pile de pièces, en SVG, à la taille de son emplacement : ry, l'ellipse du dessus (la perspective) ; t,
// l'épaisseur d'une pièce de 10円. Appelée quand tout est à sa place (après ajusterCartes).
let piles = 0;
function dessinerPieces(zone) {
  zone.querySelectorAll('.ordre-tour.pieces').forEach((el) => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const n = Number(el.dataset.n);
    const r = Number(el.dataset.r);
    const rx = w / 2;
    const ry = Math.min(7, w * 0.15);
    const bas = h - ry;
    const t = (h - 2 * ry) / (n + r / 10);
    const hautCu = bas - n * t;
    const haut = ry;
    const id = `pile${++piles}`;
    const f = (v) => Math.round(v * 10) / 10;
    const tranche = (y1, y2, remplir) => `<path d="M0 ${f(y1)}V${f(y2)}A${f(rx)} ${f(ry)} 0 0 0 ${f(w)} ${f(y2)}V${f(y1)}Z" fill="${remplir}"/>`;
    let traits = '';
    // Une courbe par pièce, même fines (dès 1,3 px) : c'est elle qui fait voir une pile de pièces.
    const fin = Math.min(0.8, t * 0.4);
    for (let i = 1; i < n; i++) {
      const cent = i % 10 === 0;
      if (!cent && t < 1.3) continue;
      const y = f(bas - i * t);
      traits += `<path${cent ? ' class="cent"' : ` style="stroke-width:${f(fin * 10) / 10}"`} d="M0 ${y}A${f(rx)} ${f(ry)} 0 0 0 ${f(w)} ${y}"/>`;
    }
    const cuivre = !r;
    el.innerHTML = `<svg viewBox="0 0 ${f(w)} ${f(h)}" aria-hidden="true"><defs>`
      + `<linearGradient id="${id}"><stop offset="0" stop-color="#6b3512"/><stop offset=".25" stop-color="#b8692f"/><stop offset=".5" stop-color="#eaa66a"/><stop offset=".75" stop-color="#b8692f"/><stop offset="1" stop-color="#6b3512"/></linearGradient>`
      + `<linearGradient id="${id}a"><stop offset="0" stop-color="#868d91"/><stop offset=".5" stop-color="#eceff1"/><stop offset="1" stop-color="#868d91"/></linearGradient></defs>`
      + (n ? tranche(hautCu, bas, `url(#${id})`) : '')
      + (r ? tranche(haut, hautCu, `url(#${id}a)`) : '')
      + `<g class="traits">${traits}</g>`
      + `<ellipse class="face${cuivre ? '' : ' ichi'}" cx="${f(rx)}" cy="${f(haut)}" rx="${f(rx)}" ry="${f(ry)}"/>`
      + `<ellipse class="bord" cx="${f(rx)}" cy="${f(haut)}" rx="${f(rx * 0.78)}" ry="${f(ry * 0.72)}"/>`
      + (cuivre && ry >= 5 ? `<text class="dix" transform="translate(${f(rx)} ${f(haut + 0.5)}) scale(1 .6)">10</text>` : '')
      + '</svg>';
  });
}

// Ce que vaut une pièce (ou un bloc) de la tour. Avec des 1円 (la fine bande d'argent), leur pièce aussi.
function legendeTours(q, xs) {
  const el = document.createElement('div');
  el.className = 'ordre-legende';
  if (q.theme !== 'okane') el.innerHTML = '<i class="dix" aria-hidden="true"></i><span>＝ 10</span><i class="un" aria-hidden="true"></i><span>＝ 1</span>';
  else if (xs.some((x) => x.v % 10)) el.innerHTML = `${svgPiece(10)}<span>${html(['＝ ', segPrix(10)])}</span><b class="ordre-legende-un">${svgPiece(1)}</b><span>${html(['＝ ', segPrix(1)])}</span>`;
  else el.innerHTML = `${svgPiece(10)}<span>${html(['１まい ＝ ', segPrix(10)])}</span>`;
  return el;
}

// Avant les tours de 10円 : la pièce, de face (« これは 10円だま。 »), puis elle se couche (« たおして… »).
function pieceIntro(q) {
  const el = document.createElement('div');
  el.className = `ordre-intro${q.tours === 'tourner' && !animationsReduites() ? ' tourne' : ''}`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="ordre-intro-piece">${svgPiece(10)}</div>`;
  return el;
}

/* ----- ２つずつ くらべよう : les duels -----
   En haut, les deux cartes du duel ; en bas, celles qui attendent (et celles qui ont perdu, pâles avec ✓).
   Après un duel : la gagnante (« たかい »), ce qu'on sait (290円 ＞ 150円) et, la 1re fois, « つぎも くらべる？ ».
   À la fin : la gagnante de tous les duels, qu'on touche pour la ranger. */
let surSuiteDuel = () => {};
export const brancherSuiteDuel = (fn) => { surSuiteDuel = fn; };

function rendreDuel(q, zone, W, H) {
  const d = q.duel;
  const okane = q.theme === 'okane';
  const chiffres = d.etape === 'duel' && etapeChiffres(q);
  zone.classList.add('en-duel');
  // Peu de hauteur (paysage), ou le tableau chiffre par chiffre : sans titre, tout plus serré.
  zone.classList.toggle('serre', H < 380 || chiffres);
  const titre = document.createElement('div');
  titre.className = 'ordre-duel-titre';
  titre.innerHTML = html([d.etape === 'duel' ? '２つずつ くらべよう' : 'くらべた けっか']);
  const avecTours = (d.tours || toursVisibles(q)) && !chiffres;
  const arene = document.createElement('div');
  arene.className = `ordre-arene${avecTours ? ' avec-tours' : ''}`;
  const place = (el, badge) => {
    const p = document.createElement('div');
    p.className = 'ordre-duel-place';
    p.append(el);
    if (badge) {
      const b = document.createElement('span');
      b.className = 'ordre-badge';
      b.innerHTML = html(badge);
      p.append(b);
    }
    return p;
  };
  const ht = avecTours ? hauteurTours(H) : 0;
  if (d.etape === 'duel') {
    // Le duel : on touche celle qui gagne. La championne (après le 1er duel) garde son étiquette.
    [d.a, d.b].forEach((id, k) => {
      const x = parId(q, id);
      const el = carteOrdre(q, x, true);
      // Les tours sont déjà connues (1re aide) : elles ne repoussent pas ; celles d'un duel de petits nombres, si.
      if (avecTours) el.append(tour(q, x, d.tours && !toursVisibles(q), Math.max(valeurOrdre(q, d.a), valeurOrdre(q, d.b))));
      cible(el, k, labelDe(q, x));
      if (k === 1) arene.append(Object.assign(document.createElement('span'), { className: 'ordre-vs', textContent: 'と' }));
      arene.append(place(el, d.gagnes.length && id === d.champion ? mot(q) : null));
    });
  } else {
    const x = parId(q, d.champion);
    const el = carteOrdre(q, x, d.etape === 'fin');
    if (d.etape === 'fin') cible(el, x.id, labelDe(q, x));
    arene.append(place(el, d.etape === 'fin' ? ['いちばん ', ...mot(q)] : mot(q)));
  }
  zone.append(titre, arene);
  // Ce qu'on sait : 290円 ＞ 150円 (ou 19 ＜ 25 quand on cherche le plus petit).
  if (d.etape !== 'duel') {
    const signe = q.sens === 'plus' ? '＜' : '＞';
    const val = (id) => (okane ? etiquette(parId(q, id).v) : `<span class="ordre-nb">${parId(q, id).v}</span>`);
    d.gagnes.forEach(([w, l]) => {
      const r = document.createElement('div');
      r.className = 'ordre-ineg';
      r.innerHTML = `${val(w)}<b>${signe}</b>${val(l)}`;
      zone.append(r);
    });
  }
  if (d.etape === 'suite') {
    const boutons = document.createElement('div');
    boutons.className = 'ordre-suite';
    [['くらべる', true], ['もう いい', false]].forEach(([texte, oui]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn${oui ? ' btn-principal' : ''}`;
      b.textContent = texte;
      activable(b, () => surSuiteDuel(oui));
      boutons.append(b);
    });
    zone.append(boutons);
  }
  // Celles qui attendent leur tour, puis celles qui ont perdu (✓).
  if (d.etape !== 'fin' && !chiffres) {
    const attente = document.createElement('div');
    attente.className = 'ordre-attente';
    d.file.forEach((id) => attente.append(carteOrdre(q, parId(q, id), false)));
    d.battues.forEach((id) => {
      const el = carteOrdre(q, parId(q, id), false);
      el.classList.add('battue');
      attente.append(el);
    });
    if (attente.children.length) zone.append(attente);
  }
  const c0 = Math.floor(Math.max(54, Math.min(chiffres ? 72 : 150, (W - 50) / 2, (H - 60 - (ht ? ht + 34 : 0) - (chiffres ? H * 0.45 : 0)
    - (d.etape === 'duel' ? (okane ? 80 : 60) : 60 + 50 * d.gagnes.length)) / (okane ? 1.35 : 1))));
  zone.style.setProperty('--c', `${c0}px`);
  zone.style.setProperty('--ht', `${ht}px`);
  zone.style.setProperty('--marge', `${margeTours(q)}px`);
  if (chiffres) {
    const reste = H - zone.getBoundingClientRect().height - 20;
    zone.append(elementChiffres(q, { unite: okane ? 'yen' : '', W: W - 8, H: Math.max(110, reste) }));
  }
  ajusterCartes(zone, W, H, c0, ht);
}

// Tout doit tenir : les cartes rapetissent (--c), et les tours aussi (--ht), tant que ça dépasse ;
// petites, les prix n'écrivent plus le nom.
function ajusterCartes(zone, W, H, c, ht = 0) {
  zone.classList.toggle('compacte', c < 86);
  const depasse = () => {
    const r = [...zone.children].filter((x) => !x.classList.contains('ordre-intro')).map((x) => x.getBoundingClientRect());
    const haut = Math.min(...r.map((b) => b.top));
    const bas = Math.max(...r.map((b) => b.bottom));
    return bas - haut > H - 2 || r.some((b) => b.width > W + 1) || zone.scrollWidth > W + 1;
  };
  // Les prix ont besoin d'un peu de largeur (« 200円 » doit tenir sur la carte).
  const min = zone.classList.contains('ordre-okane') ? 54 : 36;
  let x = c;
  let h = ht;
  const reduire = (hMin) => {
    while ((x > min || h > hMin) && depasse()) {
      if (h > hMin) {
        h = Math.max(hMin, h - 10);
        zone.style.setProperty('--ht', `${h}px`);
      }
      if (x > min) {
        x -= 4;
        zone.style.setProperty('--c', `${x}px`);
        zone.classList.toggle('compacte', x < 86);
      }
    }
  };
  reduire(50);
  // Toujours trop haut (petit écran et longue explication) : la flèche s'en va (les « ＞ » restent), les tours
  // raccourcissent encore ; puis la légende (la voix et le texte disent ce que sont les tours).
  if (ht && depasse()) {
    zone.querySelector('.ordre-sens')?.remove();
    reduire(36);
  }
  if (ht && depasse()) {
    zone.querySelector('.ordre-legende')?.remove();
    reduire(28);
  }
  dessinerPieces(zone);
}

// Ce qui vient d'être rangé glisse de sa place d'avant.
function glisser(q, zone) {
  const avant = q.flip;
  q.flip = null;
  if (!avant || animationsReduites()) return;
  zone.querySelectorAll('[data-id]').forEach((el) => {
    const a = avant.get(el.dataset.id);
    if (!a) return;
    const b = el.getBoundingClientRect();
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 550, easing: 'ease-in-out' });
  });
}
