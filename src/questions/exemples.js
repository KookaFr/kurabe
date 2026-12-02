/* ======================================================================
   たとえば : des choses réelles pour donner du sens aux nombres. À la fin d'une question
   « cm で くらべる », « m と cm », « g で くらべる », « kg と g », « mL で くらべる », « L と mL »,
   après l'explication : « たとえば、 2 m は バスケの せんしゅ くらい。 70 cm は テーブルの たかさ くらい。 »,
   avec les deux choses dessinées côte à côte (à leur taille réelle l'une par rapport à l'autre, pour les longueurs).
   Une chose est « くらい » (environ) si sa mesure est à 12 % près ; jusqu'à 35 %, on dit « より すこし
   大きい / 小さい » ; au-delà, on ne montre rien plutôt qu'un exemple faux.
   ====================================================================== */

import { tp } from '../textes-perso.js';
import { CHIISA, htmlMots, K, KARU, OMO, OO_I, OOKI, SUKU } from '../texte.js';

// Trois choses sans emoji, dessinées simplement (64 × 64).
const SVG = (corps) => `<svg viewBox="0 0 64 64" class="ex-svg" aria-hidden="true" fill="none" stroke="#1d2427" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${corps}</svg>`;
const DESSINS = {
  table: SVG('<rect x="4" y="14" width="56" height="8" rx="2" fill="#c98c4a"/><path d="M10 22v38M54 22v38" stroke="#9a5b2c" stroke-width="5"/>'),
  bouteille: SVG('<rect x="26" y="4" width="12" height="7" rx="2" fill="#2f6fd0"/><path d="M27 11h10l5 9v38a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4V20z" fill="#cfe8fb"/><path d="M22 32h20" stroke="#2f6fd0"/>'),
  lait: SVG('<path d="M18 16l6-10h16l6 10v44H18z" fill="#ffffff"/><path d="M18 16h28" /><rect x="18" y="30" width="28" height="16" fill="#9fd0f2" stroke="none"/>'),
  yakult: SVG('<path d="M24 6h16v8c6 4 6 12 2 18 4 6 4 16 0 26H22c-4-10-4-20 0-26-4-6-4-14 2-18z" fill="#f4f1ea"/><path d="M24 6h16" stroke="#d93a2b" stroke-width="5"/><path d="M24 34h16" stroke="#d93a2b"/>'),
  suito: SVG('<rect x="20" y="4" width="24" height="12" rx="3" fill="#2f6fd0"/><rect x="18" y="16" width="28" height="44" rx="6" fill="#9fd0f2"/><path d="M18 28h28" stroke="#2f6fd0"/>'),
};

// Longueurs, en cm. lui : la mesure dont on parle (« テーブルの たかさ »).
const LONGUEURS = [
  { nom: 'クリップ', emoji: '📎', v: 3 },
  { nom: 'いちご', emoji: '🍓', v: 4 },
  { nom: 'たまご', emoji: '🥚', v: 6 },
  { nom: 'トランプ', emoji: '🃏', v: 9 },
  { nom: 'ボールペン', emoji: '🖊️', v: 14 },
  { nom: 'えんぴつ', emoji: '✏️', v: 17 },
  { nom: 'バナナ', emoji: '🍌', v: 20 },
  { nom: 'ノート', emoji: '📓', v: 25 },
  { nom: '30 cmの ものさし', emoji: '📏', v: 30 },
  { nom: 'ねこ', emoji: '🐈', v: 45 },
  { nom: 'バドミントンの ラケット', emoji: '🏸', v: 67 },
  { nom: 'テーブルの たかさ', dessin: 'table', v: 70 },
  { nom: 'スケートボード', emoji: '🛹', v: 80 },
  { nom: 'かさ', emoji: '☂️', v: 90 },
  { nom: 'ギター', emoji: '🎸', v: 100 },
  { nom: '1ねんせいの こども', emoji: '🧒', v: 120 },
  { nom: 'おとな', emoji: '🧍', v: 165 },
  { nom: 'バスケの せんしゅ', emoji: '⛹️', v: 200 },
  { nom: 'たった クマ', emoji: '🐻', v: 250 },
  { nom: 'バスケの ゴールの たかさ', emoji: '🏀', v: 305 },
  { nom: 'ワニ', emoji: '🐊', v: 400 },
  { nom: 'くるま', emoji: '🚗', v: 450 },
  { nom: 'キリン', emoji: '🦒', v: 500 },
];

