/* ======================================================================
   ものさしで はかろう : un objet posé sur une règle ; combien de cm ?
   D'abord l'objet part de 0 (on lit le nombre sous le bout droit), puis le piège : il part de 2, 3…
   (le nombre sous le bout droit n'est plus sa longueur). Trois réponses : la bonne, le nombre lu
   sous le bout droit (piège), et ±1 (compter les traits au lieu des espaces).
   Aides, la voix collée à l'image (comme 1 m ＝ 100 cm) :
   1re : « ひだりの はしは 0。 » (le 0 s'allume) … ou « 0では なくて 3から » et l'objet glisse jusqu'au 0 ;
         puis le nombre sous le bout droit s'allume.
   2e : on compte les cm un à un (les cases s'allument : 1, 2, 3… ), « 1 cmが 7こで 7 cm。 »
   ====================================================================== */

import { couleurs, objetDessine, SORTES } from '../dessins.js';
import { animationsReduites } from '../ecrans.js';
import { $, choisir, entier, melanger } from '../outils.js';
import { reglages } from '../reglages.js';
import { tp } from '../textes-perso.js';
import { NAGA, nombreUnite, nomDe, segCm, segU, V, yomiNombre } from '../texte.js';
import { cible } from './mv.js';

export function genererRegle(niveau, derniere, i, n) {
  // Les premières et la dernière partent de 0 ; les autres, de 1 à 5 (le piège).
  const depuisZero = derniere || i < Math.max(1, Math.floor(n / 3));
  const sorte = choisir(Object.keys(SORTES));
  // Téléphone en portrait : une règle de 10 cm (des nombres assez grands pour être lus) ; sinon 15 cm.
  const bout = window.innerWidth < 480 ? 9 : 14;
  const L = entier(sorte === 'enpitsu' ? 4 : 3, bout - 1);
  const debut = depuisZero ? 0 : entier(1, Math.min(5, bout - L));
  const fin = Math.max(10, Math.ceil((debut + L + 1) / 5) * 5);
  const faux = new Set();
  if (debut) faux.add(debut + L);
  [L + 1, L - 1, L + 2].forEach((x) => { if (faux.size < 2 && x >= 1 && x !== L) faux.add(x); });
  return {
    niveau, essais: new Set(), resolu: false, indices: false,
    type: 'regle',
    objet: objetDessine(sorte, L, couleurs(1)[0]),
    L, debut, fin,
    aligne: false,           // l'objet a glissé jusqu'au 0 (1re aide)
    options: melanger([L, ...faux]),
    bonne: L,
    aide: 0,
    aideMax: 2,
  };
}

const depart = (q) => (q.aligne ? 0 : q.debut);

/* ----- Phrases ----- */

export const consigneRegle = (q) => [nomDe(q.objet), 'の ', NAGA, 'さは ', segU('なん', 'cm'), '？'];

export const rappelRegle = (q) => tp(q.debut && !q.aligne ? 'mono.rappel' : 'mono.rappel0');

export function explicationRegle(q) {
  const d = depart(q);
  if (!d) {
    const avant = q.debut ? ['0に あわせると、 '] : [];
    return [...avant, 'ひだりの はしは 0、 みぎの はしは ', String(q.L), '。 だから ', segCm(q.L), '。'];
  }
  return ['ひだりの はしは ', String(d), '、 みぎの はしは ', String(d + q.L), '。 ', String(d), 'から ', String(d + q.L),
    'まで、 ', segU(1, 'cm'), 'が ', String(q.L), 'こ。 だから ', segCm(q.L), '。'];
}

// Après toutes les aides, une nouvelle erreur.
export const messageRegle = () => tp('mono.encore');

/* ----- Aides : la voix et l'image avancent ensemble (session.derouler) ----- */

// Le rythme du comptage suit la vitesse de la voix (réglage des parents).
const pas = () => 640 * (0.9 / (Number(reglages.vitesse) || 0.9));
const compte = (n) => {
  const v = Array.from({ length: n }, (_, k) => k + 1);
  return V(v.length > 3 ? `${v[0]}、 ${v[1]} … ${v[v.length - 1]}` : v.join('、 '), v.map(yomiNombre).join('、 '));
};

export function etapesRegle(q) {
  if (q.aide >= 2) {
    return [
      { dire: tp('mono.cases'), faire: 'cases', nouveau: true },
      { dire: [compte(q.L), '。 '], faire: 'compter', duree: q.L * pas() + 300, nouveau: true },
      { dire: tp('mono.total', { 数: q.L, 長: segCm(q.L) }), faire: 'total' },
    ];
  }
  if (!q.debut || q.aligne) {
    return [
      { dire: tp('mono.gauche0'), faire: 'gauche', nouveau: true },
      { dire: tp('mono.droite0'), faire: 'droite' },
    ];
  }
  return [
    { dire: tp('mono.gauche', { 数: q.debut }), faire: 'gauche', nouveau: true },
    { dire: tp('mono.glisser'), faire: 'glisser', duree: 1100 },
    { dire: tp('mono.droite'), faire: 'droite' },
  ];
}

