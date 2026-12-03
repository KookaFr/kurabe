/* ======================================================================
   La différence (un pont vers la ひきざん) :
   54 ちがいは なん cm？ deux objets alignés à gauche, leur longueur écrite (12 cm, 7 cm). Aides, la voix collée
                       à l'image : 1re, un trait au bout du plus court, puis « はみだした ところが ちがい » (la partie
                       qui dépasse s'entoure) ; 2e, les cm qui dépassent s'allument un à un (1, 2, 3…), puis
                       « 12 − 7 ＝ 5。 ちがいは 5 cm。 ».
   55 あと なん円？     l'argent qu'on a (120円) et le prix (150円). Aides : 1re, on complète avec des pièces jusqu'au
                       prix, en comptant (130、 140、 150 : « 10円が 3まいで 30円 ») ; 2e, deux barres, la partie
                       qui manque, et « 150 − 120 ＝ 30 ».
   Pièges proposés : la plus grande longueur (ou le prix) au lieu de la différence, et ±1 (±10 円).
   ====================================================================== */

import { couleurs, objetDessine, SORTES } from '../dessins.js';
import { dessinObjet } from '../objets.js';
import { $, choisir, entier, melanger } from '../outils.js';
import { reglages } from '../reglages.js';
import { tp } from '../textes-perso.js';
import {
  html, htmlMots, nombreUnite, segCm, segU, V, yomiNombre,
} from '../texte.js';
import { cible } from './mv.js';
import { articlePour, svgPiece } from './okane.js';

/* ----- Les questions ----- */

const choixDe = (bonne, pieges, pas) => {
  const faux = [];
  [...pieges, bonne + pas, bonne - pas, bonne + 2 * pas].forEach((x) => {
    if (faux.length < 2 && x > 0 && x !== bonne && !faux.includes(x)) faux.push(x);
  });
  return melanger([bonne, ...faux]);
};

export function genererEcart(niveau, derniere, i, n) {
  const etage = derniere ? 0 : i < Math.ceil(n / 3) ? 0 : i < Math.ceil((2 * n) / 3) ? 1 : 2;
  const base = { niveau, essais: new Set(), resolu: false, indices: false, aide: 0, aideMax: 2 };
  if (niveau === 54) {
    const [lMin, lMax, dMin, dMax] = etage === 0 ? [6, 12, 2, 6] : etage === 1 ? [10, 20, 3, 10] : [14, 30, 6, 15];
    const L = entier(lMin, lMax);
    const d = entier(dMin, Math.min(dMax, L - 2));
    const S = L - d;
    const sorte = choisir(Object.keys(SORTES));
    const [c1, c2] = couleurs(2);
    const objets = melanger([objetDessine(sorte, L, c1), objetDessine(sorte, S, c2)]);
    // Le piège : répondre la plus grande longueur (12 au lieu de 5).
    return { ...base, type: 'ecart', objets, L, S, bonne: d, options: choixDe(d, [L], 1) };
  }
  // 55 : あと なん円？ (le prix et l'argent qu'on a sont des dizaines ; la différence aussi).
  const [xMin, xMax, dMin, dMax] = etage === 0 ? [2, 8, 1, 5] : etage === 1 ? [10, 30, 2, 9] : [10, 40, 10, 25];
  const X = entier(xMin, xMax) * 10;
  const d = entier(dMin, dMax) * 10;
  const Y = X + d;
  const pieces = [];
  let reste = X;
  [500, 100, 50, 10].forEach((v) => { while (reste >= v) { pieces.push(v); reste -= v; } });
  return {
    ...base, theme: 'okane', type: 'manque', avoir: X, prix: Y, pieces, article: articlePour(Y), bonne: d,
    options: choixDe(d, [Y], 10),
  };
}

/* ----- Phrases ----- */

export function consigneEcart(q) {
  if (q.type === 'ecart') return ['ちがいは ', segU('なん', 'cm'), '？'];
  return tp('manque.question', { もの: q.article.nom, 値: segU(q.prix, 'yen'), 円: segU(q.avoir, 'yen'), なん: segU('なん', 'yen') });
}
export const rappelEcart = (q) => tp(q.type === 'ecart' ? 'ecart.rappel' : 'manque.rappel');

