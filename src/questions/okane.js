/* ======================================================================
   おかね : l'argent de tous les jours.
   47 いくら？         compter des pièces (et le billet de 1000 円). Aides, la voix collée à l'image :
                       1re « 大きい おかねから ならべよう。 » (les pièces glissent et se rangent, du plus grand
                       au plus petit), « 100円が 1まい、 10円が 3まい… » ; 2e on compte en cumulant
                       (100、 110、 120… chaque pièce s'allume, le total grandit dessous), « ぜんぶで 132円。 ».
   48 どっちが たかい？ deux choses et leur prix ; l'aide compare les prix chiffre par chiffre (chiffres.js).
   49 たりる？         l'argent qu'on a et le prix d'une chose : « たりる » ou « たりない ». Le piège : beaucoup
                       de petites pièces ne font pas beaucoup d'argent. 1re aide : compter son argent ;
                       2e : deux barres, l'argent qu'on a et le prix.
   50 はらって みよう  payer le prix juste : on touche les pièces du porte-monnaie, elles vont sur le plateau
                       (on les retouche pour les reprendre). わからない dit quelle pièce donner (elle s'allume).
   Les pièces sont dessinées à leur taille réelle les unes par rapport aux autres (1 円 : 20 mm … 500 円 : 26,5 mm).
   ====================================================================== */

import { dessinObjet } from '../objets.js';
import { animationsReduites } from '../ecrans.js';
import { $, choisir, entier, melanger } from '../outils.js';
import { reglages } from '../reglages.js';
import { tp } from '../textes-perso.js';
import { activable } from '../tactile.js';
import {
  CHIISA, html, nombreUnite, OOKI, segU, SUJI, V, yomiNombre,
} from '../texte.js';
import { noterFaute } from '../suivi.js';
import { parler } from '../voix.js';
import { etapeChiffres, tableauChiffres } from './chiffres.js';
import { cible } from './mv.js';
import { conseiller, courante, rendreQuestion, repondre } from './session.js';

/* ----- Les pièces et le billet ----- */

const PIECES = {
  1: { mm: 20, fond: '#e7eaed', bord: '#98a1a8' },
  5: { mm: 22, fond: '#e3b843', bord: '#9c7516', trou: true },
  10: { mm: 23.5, fond: '#c97f4c', bord: '#84502c' },
  50: { mm: 21, fond: '#e0e4e7', bord: '#8f989f', trou: true },
  100: { mm: 22.6, fond: '#d2d7db', bord: '#858e95' },
  500: { mm: 26.5, fond: '#dcc068', bord: '#977c2e' },
  1000: { billet: true },
};
const yen = (x) => segU(x, 'yen');
// La taille d'une pièce (le billet : sa largeur), pour un diamètre de référence d (celui de 500 円).

// La taille vient du CSS : --d est le diamètre de la pièce de 500 円 (on rapetisse tout en changeant --d).
export function svgPiece(v) {
  if (v === 1000) {
    return '<svg class="okane-svg" viewBox="0 0 190 100" style="width:calc(var(--d) * 1.9);height:var(--d)" aria-hidden="true">'
      + '<rect x="2" y="2" width="186" height="96" rx="7" fill="#d5e4ef" stroke="#56809f" stroke-width="3"/>'
      + '<circle cx="142" cy="50" r="30" fill="#e9f1f7" stroke="#97b4c9" stroke-width="2"/>'
      + '<text x="16" y="46" font-size="36" font-weight="800" fill="#1d2427">1000</text>'
      + '<text x="31" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#1d2427">えん</text>'
      + '<text x="18" y="88" font-size="26" font-weight="700" fill="#1d2427">円</text></svg>';
  }
  const p = PIECES[v];
  const chiffres = String(v).length;
  const taille = chiffres >= 3 ? 31 : chiffres === 2 ? 38 : 46;
  const y = p.trou ? 42 : 50 + taille * 0.36;
  const k = (p.mm / 26.5).toFixed(3);
  return `<svg class="okane-svg" viewBox="0 0 100 100" style="width:calc(var(--d) * ${k});height:calc(var(--d) * ${k})" aria-hidden="true">`
    + `<circle cx="50" cy="50" r="47" fill="${p.fond}" stroke="${p.bord}" stroke-width="4"/>`
    + `<circle cx="50" cy="50" r="39" fill="none" stroke="${p.bord}" stroke-width="1.5" opacity=".55"/>`
    + (p.trou ? `<circle cx="50" cy="66" r="11" style="fill:var(--surface)" stroke="${p.bord}" stroke-width="2.5"/>` : '')
    + `<text x="50" y="${y}" text-anchor="middle" font-size="${taille}" font-weight="800" fill="#1d2427">${v}</text></svg>`;
}

/* ----- Ce qu'on achète ----- */