// Poids, en g.
const POIDS = [
  { nom: 'たまご', emoji: '🥚', v: 60 },
  { nom: 'キウイ', emoji: '🥝', v: 80 },
  { nom: 'みかん', emoji: '🍊', v: 100 },
  { nom: 'バナナ', emoji: '🍌', v: 120 },
  { nom: 'スマホ', emoji: '📱', v: 170 },
  { nom: 'トマト', emoji: '🍅', v: 200 },
  { nom: 'くつ', emoji: '👟', v: 250 },
  { nom: 'りんご', emoji: '🍎', v: 300 },
  { nom: 'かんづめ', emoji: '🥫', v: 400 },
  { nom: 'みずの ペットボトル（500 mL）', dessin: 'bouteille', v: 500 },
  { nom: 'バスケットボール', emoji: '🏀', v: 600 },
  { nom: 'ぎゅうにゅう（1 L）', dessin: 'lait', v: 1000 },
  { nom: 'ランドセル', emoji: '🎒', v: 1200 },
  { nom: 'パイナップル', emoji: '🍍', v: 1500 },
  { nom: 'ウサギ', emoji: '🐇', v: 2000 },
  { nom: 'うまれた あかちゃん', emoji: '👶', v: 3000 },
  { nom: 'ねこ', emoji: '🐈', v: 4000 },
];

// Contenances, en mL.
const VOLUMES = [
  { nom: 'ヤクルト', dessin: 'yakult', v: 65 },
  { nom: 'プリン', emoji: '🍮', v: 100 },
  { nom: 'みそしる 1ぱい', emoji: '🥣', v: 150 },
  { nom: 'コップ 1ぱい', emoji: '🥛', v: 200 },
  { nom: 'かんジュース', emoji: '🥫', v: 350 },
  { nom: 'ペットボトル', dessin: 'bouteille', v: 500 },
  { nom: 'すいとう', dessin: 'suito', v: 700 },
  { nom: 'ぎゅうにゅうパック', dessin: 'lait', v: 1000 },
  { nom: 'ペットボトル（1.5 L）', dessin: 'bouteille', v: 1500, grand: true },
  { nom: '大《おお》きい ペットボトル', dessin: 'bouteille', v: 2000, grand: true },
  { nom: 'なべ', emoji: '🍲', v: 3000 },
  { nom: 'バケツ（はんぶん）', emoji: '🪣', v: 4000 },
];

const CATALOGUES = { cm: LONGUEURS, g: POIDS, ml: VOLUMES };
const MOTS = {
  cm: { plus: [OOKI, 'きい'], moins: [CHIISA, 'さい'] },
  g: { plus: [OMO, 'い'], moins: [KARU, 'い'] },
  ml: { plus: [OO_I, 'い'], moins: [SUKU, 'ない'] },
};

// La chose la plus proche d'une mesure (dans la petite unité : cm, g, mL), et comment la dire.
export function exemplePour(mesure, unite) {
  const liste = CATALOGUES[unite];
  if (!liste || !(mesure > 0)) return null;
  let meilleur = null;
  liste.forEach((c) => {
    const ecart = Math.abs(Math.log(mesure / c.v));
    if (!meilleur || ecart < meilleur.ecart) meilleur = { ...c, ecart };
  });
  const r = mesure / meilleur.v;
  if (r >= 0.88 && r <= 1.12) return { ...meilleur, rel: 'environ' };
  if (r > 1.12 && r <= 1.35) return { ...meilleur, rel: 'plus' };
  if (r < 0.88 && r >= 0.74) return { ...meilleur, rel: 'moins' };
  return null;
}