export function explicationEcart(q) {
  if (q.type === 'ecart') {
    return [segCm(q.L), 'と ', segCm(q.S), '。 ', `${q.L} − ${q.S} ＝ ${q.bonne}`, '。 ', ...tp('ecart.fin', { 差: segCm(q.bonne) })];
  }
  return [segU(q.prix, 'yen'), ' − ', segU(q.avoir, 'yen'), ' ＝ ', segU(q.bonne, 'yen'), '。 ', ...tp('manque.fin', { 差: segU(q.bonne, 'yen') })];
}
export const messageEcart = (q) => tp(q.type === 'ecart' ? 'ecart.encore' : 'manque.encore');
export const presqueEcart = (q, r) => typeof r === 'number' && Math.abs(r - q.bonne) <= (q.type === 'ecart' ? 1 : 10);
// Le piège reconnu (pour le suivi) : la plus grande longueur, ou le prix, au lieu de la différence.
export const piegeEcart = (q, r) => ((q.type === 'ecart' && r === q.L) || (q.type === 'manque' && r === q.prix) ? 'grand' : '');

/* ----- Aides : la voix et l'image ensemble (session.derouler) ----- */

const vitesse = () => 0.9 / (Number(reglages.vitesse) || 0.9);
const compte = (valeurs) => V(valeurs.length > 3 ? `${valeurs[0]}、 ${valeurs[1]} … ${valeurs[valeurs.length - 1]}` : valeurs.join('、 '),
  valeurs.map(yomiNombre).join('、 '));
const tempsDe = (n) => Math.max(600, yomiNombre(n).replace(/\s/g, '').length * 150 + 160) * vitesse();
// Les pièces qui complètent jusqu'au prix (les plus grandes d'abord) et les totaux successifs.
const complement = (q) => {
  const p = [];
  let r = q.bonne;
  [100, 50, 10].forEach((v) => { while (r >= v) { p.push(v); r -= v; } });
  let s = q.avoir;
  return p.map((v) => { s += v; return { v, s }; });
};

export function etapesEcart(q) {
  if (q.type === 'ecart') {
    if (q.aide === 1) {
      return [
        { dire: tp('ecart.bout', { 短: segCm(q.S) }), faire: 'bout', nouveau: true },
        { dire: tp('ecart.depasse'), faire: 'depasse' },
      ];
    }
    const t = Array.from({ length: q.bonne }, (_, k) => k + 1);
    return [
      { dire: tp('ecart.compter'), faire: 'cases', nouveau: true },
      { dire: [compte(t), '。 '], faire: 'compter', duree: t.reduce((s, x) => s + tempsDe(x), 0) + 300, nouveau: true },
      { dire: [`${q.L} − ${q.S} ＝ ${q.bonne}`, '。 ', ...tp('ecart.fin', { 差: segCm(q.bonne) })], faire: 'total' },
    ];
  }
  if (q.aide === 1) {
    const c = complement(q);
    return [
      { dire: tp('manque.debut', { 円: segU(q.avoir, 'yen'), 値: segU(q.prix, 'yen') }), faire: 'debut', nouveau: true },
      { dire: [compte(c.map((x) => x.s)), '。 '], faire: 'compter', duree: c.reduce((s, x) => s + tempsDe(x.s), 0) + 300, nouveau: true },
      { dire: tp('manque.total', { 差: segU(q.bonne, 'yen') }), faire: 'total' },
    ];
  }
  return [{ dire: [segU(q.prix, 'yen'), ' − ', segU(q.avoir, 'yen'), ' ＝ ', segU(q.bonne, 'yen'), '。'], faire: 'barres', nouveau: true }];
}

// Le geste de chaque étape ; renvoie true s'il faut redessiner.
export function faireEcart(q, e) {
  const m = (q.ecart ||= {});
  if (e.faire === 'compter') {
    m.compte = true;
    const els = [...document.querySelectorAll('.ecart-zone .ecart-case, .ecart-zone .ecart-ajout')];
    let t = 0;
    els.forEach((el, k) => {
      setTimeout(() => el.classList.add('vu'), t);
      t += q.type === 'ecart' ? tempsDe(k + 1) : tempsDe(complement(q)[k]?.s || 0);
    });
    return false;
  }
  m[e.faire] = true;
  return true;
}

/* ----- Dessin ----- */

