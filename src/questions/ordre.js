/* ======================================================================
   ならべよう : ranger 3 ou 4 choses dans l'ordre (activités 51 ながさ, 52 かず, 53 おかね).
   On sait déjà trouver « le plus long parmi trois » ; ranger, c'est recommencer avec ce qui reste :
   « いちばん みじかいのは どれ？ », puis « のこりで いちばん みじかいのは どれ？ »… Chaque chose touchée
   dans l'ordre glisse dans la rangée numérotée (1, 2, 3, 4) ; la dernière s'y range toute seule.
   Une erreur (ou わからない) : 1re aide, les objets s'alignent à gauche et leurs bouts sont marqués
   (longueurs), ou les nombres se placent sur une droite (かず, おかね : plus à gauche ＝ plus petit) ;
   2e aide, la bonne chose s'allume. À la fin : l'escalier des longueurs avec les cm, ou 5 ＜ 8 ＜ 12.
   ====================================================================== */

import { couleurs, objetDessine, SORTES } from '../dessins.js';
import { dessinObjet } from '../objets.js';
import { animationsReduites } from '../ecrans.js';
import { $, aleatoire, choisir, entier, melanger } from '../outils.js';
import { reglages } from '../reglages.js';
import { tp } from '../textes-perso.js';
import {
  CHIISA, html, MIJIKA, NAGA, nombreUnite, nombreYomi, OOKI, segCm, segU, uniteHtml,
} from '../texte.js';
import { cible } from './mv.js';
import { articlePour } from './okane.js';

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
    niveau, essais: new Set(), resolu: false, indices: false, type: 'ordre', sens, ordre: [], aide: 0, aideMax: 2, bonne: null,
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
  // L'aide qui montre la bonne chose ne passe pas à la suivante (l'alignement, lui, reste).
  q.aide = Math.min(q.aide, 1);
}
// Réponse montrée : tout ce qui reste se range dans l'ordre.
export function completerOrdre(q) {
  restants(q).forEach((x) => q.ordre.push(x.id));
}
export const avancerAideOrdre = (q) => { q.aide = Math.min(q.aideMax, q.aide + 1); };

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
  if (q.resolu || !q.ordre.length) return [...tp('ordre.debut', vars), ...(q.resolu ? [] : tp('ordre.premier', vars))];
  return tp('ordre.suivant', vars);
}
export const rappelOrdre = (q) => tp('ordre.rappel', { 形: mot(q) });

export function explicationOrdre(q) {
  const segs = [...mot(q), ' じゅんに、 '];
  tries(q).forEach((x, k) => segs.push(...valeurSeg(q, x), k < q.items.length - 1 ? '、 ' : '。 '));
  if (!q.theme) segs.push('だんだん ', ...(q.sens === 'plus' ? [NAGA, 'く'] : [MIJIKA, 'く']), ' なるね。');
  return segs;
}
// Ce que dit la voix quand une chose est rangée : « 5 cm。 のこりで いちばん みじかいのは どれ？ ».
export const ditPlace = (q, id) => valeurSeg(q, q.items.find((x) => x.id === id));

export function messageOrdre(q) {
  const vars = { 形: mot(q) };
  if (q.aide >= 2) return tp('ordre.montre', vars);
  if (!q.theme) return tp('ordre.aligne', vars);
  return tp(q.sens === 'plus' ? 'ordre.droite' : 'ordre.droiteInverse', vars);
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
const suivante = (q) => (q.aide >= 2 && !fini(q) ? prochainOrdre(q) : null);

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

// Nombres et prix : les cases numérotées (avec « ちいさい → おおきい ») en haut, les cartes qui restent en bas ;
// à la 1re aide, une droite où chaque nombre qui reste est placé.
function rendreCartes(q, zone, W, H) {
  const n = q.items.length;
  const okane = q.theme === 'okane';
  const reste = fini(q) ? [] : q.items.filter((x) => !q.ordre.includes(x.id));
  const droite = q.aide >= 1 && reste.length > 0;
  const c = Math.floor(Math.max(54, Math.min(150, (W - 12 - (n - 1) * 24) / n, (H - 70 - (droite ? 80 : 0)) / (okane ? 2.9 : 2.5))));
  zone.style.setProperty('--c', `${c}px`);
  const carte = (x, bouton) => {
    const el = document.createElement(bouton ? 'button' : 'div');
    if (bouton) el.type = 'button';
    el.className = 'ordre-carte';
    el.dataset.id = x.id;
    el.innerHTML = okane
      ? `<span class="ordre-emoji">${dessinObjet(x.article.e)}</span><span class="ordre-nom">${html([x.article.nom])}</span><span class="okane-prix">${x.v}<span class="u">${uniteHtml('yen')}</span></span>`
      : nombreYomi(x.v);
    return el;
  };
  // Les cases : 1, 2, 3, 4 ; entre elles « ＜ » (ou « ＞ ») une fois rangées.
  const cases = document.createElement('div');
  cases.className = 'ordre-cases';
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
    if (id) place.append(carte(q.items.find((y) => y.id === id), false));
    else place.innerHTML = `<b class="ordre-num">${k + 1}</b>`;
    cases.append(place);
  }
  const sensMots = document.createElement('div');
  sensMots.className = 'ordre-sens';
  const [debut, fin] = okane ? ['やすい', 'たかい'] : [[CHIISA, 'さい'], [OOKI, 'きい']];
  const gauche = q.sens === 'plus' ? debut : fin;
  const droiteMot = q.sens === 'plus' ? fin : debut;
  sensMots.innerHTML = `<span>${html([gauche].flat())}</span><i aria-hidden="true"></i><span>${html([droiteMot].flat())}</span>`;
  zone.append(cases, sensMots);
  if (!reste.length) {
    ajusterCartes(zone, W, H, c);
    return;
  }
  const pile = document.createElement('div');
  pile.className = 'ordre-pile-cartes';
  const montre = suivante(q);
  reste.forEach((x) => {
    const b = carte(x, true);
    if (montre === x.id) b.classList.add('montree');
    cible(b, x.id, okane ? `${x.article.nom} ${x.v}えん` : String(x.v));
    pile.append(b);
  });
  zone.append(pile);
  if (droite) zone.append(droiteNumerique(q, reste, W));
  ajusterCartes(zone, W, H, c);
}