const ARTICLES = [
  { e: '🍬', nom: 'あめ', min: 10, max: 100 },
  { e: '🍭', nom: 'キャンディ', min: 20, max: 120 },
  { e: '🎈', nom: 'ふうせん', min: 10, max: 200 },
  { e: '✏️', nom: 'えんぴつ', min: 30, max: 150 },
  { e: '🍌', nom: 'バナナ', min: 50, max: 250 },
  { e: '🍫', nom: 'チョコ', min: 50, max: 300 },
  { e: '🍎', nom: 'りんご', min: 80, max: 250 },
  { e: '🧃', nom: 'ジュース', min: 80, max: 200 },
  { e: '🍞', nom: 'パン', min: 80, max: 300 },
  { e: '🍙', nom: 'おにぎり', min: 100, max: 250 },
  { e: '🍩', nom: 'ドーナツ', min: 100, max: 250 },
  { e: '🥛', nom: 'ぎゅうにゅう', min: 100, max: 300 },
  { e: '📓', nom: 'ノート', min: 100, max: 300 },
  { e: '🍪', nom: 'クッキー', min: 100, max: 400 },
  { e: '🍦', nom: 'アイス', min: 100, max: 400 },
  { e: '🍰', nom: 'ケーキ', min: 300, max: 600 },
  { e: '🍱', nom: 'おべんとう', min: 400, max: 900 },
  { e: '📕', nom: 'ほん', min: 400, max: 1000 },
  { e: '⚽', nom: 'ボール', min: 500, max: 1000 },
  { e: '🧸', nom: 'ぬいぐるみ', min: 500, max: 1000 },
];
// Une chose qui peut coûter ce prix (sauf celles à éviter).
export function articlePour(prix, sauf = []) {
  const ok = ARTICLES.filter((a) => prix >= a.min && prix <= a.max && !sauf.includes(a.nom));
  if (ok.length) return choisir(ok);
  const autres = ARTICLES.filter((a) => !sauf.includes(a.nom));
  return autres.reduce((m, a) => (Math.abs((a.min + a.max) / 2 - prix) < Math.abs((m.min + m.max) / 2 - prix) ? a : m), autres[0]);
}

/* ----- Tirer des pièces ----- */

let ids = 0;
const piece = (v) => ({ id: `p${++ids}`, v });
const total = (liste) => liste.reduce((s, p) => s + p.v, 0);
const parValeur = (liste) => [...liste].sort((a, b) => b.v - a.v);

// Combien de pièces de chaque sorte : niveau 0 (10 et 1 円), 1 (100, 10, 1 円), 2 (avec 5, 50, 500, 1000 円).
function tirerPieces(niveau) {
  let sortes;
  if (niveau === 0) sortes = Math.random() < 0.4 ? { 10: entier(2, 7) } : { 10: entier(1, 5), 1: entier(1, 4) };
  else if (niveau === 1) sortes = { 100: entier(1, 3), 10: entier(1, 4), 1: entier(0, 3) };
  else {
    sortes = choisir([
      { 50: 1, 10: entier(1, 3), 5: entier(0, 1), 1: entier(0, 3) },
      { 100: entier(1, 2), 50: 1, 10: entier(0, 3), 5: entier(0, 1) },
      { 500: 1, 100: entier(0, 3), 50: entier(0, 1), 10: entier(1, 3) },
      { 1000: 1, 500: entier(0, 1), 100: entier(1, 3), 10: entier(0, 2) },
    ]);
  }
  const liste = [];
  Object.entries(sortes).forEach(([v, n]) => { for (let k = 0; k < n; k++) liste.push(piece(Number(v))); });
  return liste;
}

// Les places en vrac (grille 5 × 2, un peu de travers) : comme des pièces sorties du porte-monnaie.
const colonnesVrac = (n) => Math.min(5, Math.max(3, Math.ceil(n / 2)));
const enVrac = (liste) => {
  const cols = colonnesVrac(liste.length);
  const cases = melanger(Array.from({ length: cols * 2 }, (_, k) => k)).slice(0, liste.length).sort((a, b) => a - b);
  return melanger(liste).map((p, k) => ({ ...p, c: cases[k], cols, r: entier(-14, 14) }));
};

/* ----- Les questions ----- */