// Les réponses (3 nombres), sous l'établi : posées avant qu'on mesure la place.
export function remplirChoixEcart(q) {
  const choix = $('choix-mots');
  choix.hidden = false;
  choix.replaceChildren();
  const u = q.type === 'ecart' ? 'cm' : 'yen';
  q.options.forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    // Le nombre et son unité ensemble (le bouton espace ses éléments : « 10 えん » se serait décollé).
    b.innerHTML = `<span class="montant">${nombreUnite(v, u)}</span>`;
    cible(b, v, `${v}${u === 'cm' ? 'センチ' : 'えん'}`);
    choix.append(b);
  });
}

export function rendreEcart(q, etabli) {
  etabli.classList.add('scene-ecart');
  const st = getComputedStyle(etabli);
  const W = etabli.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
  const H = etabli.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
  const zone = document.createElement('div');
  zone.className = `ecart-zone ecart-${q.type}`;
  etabli.append(zone);
  if (q.type === 'ecart') rendreLongueurs(q, zone, W, H);
  else rendreManque(q, zone, W, H);
}

const fini = (q) => q.resolu || q.preuve;
const egalite = (texte) => {
  const el = document.createElement('div');
  el.className = 'ecart-egalite';
  // (htmlMots : une égalité trop longue passe à la ligne entre deux termes, jamais au milieu de « 210円 ».)
  el.innerHTML = htmlMots(texte);
  return el;
};

// Deux objets alignés à gauche sur un quadrillage d'1 cm ; le trait au bout du court, la partie qui dépasse.
function rendreLongueurs(q, zone, W, H) {
  const m = q.ecart || {};
  const vu = (k) => m[k] || fini(q);
  const etiq = 70;
  const ppc = Math.max(6, Math.min(48, (W - etiq - 24) / q.L));
  // Les deux lignes, l'égalité (à la fin) et les marges tiennent dans l'établi.
  const hLigne = Math.max(30, Math.min(86, (H - (vu('total') ? 84 : 40)) / 2));
  const hObjet = Math.round(Math.min(hLigne - 14, SORTES[q.objets[0].sorte].hauteur * (hLigne > 70 ? 1.4 : 1)));
  zone.style.setProperty('--ppc', `${ppc}px`);
  zone.style.setProperty('--etiq', `${etiq}px`);
  const piste = document.createElement('div');
  piste.className = 'ecart-piste';
  piste.style.width = `${etiq + q.L * ppc + 4}px`;
  q.objets.forEach((o) => {
    const ligne = document.createElement('div');
    ligne.className = 'ecart-ligne';
    ligne.style.height = `${hLigne}px`;
    const nom = document.createElement('span');
    nom.className = 'ecart-longueur';
    nom.innerHTML = nombreUnite(o.cm, 'cm');
    const obj = document.createElement('span');
    obj.className = 'ecart-objet';
    obj.innerHTML = SORTES[o.sorte].dessin(Math.round(o.cm * ppc), `var(--o${o.couleur})`, hObjet);
    ligne.append(nom, obj);
    // Sur la ligne du plus long : la partie qui dépasse, et ses cm (comptés à la 2e aide).
    if (o.cm === q.L && vu('depasse')) {
      const dep = document.createElement('span');
      // Les numéros et « 5 cm » vont du côté de l'autre ligne (vide à cet endroit : le court s'arrête avant).
      const enHaut = q.objets[0].cm === q.L;
      dep.className = `ecart-depasse ${enHaut ? 'vers-bas' : 'vers-haut'}${m.depasse && !fini(q) ? ' arrive' : ''}`;
      dep.style.left = `${etiq + q.S * ppc}px`;
      dep.style.width = `${q.bonne * ppc}px`;
      if (vu('cases')) {
        for (let k = 0; k < q.bonne; k++) {
          const c = document.createElement('i');
          c.className = `ecart-case${m.compte || fini(q) ? ' vu' : ''}`;
          c.style.width = `${ppc}px`;
          c.innerHTML = `<b>${k + 1}</b>`;
          dep.append(c);
        }
      }
      if (vu('total')) {
        const t = document.createElement('span');
        t.className = 'ecart-etiq';
        t.innerHTML = nombreUnite(q.bonne, 'cm');
        dep.append(t);
      }
      ligne.append(dep);
    }
    piste.append(ligne);
  });
  // Le trait au bout du plus court, sur les deux lignes.
  if (vu('bout')) {
    const trait = document.createElement('span');
    trait.className = `ecart-trait${m.bout && !fini(q) && !m.depasse ? ' arrive' : ''}`;
    trait.style.left = `${etiq + q.S * ppc}px`;
    piste.append(trait);
  }
  zone.append(piste);
  if (vu('total')) zone.append(egalite([segCm(q.L), ' − ', segCm(q.S), ' ＝ ', segCm(q.bonne)]));
}

