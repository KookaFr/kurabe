/* ======================================================================
   Pourquoi 1 m ＝ 100 cm (et 1 kg ＝ 1000 g, 1 L ＝ 1000 mL) : la 1re aide de « m と cm », « kg と g »,
   « L と mL ». Au lieu de dire seulement « 1 m は 100 cm », on le montre, la voix collée à l'image :
   « 1 m は なん cm かな？ »            une barre de 1 m apparaît
   « 10 cm の まとまりが 10こ。 »       elle se coupe en 10 morceaux
   « 10、 20、 30 … 100。 »             les morceaux se remplissent un à un, le compte grandit à côté
   « 1 m は 100 cm。 »                  l'étiquette « 100 cm » apparaît
   et pour 2 m (ou 3 m) :
   « 2 m は 100 cm が 2つ。 »           une 2e barre de 100 cm apparaît
   « 100、 200。 »                      on compte les barres
   « 2 m は 200 cm。 »                  le total ; la conversion s'écrit aussi sous « 2 m »
   kg : 10 morceaux de 100 g ; L : 10 morceaux de 100 mL.
   ====================================================================== */

import { reglages } from '../reglages.js';
import { tp } from '../textes-perso.js';
import { K, segU, V, yomiNombre } from '../texte.js';

const PETITES = {
  cm: { k: 'cm', y: 'センチ', morceau: 10, total: 100, grande: 'm' },
  g: { k: 'g', y: 'グラム', morceau: 100, total: 1000, grande: 'kg' },
  ml: { k: 'mL', y: 'ミリリットル', morceau: 100, total: 1000, grande: 'l' },
};

// Les données de la conversion d'une question « m と cm », « kg と g », « L と mL ».
export function donneesConversion(q) {
  const petite = q.type === 'nombre' ? 'cm' : q.theme === 'omosa' ? 'g' : 'ml';
  const grande = q.valeurs.find((v) => (q.type === 'nombre' ? v.m : v.grande));
  return { petite, ...PETITES[petite], n: grande ? Number(grande.x) : 1 };
}

// L'aide « conversion » est à l'écran : 1re aide d'une question à unités mélangées.
export const etapeConversion = (q) => Boolean(q.mixte) && (q.type === 'nombre' || q.type === 'mesures')
  && !q.preuve && !q.resolu && q.aide === 1;
// La conversion s'écrit sous le grand nombre (« ＝ 200 cm ») une fois montrée.
export const conversionMontree = (q) => q.aide > 1 || q.preuve || q.resolu || Boolean(q.conv?.fini);

// Le rythme du comptage suit la vitesse de la voix (réglage des parents).
const pas = (d) => (d.morceau >= 100 ? 720 : 620) * (0.9 / (Number(reglages.vitesse) || 0.9));
// À l'écran : « 10、 20 … 100 » (court) ; la voix dit tous les nombres.
const compte = (valeurs) => V(valeurs.length > 3 ? `${valeurs[0]}、 ${valeurs[1]} … ${valeurs[valeurs.length - 1]}` : valeurs.join('、 '),
  valeurs.map(yomiNombre).join('、 '));

export function etapesConversion(q) {
  const d = donneesConversion(q);
  const unite = K(d.k, d.y);
  const p = pas(d);
  const etapes = [
    { dire: tp('conv.question', { 一: segU(1, d.grande), 小: unite }), faire: 'barre', nouveau: true },
    { dire: tp('conv.morceaux', { 片: segU(d.morceau, d.petite) }), faire: 'couper' },
    { dire: [compte(Array.from({ length: 10 }, (_, i) => (i + 1) * d.morceau)), '。'], faire: 'compter', duree: 10 * p + 300, nouveau: true },
    { dire: tp('conv.un', { 一: segU(1, d.grande), 全: segU(d.total, d.petite) }), faire: 'un' },
  ];
  if (d.n > 1) {
    etapes.push({ dire: tp('conv.plusieurs', { 多: segU(d.n, d.grande), 全: segU(d.total, d.petite), 数: d.n }), faire: 'autres', nouveau: true });
    etapes.push({ dire: [compte(Array.from({ length: d.n }, (_, i) => (i + 1) * d.total)), '。'], faire: 'cumuler', duree: d.n * 900 + 300 });
    etapes.push({ dire: tp('conv.total', { 多: segU(d.n, d.grande), 計: segU(d.n * d.total, d.petite) }), faire: 'total' });
  }
  return etapes;
}