export function genererQuestionOkane(niveau, derniere, i, n) {
  const base = { niveau, theme: 'okane', essais: new Set(), resolu: false, indices: false, aide: 0 };
  const etage = derniere ? 0 : i < Math.ceil(n / 3) ? 0 : i < Math.ceil((2 * n) / 3) ? 1 : 2;

  if (niveau === 47) {
    const pieces = tirerPieces(etage);
    const t = total(pieces);
    const trie = etage === 0;
    return {
      ...base, type: 'ikura', pieces: trie ? parValeur(pieces) : enVrac(pieces), trie, bonne: t, valeur: t,
      options: optionsIkura(pieces, t), aideMax: 2,
    };
  }

  if (niveau === 48) {
    const [a, b] = pairePrix(i, derniere);
    const valeurs = melanger([a, b]);
    const art1 = articlePour(valeurs[0]);
    const art2 = articlePour(valeurs[1], [art1.nom]);
    const demande = !reglages.court || derniere ? 'plus' : choisir(['plus', 'moins']);
    const grand = valeurs[0] > valeurs[1] ? 0 : 1;
    return {
      ...base, type: 'prix', valeurs, articles: [art1, art2], demande, aideMax: 0,
      bonne: demande === 'plus' ? grand : 1 - grand,
    };
  }

  if (niveau === 49) {
    // Le piège (souvent après le début) : beaucoup de petites pièces qui ne suffisent pas,
    // ou une seule grosse pièce qui suffit.
    let pieces;
    let prix;
    const piege = !derniere && i > 0 && Math.random() < 0.45;
    if (piege && Math.random() < 0.5) {
      pieces = Array.from({ length: entier(6, 9) }, () => piece(10));
      prix = Math.ceil((total(pieces) + entier(10, 60)) / 10) * 10;
    } else if (piege) {
      pieces = [piece(choisir([100, 500])), ...(Math.random() < 0.5 ? [piece(10)] : [])];
      prix = Math.max(10, Math.floor((total(pieces) - entier(10, 90)) / 10) * 10);
    } else {
      pieces = tirerPieces(Math.min(etage, 1) + (etage === 2 && Math.random() < 0.5 ? 1 : 0));
      const t = total(pieces);
      const assez = derniere || Math.random() < 0.5;
      const ecart = choisir([0, 10, 20, 30, 50, 100].filter((x) => x < t));
      prix = assez ? Math.max(10, Math.floor((t - ecart) / 10) * 10) : Math.ceil((t + Math.max(10, ecart)) / 10) * 10;
    }
    const t = total(pieces);
    const article = articlePour(prix);
    const bonne = t >= prix ? 'tariru' : 'tarinai';
    return {
      ...base, type: 'tariru', pieces: enVrac(pieces), trie: false, prix, valeur: t, article,
      options: ['tariru', 'tarinai'], bonne, aideMax: 2,
    };
  }

  // 50 : payer le prix juste.
  const prix = prixAPayer(etage);
  const article = articlePour(prix);
  return {
    ...base, type: 'payer', prix, article, portefeuille: portefeuillePour(prix, etage), plateau: [],
    bonne: 'paye', aideMax: 0,
  };
}

function optionsIkura(pieces, t) {
  const sortes = [...new Set(pieces.map((p) => p.v))].sort((a, b) => b - a);
  const petite = sortes[sortes.length - 1];
  const grande = sortes[0];
  // Compter les pièces au lieu de leur valeur (« 6 », pour 6 pièces) : l'erreur la plus fréquente.
  const premiers = Math.random() < 0.5 && pieces.length !== t ? [pieces.length] : [];
  const faux = [];
  [...premiers, ...melanger([t + petite, t - petite, t + grande, t - grande, t + 10, t - 10])].forEach((x) => {
    if (faux.length < 2 && x > 0 && x !== t && !faux.includes(x)) faux.push(x);
  });
  return melanger([t, ...faux]);
}

// Deux prix : très différents au début ; proches ; le piège (98 円 et 105 円 : « 9 est plus grand que 1 ») ;
// la dernière facile.
function pairePrix(i, derniere) {
  const genre = derniere || i === 0 ? 'facile' : choisir(['facile', 'proche', 'proche', 'piege']);
  const dix = (x) => Math.round(x / 10) * 10;
  if (genre === 'facile') {
    const a = dix(entier(30, 200));
    return [a, a + dix(entier(100, 400))];
  }
  if (genre === 'proche') {
    const a = dix(entier(100, 700));
    return [a, a + choisir([10, 20, 30, 50])];
  }
  return Math.random() < 0.6 ? [entier(85, 98), entier(100, 150)] : [choisir([120, 130, 140, 150]), choisir([210, 310, 410])];
}

// Le prix à payer, et un porte-monnaie qui permet de le payer juste (avec quelques pièces en plus).
function prixAPayer(etage) {
  if (etage === 0) return entier(2, 9) * 10;
  if (etage === 1) return entier(11, 30) * 10;
  return choisir([entier(11, 49) * 10 + 5, entier(21, 60) * 10, entier(101, 199)]);
}
const SORTES = [1000, 500, 100, 50, 10, 5, 1];
function portefeuillePour(prix, etage) {
  const liste = [];
  let reste = prix;
  SORTES.filter((v) => v <= 500).forEach((v) => {
    while (reste >= v) { liste.push(v); reste -= v; }
  });
  // Quelques pièces en plus (pas trop : les pièces doivent rester assez grandes pour être touchées).
  const extras = etage === 0 ? [10, 10, 50] : etage === 1 ? [100, 10, 10, 50, 5] : [100, 10, 5, 1, 1, 50];
  melanger(extras).slice(0, Math.max(2, 9 - liste.length)).forEach((v) => liste.push(v));
  return parValeur(liste.map(piece));
}

/* ----- Phrases ----- */

