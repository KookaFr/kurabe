/* ======================================================================
   Suivi de l'élève (pour les parents et l'enseignant), gardé sur l'appareil.
   Pour chaque série : l'activité, l'heure, et pour chaque question si elle a été trouvée du premier coup,
   après une erreur ou une aide, ou si la réponse a été montrée ; le nombre d'erreurs et d'aides, le temps,
   et quelques pièges reconnus (lire le nombre au bout de l'objet sur la règle, donner le nombre de pièces
   au lieu de leur valeur…). Les leçons (べんきょう, ね、しっていた？) sont notées quand elles sont finies.
   Le bilan (bilan) et le compte rendu à partager (compteRendu, en japonais ou en français) en sont tirés.
   Rien n'est envoyé : le compte rendu part seulement si l'adulte le partage.
   ====================================================================== */

import { ACTIVITES, THEMES, numeroAffiche, themeDe } from './accueil.js';

const CLE = 'kurabe.suivi';
const MAX_SERIES = 400;

function lire() {
  try {
    const d = JSON.parse(localStorage.getItem(CLE) || '{}');
    return d && Array.isArray(d.series) ? d : { series: [] };
  } catch {
    return { series: [] };
  }
}
let donnees = lire();
let serie = null;

function sauver() {
  if (donnees.series.length > MAX_SERIES) donnees.series = donnees.series.slice(-MAX_SERIES);
  try { localStorage.setItem(CLE, JSON.stringify(donnees)); } catch { /* stockage plein ou indisponible */ }
}

/* ----- Pendant les questions ----- */

// Une série commence (questions : g = 'q' ; leçon : g = 'e').
export function debutSerie(n, etude = false) {
  serie = { n, g: etude ? 'e' : 'q', debut: Date.now(), fin: 0, maj: Date.now(), q: [] };
  donnees.series.push(serie);
  sauver();
}

// La série va jusqu'au bout (écran de fin).
export function finSerie() {
  if (!serie) return;
  serie.fin = Date.now();
  serie.maj = serie.fin;
  sauver();
  serie = null;
}

const etat = (q) => (q.suivi ||= { debut: Date.now(), fautes: 0, aides: 0, sansSavoir: 0, piege: '' });
export const debutQuestion = (q) => { if (q.type !== 'tuto') etat(q); };
export function noterFaute(q, piege = '') {
  const s = etat(q);
  s.fautes += 1;
  if (piege && !s.piege) s.piege = piege;
}
export const noterAide = (q) => { etat(q).aides += 1; };
export const noterSansSavoir = (q) => { etat(q).sansSavoir += 1; };

// La question est résolue : trouvée (du premier coup, ou après une erreur ou une aide), ou montrée.
export function noterResolue(q, trouve) {
  if (!serie || q.type === 'tuto' || q.suiviNote) return;
  const s = etat(q);
  q.suiviNote = true;
  const ok = !trouve ? 'montre' : s.fautes || s.aides || s.sansSavoir ? 'apres' : 'premier';
  serie.q.push({
    t: q.type, ok, f: s.fautes, a: s.aides, s: s.sansSavoir, d: Math.round((Date.now() - s.debut) / 1000), ...(s.piege ? { p: s.piege } : {}),
  });
  serie.maj = Date.now();
  sauver();
}

export function effacerSuivi() {
  donnees = { series: [] };
  serie = null;
  sauver();
}
export const nombreSeries = () => donnees.series.length;

/* ----- Bilan ----- */

const PIEGES = {
  bout: { fr: 'a lu le nombre au bout de l’objet, sans partir de son début', ja: '物の はしの 目もりを そのまま 答えた' },
  pieces: { fr: 'a donné le nombre de pièces au lieu de leur valeur', ja: 'お金の 枚数を 答えた' },
  grand: { fr: 'a donné la plus grande valeur (longueur ou prix) au lieu de la différence', ja: '大きい ほうの 数を そのまま 答えた' },
};