// Le geste de chaque étape. Renvoie true s'il faut redessiner (ce qui apparaît s'écrit dans q.mono).
export function faireRegle(q, e) {
  const m = (q.mono ||= {});
  m.frais = e.faire;
  if (e.faire === 'gauche') m.gauche = true;
  if (e.faire === 'droite') m.droite = true;
  if (e.faire === 'cases') m.cases = true;
  if (e.faire === 'total') m.total = true;
  if (e.faire === 'glisser') {
    // L'objet glisse jusqu'au 0 (sans redessiner : la transition se voit).
    q.aligne = true;
    m.gauche = true;
    const zone = document.querySelector('.mono');
    if (!zone) return true;
    const x = Number(zone.dataset.x0);
    zone.querySelectorAll('.mono-glisse').forEach((el) => { el.style.left = `${x + Number(el.dataset.dx || 0)}px`; });
    zone.querySelectorAll('.mono-vise').forEach((el) => el.classList.remove('vise', 'piege'));
    setTimeout(() => {
      const zero = zone.querySelector('.mono-num[data-cm="0"]');
      zero?.classList.add('vise');
    }, animationsReduites() ? 0 : 900);
    return false;
  }
  if (e.faire === 'compter') {
    m.compte = true;
    const p = pas();
    const zone = document.querySelector('.mono');
    const cases = zone ? [...zone.querySelectorAll('.mono-case')] : [];
    cases.forEach((c, k) => setTimeout(() => c.classList.add('pleine'), k * p));
    return false;
  }
  return true;
}

/* ----- Dessin : la règle en bois, l'objet posé dessus, les repères ----- */

// Les trois réponses, en grands boutons sous l'établi (comme 「はかりを よもう」).
export function remplirChoixRegle(q) {
  const choix = $('choix-mots');
  choix.hidden = false;
  choix.replaceChildren();
  q.options.forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.innerHTML = nombreUnite(v, 'cm');
    cible(b, v, `${v}センチ`);
    choix.append(b);
  });
}