// Tout doit tenir : les cartes rapetissent (--c) tant que ça dépasse ; petites, les prix n'écrivent plus le nom.
function ajusterCartes(zone, W, H, c) {
  zone.classList.toggle('compacte', c < 86);
  const depasse = () => {
    const r = [...zone.children].map((x) => x.getBoundingClientRect());
    const haut = Math.min(...r.map((b) => b.top));
    const bas = Math.max(...r.map((b) => b.bottom));
    return bas - haut > H - 2 || r.some((b) => b.width > W + 1) || zone.scrollWidth > W + 1;
  };
  // Les prix ont besoin d'un peu de largeur (« 200円 » doit tenir sur la carte).
  const min = zone.classList.contains('ordre-okane') ? 54 : 36;
  let x = c;
  while (x > min && depasse()) {
    x -= 4;
    zone.style.setProperty('--c', `${x}px`);
    zone.classList.toggle('compacte', x < 86);
  }
}

// La droite : un trait tous les 1, 2, 5, 10, 20… (5 à 12 intervalles), du multiple juste en dessous du plus petit
// nombre à celui juste au-dessus du plus grand (0 s'il est proche) ; chaque nombre qui reste y est placé.
function droiteNumerique(q, reste, W) {
  const vals = q.items.map((x) => x.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pas = [1, 2, 5, 10, 20, 50, 100, 200].find((p) => (max - Math.floor(min / p) * p) / p <= 12) || 500;
  let debut = Math.floor(min / pas) * pas;
  if (debut <= 2 * pas) debut = 0;
  const fin = Math.ceil(max / pas) * pas + (max % pas === 0 ? pas : 0);
  const larg = Math.max(200, Math.min(640, W - 30));
  const x = (v) => 12 + ((v - debut) / (fin - debut)) * (larg - 24);
  const tous = (fin - debut) / pas > 7 ? 2 : 1;   // un nombre écrit sur deux quand les traits sont serrés
  let traits = '';
  for (let v = debut, k = 0; v <= fin; v += pas, k++) {
    const ecrit = k % tous === 0;
    traits += `<line x1="${x(v)}" y1="44" x2="${x(v)}" y2="${ecrit ? 56 : 51}"/>`;
    if (ecrit) traits += `<text class="graduation" x="${x(v)}" y="70">${v}</text>`;
  }
  // Les nombres qui restent : un point sur la droite et le nombre au-dessus (décalé s'ils sont trop proches).
  let points = '';
  let precedent = -Infinity;
  let haut = false;
  [...reste].sort((a, b) => a.v - b.v).forEach((it) => {
    const px = x(it.v);
    haut = px - precedent < 34 ? !haut : false;
    precedent = px;
    const y = haut ? 12 : 30;
    points += `<line class="tige" x1="${px}" y1="${y + 4}" x2="${px}" y2="44"/><circle cx="${px}" cy="44" r="5"/>`
      + `<text class="valeur" x="${px}" y="${y}">${it.v}</text>`;
  });
  const el = document.createElement('div');
  el.className = 'ordre-droite';
  el.innerHTML = `<svg viewBox="0 0 ${larg} 76" width="${larg}" height="76" aria-hidden="true"><line class="axe" x1="12" y1="44" x2="${larg - 6}" y2="44"/>`
    + `<path class="axe" d="M${larg - 12} 39l6 5-6 5"/>${traits}${points}</svg>`;
  return el;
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