const TAKAI = 'たかい';
const YASUI = 'やすい';
const groupes = (liste) => {
  const m = new Map();
  parValeur(liste).forEach((p) => m.set(p.v, (m.get(p.v) || 0) + 1));
  return [...m.entries()];
};
// « 100円が 1まい、 10円が 3まい。 » (avec la somme de chaque sorte : « 10円が 3まいで 30円 »).
function phraseGroupes(liste, avecSomme) {
  const g = groupes(liste);
  // Une seule sorte : « 10円が 7まい。 ぜんぶで 70円。 » (pas « 10円が 7まいで 70円。 ぜんぶで 70円。 »).
  if (g.length < 2) avecSomme = false;
  const segs = [];
  g.forEach(([v, n], k) => {
    segs.push(yen(v), `が ${n}まい`);
    if (avecSomme && n > 1) segs.push('で ', yen(v * n));
    segs.push(k < g.length - 1 ? '、 ' : '。 ');
  });
  return segs;
}

export function consigneOkane(q) {
  if (q.type === 'ikura') return tp('okane.ikura');
  if (q.type === 'prix') return ['どっちが ', q.demande === 'plus' ? TAKAI : YASUI, '？'];
  if (q.type === 'tariru') return tp('okane.tariru', { もの: q.article.nom });
  return tp('okane.payer', { もの: q.article.nom, 円: yen(q.prix) });
}

export function rappelOkane(q) {
  if (q.type === 'ikura') return tp('okane.rappelIkura');
  if (q.type === 'prix') {
    return q.demande === 'plus' ? [TAKAI, ' ＝ ', SUJI, 'が ', OOKI, 'きい'] : [YASUI, ' ＝ ', SUJI, 'が ', CHIISA, 'さい'];
  }
  if (q.type === 'tariru') return tp('okane.rappelTariru');
  return tp('okane.rappelPayer');
}

export function explicationOkane(q) {
  if (q.type === 'ikura') return [...phraseGroupes(q.pieces, true), ...tp('okane.total', { 円: yen(q.valeur) })];
  if (q.type === 'prix') {
    const [a, b] = q.valeurs;
    const mot = q.demande === 'plus' ? TAKAI : YASUI;
    const regle = q.demande === 'plus' ? [TAKAI, 'のは ', SUJI, 'が ', OOKI, 'きい ほう。 '] : [YASUI, 'のは ', SUJI, 'が ', CHIISA, 'さい ほう。 '];
    return [q.articles[0].nom, 'は ', yen(a), '、 ', q.articles[1].nom, 'は ', yen(b), '。 ', ...regle,
      q.articles[q.bonne].nom, 'の ほうが ', yen(Math.abs(a - b)), ' ', mot, 'ね。'];
  }
  if (q.type === 'tariru') {
    const vars = { 円: yen(q.valeur), 値: yen(q.prix), 差: yen(Math.abs(q.valeur - q.prix)) };
    if (q.valeur === q.prix) return tp('okane.chodo', vars);
    return tp(q.valeur > q.prix ? 'okane.assez' : 'okane.pasAssez', vars);
  }
  const donnees = (q.plateau.length ? q.plateau.map((id) => q.portefeuille.find((p) => p.id === id)) : []).filter(Boolean);
  return [...phraseGroupes(donnees, false), ...tp('okane.paye', { 円: yen(q.prix) })];
}

// Une erreur quand il n'y a plus d'aide à montrer.
export function messageErreurOkane(q) {
  if (q.type === 'ikura') return tp('okane.encore');
  if (q.type === 'prix') return q.demande === 'plus' ? ['おしい！ ', TAKAI, 'のは ', SUJI, 'が ', OOKI, 'きい ほう。'] : ['おしい！ ', YASUI, 'のは ', SUJI, 'が ', CHIISA, 'さい ほう。'];
  if (q.type === 'tariru') return tp('okane.tariruEncore');
  return suggestion(q);
}

export const presqueOkane = (q, r) => q.type === 'ikura' && typeof r === 'number' && Math.abs(r - q.bonne) <= 10;
export const resteAideOkane = (q) => q.type === 'payer' || q.aide < q.aideMax;

/* ----- Aides -----
   avancerAideOkane : l'aide avance d'un cran ; renvoie true si elle se déroule (voix collée à l'image). */
export function avancerAideOkane(q) {
  if (q.type === 'payer') {
    q.suggere = prochainePiece(q);
    return false;
  }
  if (q.aide >= q.aideMax) return false;
  q.aide += 1;
  if (q.type === 'prix') return false;     // la comparaison chiffre par chiffre (session.js)
  return etapesOkane(q).length > 0;
}

// Le rythme du comptage : le temps de dire chaque nombre (« ひゃくにじゅう » est plus long que « じゅう »).
const vitesse = () => 0.9 / (Number(reglages.vitesse) || 0.9);
const tempsDe = (n) => Math.max(650, yomiNombre(n).replace(/\s/g, '').length * 150 + 160) * vitesse();
const cumuls = (liste) => {
  let s = 0;
  return parValeur(liste).map((p) => { s += p.v; return s; });
};