// Les séries des « jours » derniers jours (0 : tout).
export function bilan(jours = 0) {
  const depuis = jours ? Date.now() - jours * 86400000 : 0;
  const series = donnees.series.filter((s) => s.debut >= depuis);
  const total = {
    series: 0, finies: 0, questions: 0, premier: 0, apres: 0, montre: 0, aides: 0, lecons: 0, secondes: 0, jours: new Set(), depuis,
  };
  const activites = new Map();
  series.forEach((s) => {
    const a = activites.get(s.n) || {
      n: s.n, etude: s.g === 'e', series: 0, finies: 0, questions: 0, premier: 0, apres: 0, montre: 0, aides: 0, pieges: {}, dernier: 0, taux: [],
    };
    a.series += 1;
    if (s.fin) a.finies += 1;
    a.dernier = Math.max(a.dernier, s.debut);
    s.q.forEach((x) => {
      a.questions += 1;
      a[x.ok] += 1;
      a.aides += (x.a || 0);
      if (x.p) a.pieges[x.p] = (a.pieges[x.p] || 0) + 1;
    });
    if (s.q.length) a.taux.push(s.q.filter((x) => x.ok === 'premier').length / s.q.length);
    activites.set(s.n, a);
    // Une leçon compte quand elle est finie ; une série de questions dès qu'une question est résolue.
    if (s.g === 'e' ? !s.fin : !s.q.length) return;
    total.jours.add(new Date(s.debut).toDateString());
    total.series += 1;
    if (s.fin) total.finies += 1;
    if (s.g === 'e') total.lecons += 1;
    total.secondes += Math.min(3600, Math.max(0, ((s.fin || s.maj) - s.debut) / 1000));
    s.q.forEach((x) => {
      total.questions += 1;
      total[x.ok] += 1;
      total.aides += (x.a || 0);
    });
  });
  // La tendance : les dernières séries comparées aux premières (au moins 2 séries).
  activites.forEach((a) => {
    a.pct = a.questions ? Math.round((100 * a.premier) / a.questions) : 0;
    if (a.taux.length >= 2) {
      const m = Math.floor(a.taux.length / 2);
      const moy = (t) => t.reduce((x, y) => x + y, 0) / t.length;
      const d = moy(a.taux.slice(-m)) - moy(a.taux.slice(0, m));
      a.tendance = d > 0.15 ? 'hausse' : d < -0.15 ? 'baisse' : 'stable';
    }
  });
  const liste = [...activites.values()].filter((a) => a.questions || (a.etude && a.finies));
  return {
    total,
    activites: liste,
    bien: liste.filter((a) => !a.etude && a.questions >= 5 && a.pct >= 80).sort((x, y) => y.pct - x.pct),
    travailler: liste.filter((a) => !a.etude && a.questions >= 4 && (a.pct < 50 || a.montre >= 2)).sort((x, y) => x.pct - y.pct),
    dernieres: series.filter((s) => s.q.length || s.fin).slice(-10).reverse(),
  };
}

/* ----- Noms et textes ----- */

// Le texte d'un titre (segments : chaînes, kanji avec lecture, valeurs) ; kanji : pour les adultes.
const texteDe = (segs) => segs.map((s) => {
  if (typeof s === 'string' || typeof s === 'number') return String(s);
  if (s.mot) return texteDe(s.segs);
  if (s.d !== undefined) return s.d;
  return s.k || s.y;
}).join('').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