// L'argent qu'on a, la chose et son prix ; on complète avec des pièces (1re aide), puis les barres (2e).
function rendreManque(q, zone, W, H) {
  const m = q.ecart || {};
  const vu = (k) => m[k] || fini(q);
  const d = Math.round(Math.max(30, Math.min(70, W / 9, (H - 190) / 2.2)));
  zone.style.setProperty('--d', `${d}px`);
  const article = document.createElement('div');
  article.className = 'okane-article okane-ligne';
  article.innerHTML = `<span class="okane-emoji">${dessinObjet(q.article.e)}</span><span class="okane-nom">${html([q.article.nom])}</span>`
    + `<span class="okane-prix">${nombreUnite(q.prix, 'yen')}</span>`;
  const saifu = document.createElement('div');
  saifu.className = 'ecart-saifu';
  const titre = document.createElement('span');
  titre.className = 'okane-titre';
  titre.innerHTML = html(tp('okane.motteiru'));
  const rang = document.createElement('div');
  rang.className = 'ecart-pieces';
  q.pieces.forEach((v) => {
    const p = document.createElement('span');
    p.className = 'okane-piece';
    p.innerHTML = svgPiece(v);
    rang.append(p);
  });
  const total = document.createElement('span');
  total.className = 'ecart-avoir';
  total.innerHTML = nombreUnite(q.avoir, 'yen');
  rang.append(total);
  // Ce qu'on ajoute pour arriver au prix : des pièces en pointillé, le total qui grandit dessous.
  if (vu('debut')) {
    const plus = document.createElement('span');
    plus.className = 'ecart-plus';
    plus.textContent = '＋';
    rang.append(plus);
    complement(q).forEach((x) => {
      const p = document.createElement('span');
      p.className = `ecart-ajout${m.compte || fini(q) ? ' vu' : ''}`;
      p.innerHTML = `${svgPiece(x.v)}<b>${x.s}</b>`;
      rang.append(p);
    });
  }
  saifu.append(titre, rang);
  zone.append(article, saifu);
  if (vu('total') && !vu('barres')) zone.append(egalite([...tp('manque.total', { 差: segU(q.bonne, 'yen') })]));
  if (vu('barres')) {
    const larg = Math.max(80, Math.min(420, W - 215));
    const barres = document.createElement('div');
    barres.className = 'okane-barres';
    [[tp('okane.barrePrix'), q.prix, 'prix'], [tp('okane.barreAvoir'), q.avoir, 'avoir']].forEach(([nom, x, classe]) => {
      const ligne = document.createElement('div');
      ligne.className = `okane-barre ${classe}`;
      const manque = classe === 'avoir' ? `<i class="manque" style="width:${(q.bonne / q.prix) * larg}px"></i>` : '';
      ligne.innerHTML = `<span class="okane-barre-nom">${html(nom)}</span><span class="okane-barre-fond" style="width:${larg}px">`
        + `<i style="width:${Math.max(4, (x / q.prix) * larg)}px"></i>${manque}</span><b>${nombreUnite(x, 'yen')}</b>`;
      barres.append(ligne);
    });
    zone.append(barres, egalite([segU(q.prix, 'yen'), ' − ', segU(q.avoir, 'yen'), ' ＝ ', segU(q.bonne, 'yen')]));
  }
  // Tout tient : les pièces rapetissent ; s'il le faut, la chose s'efface (son prix est écrit sur la barre ねだん).
  const depasse = () => {
    const r = [...zone.children].filter((x) => !x.hidden).map((x) => x.getBoundingClientRect());
    return Math.max(...r.map((x) => x.bottom)) - Math.min(...r.map((x) => x.top)) > H - 2 || r.some((x) => x.width > W + 1);
  };
  let x = d;
  while (x > 18 && depasse()) {
    x -= 2;
    zone.style.setProperty('--d', `${x}px`);
  }
  if (depasse() && vu('barres')) {
    article.hidden = true;
    while (x < d && !depasse()) { x += 2; zone.style.setProperty('--d', `${x}px`); }
    if (depasse()) zone.style.setProperty('--d', `${x - 2}px`);
    // Très petit écran, à la fin : les barres et l'égalité suffisent (elles écrivent les deux sommes).
    if (depasse()) saifu.hidden = true;
  }
}