export function etapesOkane(q) {
  // Ranger d'abord (si les pièces sont en vrac) : elles glissent à leur place, du plus grand au plus petit.
  const ranger = q.trie ? [] : [{ dire: tp('okane.trier'), faire: 'trier', duree: 950, nouveau: true }];
  const compter = () => {
    const c = cumuls(q.pieces);
    const duree = c.reduce((s, x) => s + tempsDe(x), 0);
    const affiche = c.length > 3 ? `${c[0]}、 ${c[1]} … ${c[c.length - 1]}` : c.join('、 ');
    return [
      { dire: tp('okane.compter'), faire: 'debut', nouveau: true },
      { dire: [V(affiche, c.map(yomiNombre).join('、 ')), '。 '], faire: 'compter', duree: duree + 300, nouveau: true },
      { dire: tp('okane.total', { 円: yen(q.valeur) }), faire: 'total' },
    ];
  };
  if (q.type === 'ikura' && q.aide === 1) return [...ranger, { dire: phraseGroupes(q.pieces, false), faire: 'grouper', nouveau: !ranger.length }];
  if (q.type === 'ikura' && q.aide === 2) return [...ranger, ...compter()];
  if (q.type === 'tariru' && q.aide === 1) return [...ranger, ...compter()];
  if (q.type === 'tariru' && q.aide === 2) {
    return [{ dire: tp('okane.comparer', { 円: yen(q.valeur), 値: yen(q.prix) }), faire: 'barres', nouveau: true }];
  }
  return [];
}

// Le geste de chaque étape ; renvoie true s'il faut redessiner.
export function faireOkane(q, e) {
  const m = (q.okane ||= {});
  if (e.faire === 'trier') {
    // Les pièces glissent de leur place en vrac à leur place rangée (on retient où elles étaient).
    q.flip = new Map([...document.querySelectorAll('.okane-piece[data-id]')].map((el) => [el.dataset.id, el.getBoundingClientRect()]));
    q.trie = true;
    q.pieces = parValeur(q.pieces);
    return true;
  }
  if (e.faire === 'grouper') m.groupes = true;
  if (e.faire === 'debut') m.compteVu = true;
  if (e.faire === 'compter') {
    m.compte = true;
    let t = 0;
    const els = [...document.querySelectorAll('.okane-zone .okane-piece')];
    const c = cumuls(q.pieces);
    els.forEach((el, k) => {
      setTimeout(() => el.classList.add('comptee'), t);
      t += tempsDe(c[k]);
    });
    return false;
  }
  if (e.faire === 'total') m.total = true;
  if (e.faire === 'barres') m.barres = true;
  return true;
}

/* ----- はらって みよう : quelle pièce donner (ou reprendre) ----- */

const surPlateau = (q) => q.plateau.map((id) => q.portefeuille.find((p) => p.id === id)).filter(Boolean);
const dansPorteMonnaie = (q) => q.portefeuille.filter((p) => !q.plateau.includes(p.id));
// Peut-on faire « montant » avec ces pièces ?
function possible(montant, liste) {
  const ok = new Set([0]);
  liste.forEach((p) => [...ok].forEach((s) => { if (s + p.v <= montant) ok.add(s + p.v); }));
  return ok.has(montant);
}
function prochainePiece(q) {
  const t = total(surPlateau(q));
  if (t > q.prix) {
    // Trop : reprendre la plus petite pièce qui suffit à redescendre (sinon la plus grande posée).
    const poses = parValeur(surPlateau(q));
    const p = [...poses].reverse().find((x) => t - x.v <= q.prix && possible(q.prix - (t - x.v), dansPorteMonnaie(q))) || poses[0];
    return { id: p.id, v: p.v, reprendre: true };
  }
  const reste = q.prix - t;
  const dispo = parValeur(dansPorteMonnaie(q));
  const p = dispo.find((x) => x.v <= reste && possible(reste - x.v, dispo.filter((y) => y.id !== x.id)));
  if (p) return { id: p.id, v: p.v };
  // Le plateau mène à une impasse : reprendre la dernière pièce posée.
  const derniere = q.portefeuille.find((x) => x.id === q.plateau[q.plateau.length - 1]);
  return derniere ? { id: derniere.id, v: derniere.v, reprendre: true } : null;
}
function suggestion(q) {
  const s = q.suggere;
  if (!s) return tp('okane.payerAide');
  return tp(s.reprendre ? 'okane.reprendre' : 'okane.donner', { 円: yen(s.v) });
}

function toucherPiece(q, id) {
  if (q.resolu || courante() !== q) return;
  const sur = q.plateau.includes(id);
  // La pièce glisse du porte-monnaie au plateau (ou l'inverse).
  q.flip = new Map([...document.querySelectorAll('.okane-piece[data-id]')].map((el) => [el.dataset.id, el.getBoundingClientRect()]));
  q.plateau = sur ? q.plateau.filter((x) => x !== id) : [...q.plateau, id];
  q.suggere = null;
  const t = total(surPlateau(q));
  rendreQuestion();
  if (t === q.prix) {
    repondre('paye');
    return;
  }
  if (t > q.prix) {
    q.indices = true;
    noterFaute(q);
    conseiller(q, tp('okane.trop', { 円: yen(t), 値: yen(q.prix) }));
    return;
  }
  parler([yen(t)]);
}

/* ----- Dessin ----- */