export function rendreRegle(q, etabli) {
  etabli.classList.add('scene-regle');
  const st = getComputedStyle(etabli);
  const W = etabli.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
  const H = etabli.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
  const m = q.mono || {};
  const fini = q.resolu || q.preuve;
  const frais = m.frais;
  m.frais = null;

  // Échelle : toute la règle (et un peu de bois de chaque côté) tient dans la largeur.
  const marge = 0.7;
  const ppc = Math.max(12, Math.min(68, (W - 8) / (q.fin + 2 * marge)));
  const largeurRegle = (q.fin + 2 * marge) * ppc;
  const x0 = Math.round((W - largeurRegle) / 2 + marge * ppc);
  const xDe = (c) => x0 + c * ppc;
  // Hauteurs : l'étiquette (« 7 cm ») au-dessus, l'objet, la règle, les numéros du comptage dessous.
  const grand = W >= 640 && H >= 300;
  let hEtiq = grand ? 38 : 30;
  let hCompte = grand ? 34 : 26;
  let hRegle = Math.max(44, Math.min(78, ppc * 1.7, H * 0.32));
  let hObjet = SORTES[q.objet.sorte].hauteur * (grand ? 1.45 : 1);
  // Petit écran (après la réponse, l'explication prend de la place) : tout rapetisse pour tenir.
  const f = Math.min(1, (H - 2) / (hEtiq + hObjet + hRegle + hCompte));
  [hEtiq, hCompte, hRegle, hObjet] = [hEtiq, hCompte, hRegle, hObjet].map((h) => Math.max(10, Math.floor(h * f)));
  const total = hEtiq + hObjet + hRegle + hCompte;
  const yObjet = hEtiq;
  const yRegle = yObjet + hObjet;

  const zone = document.createElement('div');
  zone.className = 'mono';
  zone.style.height = `${total}px`;
  zone.dataset.x0 = String(x0);
  zone.style.setProperty('--ppc', `${ppc}px`);

  // La règle : le bois, un trait par cm (plus long tous les 5), un nombre sous chaque trait.
  const police = Math.round(Math.max(11, Math.min(22, ppc * 0.58, hRegle * 0.34)));
  let traits = '';
  let nombres = '';
  for (let c = 0; c <= q.fin; c++) {
    const x = (c * ppc).toFixed(1);
    const long = c % 5 === 0 ? 0.36 : 0.24;
    traits += `<line x1="${x}" y1="0" x2="${x}" y2="${(hRegle * long).toFixed(1)}"/>`;
    // Les demi-centimètres : un petit trait (comme sur une vraie règle).
    if (c < q.fin) traits += `<line class="demi" x1="${((c + 0.5) * ppc).toFixed(1)}" y1="0" x2="${((c + 0.5) * ppc).toFixed(1)}" y2="${(hRegle * 0.14).toFixed(1)}"/>`;
    nombres += `<span class="mono-num mono-vise" data-cm="${c}" style="left:${xDe(c)}px;top:${yRegle + hRegle * 0.4}px;font-size:${police}px">${c}</span>`;
  }
  const regle = document.createElement('div');
  regle.className = 'mono-regle';
  regle.style.left = `${x0 - marge * ppc}px`;
  regle.style.top = `${yRegle}px`;
  regle.style.width = `${largeurRegle}px`;
  regle.style.height = `${hRegle}px`;
  regle.innerHTML = `<svg width="${largeurRegle}" height="${hRegle}" aria-hidden="true"><g transform="translate(${marge * ppc} 0)">${traits}</g></svg>`;
  zone.append(regle);

  // Les cm comptés (2e aide, preuve) : une case par cm sous l'objet, sur la règle, et son numéro dessous.
  const d = depart(q);
  if (m.cases || fini) {
    for (let k = 0; k < q.L; k++) {
      const c = document.createElement('span');
      const pleine = fini || m.compte;
      c.className = `mono-case mono-glisse${pleine ? ' pleine' : ''}${k % 2 ? ' impaire' : ''}${k === q.L - 1 ? ' derniere' : ''}${frais === 'cases' ? ' arrive' : ''}`;
      c.dataset.dx = String(k * ppc);
      c.style.left = `${xDe(d + k)}px`;
      c.style.top = `${yRegle}px`;
      c.style.width = `${ppc}px`;
      c.style.height = `${hRegle + hCompte}px`;
      c.style.setProperty('--h-regle', `${hRegle}px`);
      c.innerHTML = `<b style="height:${hCompte}px;font-size:${Math.round(Math.min(hCompte * 0.62, ppc * 0.7))}px">${k + 1}</b>`;
      zone.append(c);
    }
  }

  // L'objet, posé sur la règle (il glisse jusqu'au 0 à la 1re aide quand il ne part pas de 0).
  const L = q.L * ppc;
  const objet = document.createElement('span');
  objet.className = 'mono-objet mono-glisse';
  objet.style.left = `${xDe(d)}px`;
  objet.style.top = `${yObjet}px`;
  objet.style.width = `${L}px`;
  objet.style.height = `${hObjet}px`;
  objet.innerHTML = SORTES[q.objet.sorte].dessin(Math.round(L), `var(--o${q.objet.couleur})`, hObjet);
  zone.append(objet);

  // Les repères : un trait de chaque bout de l'objet jusqu'au nombre de la règle.
  const repere = (cote, dx, allume) => {
    const r = document.createElement('span');
    r.className = `mono-repere mono-glisse ${cote}${allume ? ' allume' : ''}${allume && frais === (cote === 'g' ? 'gauche' : 'droite') ? ' arrive' : ''}`;
    r.dataset.dx = String(dx);
    r.style.left = `${xDe(d) + dx}px`;
    r.style.top = `${yObjet + 2}px`;
    r.style.height = `${hObjet + hRegle * 0.42 - 2}px`;
    zone.append(r);
  };
  repere('g', 0, m.gauche || fini);
  repere('d', L, m.droite || fini);

  zone.insertAdjacentHTML('beforeend', nombres);
  // Le nombre sous chaque bout s'allume avec son repère ; s'il ne part pas de 0, le départ est le piège.
  const num = (c) => zone.querySelector(`.mono-num[data-cm="${c}"]`);
  if (m.gauche || fini) num(d)?.classList.add('vise', ...(d ? ['piege'] : []));
  if (m.droite || fini) num(d + q.L)?.classList.add('vise');

  // « 7 cm » au-dessus de l'objet, avec une accolade de bout en bout.
  if (m.total || fini) {
    const etiq = document.createElement('span');
    etiq.className = `mono-etiq mono-glisse${frais === 'total' ? ' arrive' : ''}`;
    etiq.style.left = `${xDe(d)}px`;
    etiq.style.top = '0';
    etiq.style.width = `${L}px`;
    etiq.style.height = `${hEtiq - 4}px`;
    etiq.innerHTML = `<b>${nombreUnite(q.L, 'cm')}</b>`;
    zone.append(etiq);
  }

  etabli.append(zone);
}