const NOMS_THEMES_FR = { kazu: 'Nombres', nagasa: 'Longueurs', omosa: 'Masses', kasa: 'Liquides', okane: 'Argent' };
export const nomTheme = (cle, langue) => (langue === 'fr' ? NOMS_THEMES_FR[cle] : texteDe(THEMES.find((t) => t.cle === cle)?.titre || [cle]));
// « 3. ものさしで はかろう » (et en français, le début de la description : « Lire une règle »).
export function nomActivite(n, langue) {
  const a = ACTIVITES.find((x) => x.n === n);
  if (!a) return `#${n}`;
  const titre = `${numeroAffiche(a)}. ${texteDe(a.titre)}`;
  if (langue !== 'fr') return titre;
  const fr = a.fr.replace(/^(べんきょう|ね、しっていた？)\s*:\s*/, '').split(/ [:(]| — /)[0];
  return `${titre} (${fr.charAt(0).toUpperCase()}${fr.slice(1)})`;
}
export const themeDeN = (n) => themeDe(ACTIVITES.find((x) => x.n === n) || {});

const TXT = {
  ja: {
    titre: 'くらべよう\u3000学習の 記録',
    periode: (d, f, j) => (j ? `期間：${d} 〜 ${f}（${j}日間）` : `期間：${d} 〜 ${f}`),
    jours: (n, m) => `練習した 日：${n}日\u3000時間：約${m}分`,
    questions: (n, p, a, m) => `問題：${n}問（1回目で 正解 ${p}%、ヒントや まちがいの あとで 正解 ${a}問、答えを 見た ${m}問）`,
    lecons: (n) => `べんきょう・「ね、しっていた？」：${n}回`,
    bien: '◎ よく できた',
    travailler: '△ もう 少し',
    ligneBilan: (nom, q, p, pieges) => `・${nom}：${q}問中 ${p}問 1回目で 正解${pieges}`,
    parActivite: '活動ごと',
    ligneActivite: (nom, s, q, pct, tend, a, m) => `・${nom}：${s}回、${q}問、1回目 ${pct}%${tend}、ヒント ${a}、答え ${m}`,
    ligneLecon: (nom, n) => `・${nom}：${n}回`,
    tendances: { hausse: '（のびて いる）', baisse: '（下がって いる）', stable: '' },
    rien: 'この 期間の 記録は ありません。',
    piege: (txt, n) => `（${txt}：${n}回）`,
  },
  fr: {
    titre: 'くらべよう — suivi de l’élève',
    periode: (d, f, j) => (j ? `Du ${d} au ${f} (${j} jours)` : `Du ${d} au ${f}`),
    jours: (n, m) => `Jours d’entraînement : ${n} · Temps : environ ${m} min`,
    questions: (n, p, a, m) => `Questions : ${n} (${p} % du premier coup ; ${a} trouvées après une erreur ou une aide ; ${m} réponses montrées)`,
    lecons: (n) => `Leçons (べんきょう, ね、しっていた？) : ${n}`,
    bien: 'Bien réussi',
    travailler: 'À retravailler',
    ligneBilan: (nom, q, p, pieges) => `- ${nom} : ${p} sur ${q} du premier coup${pieges}`,
    parActivite: 'Par activité',
    ligneActivite: (nom, s, q, pct, tend, a, m) => `- ${nom} : ${s} série${s > 1 ? 's' : ''}, ${q} questions, ${pct} % du 1er coup${tend}, ${a} aide${a > 1 ? 's' : ''}, ${m} réponse${m > 1 ? 's' : ''} montrée${m > 1 ? 's' : ''}`,
    ligneLecon: (nom, n) => `- ${nom} : ${n} fois`,
    tendances: { hausse: ' (en progrès)', baisse: ' (en baisse)', stable: '' },
    rien: 'Rien d’enregistré sur cette période.',
    piege: (txt, n) => ` (${txt} : ${n} fois)`,
  },
};
export const textesSuivi = (langue) => TXT[langue === 'fr' ? 'fr' : 'ja'];
export const libellePiege = (cle, langue) => PIEGES[cle]?.[langue === 'fr' ? 'fr' : 'ja'] || cle;
const pieges = (a, langue) => Object.entries(a.pieges).map(([p, n]) => textesSuivi(langue).piege(libellePiege(p, langue), n)).join('');
export const dateCourte = (ms, langue) => new Date(ms).toLocaleDateString(langue === 'fr' ? 'fr-FR' : 'ja-JP', { month: 'short', day: 'numeric' });

// Le compte rendu, en texte (à partager par LINE, e-mail… ou à copier).
export function compteRendu(jours, langue) {
  const T = textesSuivi(langue);
  const b = bilan(jours);
  const lignes = [T.titre];
  const premiere = donnees.series.find((s) => s.debut >= b.total.depuis);
  const debut = jours ? b.total.depuis : (premiere ? premiere.debut : Date.now());
  lignes.push(T.periode(dateCourte(debut, langue), dateCourte(Date.now(), langue), jours));
  if (!b.total.series) {
    lignes.push('', T.rien);
    return lignes.join('\n');
  }
  const t = b.total;
  lignes.push('', T.jours(t.jours.size, Math.max(1, Math.round(t.secondes / 60))));
  if (t.questions) lignes.push(T.questions(t.questions, Math.round((100 * t.premier) / t.questions), t.apres, t.montre));
  if (t.lecons) lignes.push(T.lecons(t.lecons));
  const nomComplet = (a) => `${nomTheme(themeDeN(a.n), langue)} · ${nomActivite(a.n, langue)}`;
  if (b.bien.length) {
    lignes.push('', T.bien);
    b.bien.slice(0, 5).forEach((a) => lignes.push(T.ligneBilan(nomComplet(a), a.questions, a.premier, '')));
  }
  if (b.travailler.length) {
    lignes.push('', T.travailler);
    b.travailler.slice(0, 5).forEach((a) => lignes.push(T.ligneBilan(nomComplet(a), a.questions, a.premier, pieges(a, langue))));
  }
  lignes.push('', T.parActivite);
  THEMES.forEach((th) => {
    const liste = b.activites.filter((a) => themeDeN(a.n) === th.cle);
    if (!liste.length) return;
    lignes.push(langue === 'fr' ? nomTheme(th.cle, langue) : `【${nomTheme(th.cle, langue)}】`);
    liste.sort((x, y) => (ACTIVITES.findIndex((a) => a.n === x.n) - ACTIVITES.findIndex((a) => a.n === y.n))).forEach((a) => {
      if (a.etude) lignes.push(T.ligneLecon(nomActivite(a.n, langue), a.finies));
      else lignes.push(T.ligneActivite(nomActivite(a.n, langue), a.series, a.questions, a.pct, T.tendances[a.tendance] || '', a.aides, a.montre) + pieges(a, langue));
    });
  });
  return lignes.join('\n');
}