// Le plus grand diamètre (celui de 500 円) pour que les pièces (le billet compte double) tiennent en W × H,
// sur 1 à 3 rangées ; hEtiq : la place d'une étiquette sous chaque pièce.
function diametre(liste, W, H, { max = 110, hEtiq = 0, rangees = 3 } = {}) {
  const unites = liste.reduce((s, p) => s + (p.v === 1000 ? 2 : 1), 0) || 1;
  let meilleur = 16;
  for (let r = 1; r <= rangees; r++) {
    const parRangee = Math.ceil(unites / r);
    const d = Math.min(max, (W - 8) / (parRangee * 1.12 + 0.3), (H - 6) / r - hEtiq - 8);
    if (d > meilleur) meilleur = d;
  }
  return Math.floor(meilleur);
}

// Tout doit tenir dans l'établi : on rapetisse les pièces (--d) tant que ça dépasse.
function depasse(scene, W, H) {
  const r = [...scene.children].filter((c) => !c.hidden).map((c) => c.getBoundingClientRect());
  if (!r.length) return false;
  const haut = Math.min(...r.map((b) => b.top));
  const bas = Math.max(...r.map((b) => b.bottom));
  // En largeur, seules les pièces comptent (les zones rapetissent avec --d ; le reste a sa propre taille).
  return bas - haut > H - 2 || [...scene.querySelectorAll('.okane-zone')].some((z) => z.getBoundingClientRect().width > W + 1);
}
function ajuster(scene, W, H, d) {
  let x = Math.max(16, Math.floor(d));
  scene.style.setProperty('--d', `${x}px`);
  while (x > 16 && depasse(scene, W, H)) {
    x -= 2;
    scene.style.setProperty('--d', `${x}px`);
  }
}

// Les pièces (en vrac, ou rangées par valeur) ; compte : les totaux dessous ; groupesVus : « 3まい » au-dessus.
function zonePieces(q, liste, { trie, compte, groupesVus, tactile } = {}) {
  const zone = document.createElement('div');
  zone.className = `okane-zone${trie ? ' trie' : ' vrac'}`;
  if (trie) {
    // Rangées par valeur : le total qui grandit sous chaque pièce, dans l'ordre où on les compte.
    const tries = parValeur(liste);
    let somme = 0;
    const cumul = new Map(tries.map((p) => { somme += p.v; return [p.id, somme]; }));
    groupes(liste).forEach(([v, n]) => {
      const g = document.createElement('div');
      g.className = 'okane-groupe';
      if (groupesVus) {
        const etiq = document.createElement('span');
        etiq.className = 'okane-nb';
        etiq.textContent = `${n}まい`;
        g.append(etiq);
      }
      const rang = document.createElement('div');
      rang.className = 'okane-rang';
      tries.filter((p) => p.v === v).forEach((p) => rang.append(elementPiece(q, p, { cumul: cumul.get(p.id), compte, tactile })));
      g.append(rang);
      zone.append(g);
    });
  } else {
    zone.style.setProperty('--cols', String(liste[0]?.cols || 5));
    // Seules les rangées où il reste des pièces (la zone rapetisse à mesure qu'on range).
    const rangees = [...new Set(liste.map((p) => Math.floor(p.c / (p.cols || 5))))].sort((a, b) => a - b);
    liste.forEach((p) => {
      const el = elementPiece(q, p, { tactile });
      const cols = p.cols || 5;
      el.style.gridColumn = String((p.c % cols) + 1);
      el.style.gridRow = String(rangees.indexOf(Math.floor(p.c / cols)) + 1);
      el.style.setProperty('--r', `${p.r}deg`);
      zone.append(el);
    });
  }
  return zone;
}

// En vrac (いくら？, たりる？) : l'élève range lui-même. On touche une pièce, elle glisse dans la rangée de sa
// valeur (les rangées vont toujours du plus grand au plus petit, quel que soit l'ordre des touches) ; quand
// tout est rangé, « ぜんぶ ならんだね。 大きい おかねから かぞえよう。 ».
function zonesARanger(q, { compte } = {}) {
  const bloc = document.createElement('div');
  bloc.className = 'okane-tri';
  const ranges = q.pieces.filter((p) => p.range);
  const restent = q.pieces.filter((p) => !p.range);
  const boite = zonePieces(q, ranges, { trie: true, compte });
  boite.classList.add('okane-rangees');
  if (!ranges.length) {
    const aide = document.createElement('span');
    aide.className = 'okane-indice';
    aide.innerHTML = html(tp('okane.toucher'));
    boite.append(aide);
  }
  const vrac = zonePieces(q, restent, { tactile: !q.resolu });
  vrac.querySelectorAll('button.okane-piece').forEach((el) => {
    const p = restent.find((x) => x.id === el.dataset.id);
    el.setAttribute('aria-label', `${p.v}えん`);
    activable(el, () => rangerPiece(q, p.id));
  });
  bloc.append(boite, vrac);
  return bloc;
}

function rangerPiece(q, id) {
  if (q.resolu || q.trie || courante() !== q) return;
  const p = q.pieces.find((x) => x.id === id);
  if (!p || p.range) return;
  q.flip = new Map([...document.querySelectorAll('.okane-piece[data-id]')].map((el) => [el.dataset.id, el.getBoundingClientRect()]));
  p.range = true;
  const fini = q.pieces.every((x) => x.range);
  if (fini) {
    q.trie = true;
    q.pieces = parValeur(q.pieces);
  }
  rendreQuestion();
  if (fini) conseiller(q, tp('okane.ranges'));
  else parler([yen(p.v)]);
}