// Le geste de chaque étape ; renvoie true s'il faut redessiner (à la fin : la conversion s'écrit sous le nombre).
export function faireConversion(q, e) {
  const c = (q.conv ||= {});
  const carte = document.querySelector('.conv');
  const d = donneesConversion(q);
  if (e.faire === 'barre') c.barre = true;
  if (e.faire === 'couper') c.coupe = true;
  if (e.faire === 'compter') {
    c.compte = true;
    const p = pas(d);
    const cases = carte ? [...carte.querySelectorAll('.conv-rangee.r1 .conv-case')] : [];
    const compteur = carte?.querySelector('.conv-rangee.r1 .conv-compte');
    cases.forEach((x, i) => {
      setTimeout(() => {
        x.classList.add('pleine');
        if (compteur) compteur.textContent = String((i + 1) * d.morceau);
      }, i * p);
    });
  }
  if (e.faire === 'un') c.un = true;
  if (e.faire === 'autres') c.autres = true;
  if (e.faire === 'cumuler') {
    c.cumul = true;
    carte?.querySelectorAll('.conv-total').forEach((x, i) => setTimeout(() => x.classList.add('vu', 'pop'), i * 900));
  }
  if (e.faire === 'total') c.total = true;
  // Ce qui vient d'apparaître s'anime une fois ; un nouveau dessin (écran qui change de taille) le montre tel quel.
  c.frais = e.faire;
  const derniere = d.n > 1 ? e.faire === 'total' : e.faire === 'un';
  if (derniere) c.fini = true;
  // Redessiner : la barre, ses morceaux et les étiquettes apparaissent ; à la fin, « ＝ 200 cm » sous le nombre.
  return ['barre', 'couper', 'un', 'autres', 'total'].includes(e.faire) || derniere;
}

// La carte : une rangée par mètre (kilo, litre) ; la 1re se coupe en 10 et se compte.
export function elementConversion(q, { W = 320, H = 220 } = {}) {
  const c = q.conv || {};
  const d = donneesConversion(q);
  const rangees = c.autres ? d.n : 1;
  const frais = c.frais;
  c.frais = null;
  // Chaque rangée : la barre, et sous son bout le compte (10, 20 … 100) puis « 100 cm ».
  // Hauteur de barre la plus grande qui tient (barre + étiquette dessous + écarts + marges de la carte).
  const etiquette = (h) => Math.max(12, h * 0.55) * 1.2;
  let hb = 44;
  while (hb > 10 && rangees * (hb + 2 + etiquette(hb) + 8) - 8 + 16 > H) hb -= 1;
  const el = document.createElement('div');
  el.className = 'conv';
  el.style.setProperty('--hb', `${hb}px`);
  el.style.setProperty('--wb', `${Math.round(Math.max(140, Math.min(520, W - 44 - hb * 1.7)))}px`);
  for (let r = 1; r <= rangees; r++) {
    const ligne = document.createElement('div');
    ligne.className = `conv-rangee r${r}${r > 1 && frais === 'autres' ? ' arrive' : ''}`;
    const nom = document.createElement('span');
    nom.className = 'conv-nom';
    nom.innerHTML = `1&nbsp;${d.grande === 'l' ? 'L' : d.grande}`;
    const barre = document.createElement('span');
    barre.className = `conv-barre${c.barre ? '' : ' cache'}${c.coupe ? ' coupee' : ''}`;
    for (let i = 0; i < 10; i++) {
      const x = document.createElement('i');
      x.className = `conv-case${(r > 1 || c.compte) ? ' pleine' : ''}`;
      barre.append(x);
    }
    const droite = document.createElement('span');
    droite.className = 'conv-droite';
    if (r === 1) {
      // Le compte qui grandit pendant qu'on compte (10, 20 … 100), puis « 100 cm ».
      const compteur = document.createElement('b');
      compteur.className = 'conv-compte';
      compteur.textContent = c.compte ? String(d.total) : '';
      droite.append(compteur);
    }
    const tot = document.createElement('span');
    const vu = r === 1 ? c.un : c.cumul;
    tot.className = `conv-total${vu ? ' vu' : ''}${vu && ((r === 1 && frais === 'un') || (r === d.n && frais === 'total')) ? ' pop' : ''}${r === d.n && c.total ? ' fin' : ''}`;
    tot.innerHTML = `${r * d.total}&nbsp;${d.k}`;
    if (r === 1) droite.querySelector('.conv-compte').hidden = Boolean(c.un);
    droite.append(tot);
    ligne.append(nom, barre, droite);
    el.append(ligne);
  }
  return el;
}