// La petite unité d'une question (cm, g, mL) et ses deux mesures.
function mesures(q) {
  if (q.type === 'nombre') return { unite: 'cm', vals: q.valeurs.map((v) => v.cm) };
  if (q.type === 'mesures') return { unite: q.theme === 'omosa' ? 'g' : 'ml', vals: q.valeurs.map((v) => v.val) };
  return null;
}

// Les exemples d'une question (un par nombre, ou null s'il n'y a rien de juste à montrer).
export function exemplesDe(q) {
  const m = mesures(q);
  if (!m) return null;
  const ex = m.vals.map((v) => exemplePour(v, m.unite));
  if (!ex.some(Boolean)) return null;
  return { unite: m.unite, ex };
}

// Ce que dit la voix : « たとえば、 2 m は バスケの せんしゅ くらい。 70 cm は テーブルの たかさ くらい。 »
export function phraseExemples(q, segValeur) {
  const e = q.exemples;
  const segs = [...tp('ex.debut')];
  e.ex.forEach((x, i) => {
    if (!x) return;
    const vars = { 数: segValeur(q.valeurs[i]), もの: x.nom.includes('《') ? analyse(x.nom) : x.nom };
    segs.push(...(x.rel === 'environ' ? tp('ex.environ', vars) : tp('ex.pres', { ...vars, 形: MOTS[e.unite][x.rel] })));
  });
  return segs;
}
// Un nom avec un kanji annoté (大《おお》きい) : en segments.
const analyse = (t) => {
  const m = t.match(/^(.*?)([^\s《]+)《([^》]+)》(.*)$/);
  return m ? [m[1], K(m[2], m[3]), m[4]] : [t];
};

// La carte « たとえば » : les deux choses côte à côte, leur nom, et le nombre de la question.
// Longueurs : chaque chose à sa taille par rapport à l'autre (la plus grande remplit la hauteur).
export function elementExemples(q, { H = 160 } = {}) {
  const e = q.exemples;
  const el = document.createElement('div');
  el.className = `exemples ex-${e.unite}`;
  const max = Math.max(...e.ex.filter(Boolean).map((x) => x.v));
  // La place pour les dessins : la carte moins le nombre, le nom (2 lignes) et les marges.
  const haut = Math.max(36, Math.min(130, H - 96));
  e.ex.forEach((x, i) => {
    const col = document.createElement('div');
    col.className = `ex-col${q.resolu && i === q.bonne ? ' juste' : ''}`;
    if (!x) {
      col.classList.add('vide');
      el.append(col);
      return;
    }
    const taille = e.unite === 'cm' ? Math.max(24, Math.round(haut * Math.sqrt(x.v / max) ** 2)) : Math.round(haut * 0.6);
    const image = document.createElement('span');
    image.className = 'ex-image';
    image.style.setProperty('--h', `${taille}px`);
    image.innerHTML = x.dessin ? DESSINS[x.dessin] : x.emoji;
    if (x.grand) image.style.setProperty('--h', `${Math.round(taille * 1.25)}px`);
    const nom = document.createElement('span');
    nom.className = 'ex-nom';
    const val = document.createElement('span');
    val.className = 'ex-val';
    val.innerHTML = q.valeurs[i].affichage.replace(/\s/g, '&nbsp;');
    // « くらい » (environ), ou « より すこし 大きい / 小さい » quand la chose est un peu plus petite ou plus grande.
    nom.innerHTML = htmlMots([x.nom.includes('《') ? analyse(x.nom) : x.nom,
      x.rel === 'environ' ? ' くらい' : [' より すこし ', ...MOTS[e.unite][x.rel]]].flat(2));
    col.append(image, val, nom);
    el.append(col);
  });
  return el;
}