function elementPiece(q, p, { cumul, compte, tactile } = {}) {
  const el = document.createElement(tactile ? 'button' : 'span');
  if (tactile) el.type = 'button';
  el.className = `okane-piece${p.v === 1000 ? ' billet' : ''}${compte ? ' comptee' : ''}`;
  el.dataset.id = p.id;
  el.innerHTML = svgPiece(p.v);
  if (cumul !== undefined) {
    const b = document.createElement('b');
    b.className = 'okane-cumul';
    b.textContent = String(cumul);
    el.append(b);
  }
  return el;
}

// Les pièces qui ont changé de place glissent depuis l'ancienne (rangement de la 1re aide).
function glisser(q, zone) {
  const avant = q.flip;
  q.flip = null;
  if (!avant || animationsReduites()) return;
  zone.querySelectorAll('.okane-piece[data-id]').forEach((el) => {
    const a = avant.get(el.dataset.id);
    if (!a) return;
    const b = el.getBoundingClientRect();
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${(a.width / b.width).toFixed(3)})` }, { transform: 'none' }], { duration: q.type === 'payer' ? 350 : 900, easing: 'ease-in-out' });
  });
}

const etiquettePrix = (x) => `<span class="okane-prix">${nombreUnite(x, 'yen')}</span>`;
function carteArticle(a, prix, classe = '') {
  const el = document.createElement('div');
  el.className = `okane-article ${classe}`;
  el.innerHTML = `<span class="okane-emoji">${dessinObjet(a.e)}</span><span class="okane-nom">${html([a.nom])}</span>${etiquettePrix(prix)}`;
  return el;
}

// Les réponses, en grands boutons sous l'établi : posées AVANT qu'on mesure la place de l'établi (session.js).
export function remplirChoixOkane(q) {
  const choix = $('choix-mots');
  choix.replaceChildren();
  choix.hidden = q.type !== 'ikura' && q.type !== 'tariru';
  const liste = q.type === 'ikura'
    ? q.options.map((v) => [v, `<span class="montant">${nombreUnite(v, 'yen')}</span>`, `${v}えん`])
    : q.type === 'tariru' ? [['tariru', html(tp('okane.btnTariru')), 'たりる'], ['tarinai', html(tp('okane.btnTarinai')), 'たりない']] : [];
  liste.forEach(([index, contenu, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.innerHTML = contenu;
    cible(b, index, label);
    choix.append(b);
  });
}

export function rendreOkaneQ(q, scene, W, H) {
  scene.classList.add('okane', `okane-q-${q.type}`);
  if (q.type === 'ikura') rendreIkura(q, scene, W, H);
  else if (q.type === 'prix') rendrePrix(q, scene, W, H);
  else if (q.type === 'tariru') rendreTariru(q, scene, W, H);
  else rendrePayer(q, scene, W, H);
}

function rendreIkura(q, scene, W, H) {
  const m = q.okane || {};
  const fini = q.preuve || q.resolu;
  const trie = q.trie || fini;
  const compte = m.compte || fini;
  const groupesVus = m.groupes || fini;
  const zone = trie ? zonePieces(q, q.pieces, { trie, compte, groupesVus }) : zonesARanger(q, { compte });
  if (m.compteVu || fini) zone.classList.add('avec-cumul');
  scene.append(zone);
  if (m.total || fini) scene.append(totalVu(q.valeur));
  const cols = q.pieces[0]?.cols || 5;
  const d = trie
    ? diametre(q.pieces, W, H - (m.total || fini ? 52 : 0), { hEtiq: (m.compteVu || fini ? 28 : 0) + (groupesVus ? 26 : 0) })
    : Math.min(110, (W - 12) / (cols * 1.1), (H - 8) / 3.4);
  ajuster(scene, W, H, d);
  glisser(q, scene);
}

// « ぜんぶで 132円 » sous les pièces.
function totalVu(x) {
  const el = document.createElement('div');
  el.className = 'okane-total';
  el.innerHTML = html(tp('okane.ecritTotal', { 円: yen(x) }));
  return el;
}

function rendrePrix(q, scene, W, H) {
  const rangee = document.createElement('div');
  rangee.className = 'okane-rangee';
  const chiffres = etapeChiffres(q);
  const hCarte = Math.max(100, Math.min(260, chiffres ? H * 0.4 : H - 8));
  q.valeurs.forEach((v, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'okane-article choix-prix';
    b.style.setProperty('--h', `${hCarte}px`);
    const a = q.articles[k];
    b.innerHTML = `<span class="okane-emoji">${dessinObjet(a.e)}</span><span class="okane-nom">${html([a.nom])}</span>${etiquettePrix(v)}`;
    cible(b, k, `${a.nom} ${v}えん`);
    rangee.append(b);
  });
  scene.append(rangee);
  if (chiffres) scene.append(tableauChiffres(q, scene, rangee, W, H, 'yen'));
}

function rendreTariru(q, scene, W, H) {
  const m = q.okane || {};
  const fini = q.preuve || q.resolu;
  const etroit = W < 520;
  const haut = document.createElement('div');
  haut.className = `okane-haut${etroit ? ' etroit' : ''}`;
  // Le porte-monnaie (ce qu'on a) et la chose à acheter, côte à côte (l'un sous l'autre sur un téléphone).
  const saifu = document.createElement('div');
  saifu.className = 'okane-saifu';
  const titre = document.createElement('span');
  titre.className = 'okane-titre';
  titre.innerHTML = html(tp('okane.motteiru'));
  const trie = q.trie || fini;
  // Avec les barres (2e aide, réponse), le total est sur la barre : plus besoin des nombres sous les pièces.
  const barres = m.barres || fini;
  const zone = trie ? zonePieces(q, q.pieces, { trie, compte: (m.compte || fini) && !barres }) : zonesARanger(q);
  if (m.compteVu && !barres) zone.classList.add('avec-cumul');
  saifu.append(titre, zone);
  // Avec les barres, le total est écrit sur la barre « もって いる ».
  if ((m.total || fini) && !(m.barres || fini)) saifu.append(totalVu(q.valeur));
  const article = carteArticle(q.article, q.prix, 'okane-a-acheter');
  haut.append(saifu, article);
  scene.append(haut);
  if (m.barres || fini) scene.append(barresTariru(q, W));
  const wSaifu = etroit ? W - 20 : W * 0.6;
  const hSaifu = H - (etroit ? 70 : 0) - (m.barres || fini ? 70 : 0) - 40;
  const cols = q.pieces[0]?.cols || 5;
  const d = trie ? diametre(q.pieces, wSaifu, hSaifu, { hEtiq: m.compteVu && !barres ? 28 : 0 }) : Math.min(100, (wSaifu - 12) / (cols * 1.1), (hSaifu - 8) / 3.4);
  ajuster(scene, W, H, d);
  // Petit écran, avec les barres : la chose à acheter s'efface (son prix est sur la barre « ねだん »).
  if ((m.barres || fini) && etroit && depasse(scene, W, H)) {
    article.hidden = true;
    ajuster(scene, W, H, d);
  }
  glisser(q, scene);
}

// Deux barres à la même échelle : l'argent qu'on a, et le prix.
function barresTariru(q, W) {
  const el = document.createElement('div');
  el.className = 'okane-barres';
  const max = Math.max(q.valeur, q.prix);
  const larg = Math.max(70, Math.min(420, W - 200));
  [[tp('okane.barreAvoir'), q.valeur, 'avoir'], [tp('okane.barrePrix'), q.prix, 'prix']].forEach(([nom, x, classe]) => {
    const ligne = document.createElement('div');
    ligne.className = `okane-barre ${classe}`;
    ligne.innerHTML = `<span class="okane-barre-nom">${html(nom)}</span><span class="okane-barre-fond" style="width:${larg}px">`
      + `<i style="width:${Math.max(4, (x / max) * larg)}px"></i></span><b>${nombreUnite(x, 'yen')}</b>`;
    el.append(ligne);
  });
  return el;
}

function rendrePayer(q, scene, W, H) {
  const fini = q.resolu;
  const sur = surPlateau(q);
  const t = total(sur);
  scene.append(carteArticle(q.article, q.prix, 'okane-ligne'));
  // Le plateau (ce qu'on a donné, et combien) puis le porte-monnaie : on touche une pièce pour la donner ou la reprendre.
  const plateau = document.createElement('div');
  plateau.className = `okane-plateau${fini ? ' juste' : ''}${t > q.prix ? ' trop' : ''}`;
  const titreP = document.createElement('span');
  titreP.className = 'okane-titre';
  titreP.innerHTML = html(tp('okane.plateau', { 円: yen(t) }));
  const zoneP = document.createElement('div');
  zoneP.className = 'okane-zone trie okane-pose';
  parValeur(sur).forEach((p) => zoneP.append(piecePayer(q, p)));
  plateau.append(titreP, zoneP);
  const saifu = document.createElement('div');
  saifu.className = 'okane-porte';
  const titreS = document.createElement('span');
  titreS.className = 'okane-titre';
  titreS.innerHTML = html(tp('okane.saifu'));
  const zoneS = document.createElement('div');
  zoneS.className = 'okane-zone trie';
  dansPorteMonnaie(q).forEach((p) => zoneS.append(piecePayer(q, p)));
  saifu.append(titreS, zoneS);
  scene.append(plateau, saifu);
  ajuster(scene, W, H, diametre(q.portefeuille, W - 24, (H - 110) * 0.55, { max: 96, rangees: 3 }));
  glisser(q, scene);
}

function piecePayer(q, p) {
  const el = elementPiece(q, p, { tactile: !q.resolu });
  el.setAttribute('aria-label', `${p.v}えん`);
  if (q.suggere && q.suggere.id === p.id) el.classList.add('suggeree');
  if (!q.resolu) activable(el, () => toucherPiece(q, p.id));
  return el;
}
