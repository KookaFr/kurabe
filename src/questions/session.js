/* ======================================================================
   Une série de questions : état, affichage, réponses, aides, passage à la suivante
   ====================================================================== */

import { objetDessine } from '../dessins.js';
import { ecranActuel, focaliser, montrer, terminer } from '../ecrans.js';
import { boutonMemori, dejaVue, ouvrirExplication } from '../explications.js';
import { tp } from '../textes-perso.js';
import {
  debutQuestion, debutSerie, noterAide, noterFaute, noterResolue, noterSansSavoir,
} from '../suivi.js';
import { $, echapper } from '../outils.js';
import { aideKazu, exempleDe } from './kazu.js';
import { conversionMontree, elementConversion, etapeConversion, etapesConversion, faireConversion } from './conversion.js';
import { elementExemples, exemplesDe, phraseExemples } from './exemples.js';
import { etapesRegle, faireRegle, messageRegle, remplirChoixRegle, rendreRegle } from './regle.js';
import {
  etapesEcart, faireEcart, messageEcart, piegeEcart, presqueEcart, remplirChoixEcart, rendreEcart,
} from './ecart.js';
import {
  arreterDuel, avancerAideOrdre, brancherSuiteDuel, cartesOrdre, commencerDuel, completerOrdre, continuerDuel, ditPlace,
  etapesTours, faireTours, gagnanteDuel, gagnerDuel, idDuel, messageOrdre, phraseDuel, placerOrdre, presqueOrdre,
  prochainOrdre, rendreOrdre, valeurOrdre,
} from './ordre.js';
import {
  avancerAideOkane, etapesOkane, faireOkane, presqueOkane, remplirChoixOkane, resteAideOkane,
} from './okane.js';
import {
  brancherChoixChiffre, brancherReponseChiffres, elementChiffres, etapeChiffres, etapesChiffres, faireEtape, messageChoixChiffre,
  preparerChiffres, questionChiffres, rangGagnant,
} from './chiffres.js';
import {
  afficherPreuve, afficherReperes, afficherReperesLibre, aligner, consigneDe, creerLigne, dimensionner,
  explication, genererQuestion, libres, lignes, phraseDe, rappelDe, reinitialiserLongueurs, rendreLibre,
  rendrePhrase, valeurCm,
} from './longueurs.js';
import {
  cibles, estMV, messageErreurMV, ouVerser, regleMV, reinitialiserCibles, remplirChoixLecture, rendreMV, uniteDe,
} from './mv.js';
import { reglages } from '../reglages.js';
import { activable } from '../tactile.js';
import { htmlMots, lecture, nombreUnite, PHRASES, segU, segValeur, segValeurLue, TEHON, versParole } from '../texte.js';
import { note, parler, paroles, sons } from '../voix.js';

/* ----- Série de questions ----- */

export let session = null;
export const courante = () => session.questions[session.index];

export function demarrer(niveau) {
  const n = Number(reglages.nbQuestions) || 6;
  const exemple = exempleDe(niveau);
  session = {
    niveau,
    questions: [...(exemple ? [exemple] : []), ...Array.from({ length: n }, (_, i) => genererQuestion(niveau, i === n - 1, i, n))],
    index: 0,
  };
  session.questions.forEach(ajouterChiffres);
  debutSerie(niveau);
  montrer('question');
  afficherQuestion();
  // La première fois, 「はかりを よもう」 commence par l'explication 「目もりって なに？」.
  if (session.questions.some((q) => q.type === 'lecture') && !dejaVue('hakari')) ouvrirExplication('hakari', { apres: parlerConsigne });
}

// Deux nombres de même taille et de même unité : la 1re aide les compare chiffre par chiffre (chiffres.js).
// m と cm, kg と g, L と mL : la 1re aide convertit dans la petite unité ; on compare ensuite chiffre par chiffre.
function ajouterChiffres(q) {
  const niveau = q.mixte ? 2 : 1;
  if (q.type === 'nombre') preparerChiffres(q, q.valeurs[0].cm, q.valeurs[1].cm, q.demande === 'court', niveau);
  else if (q.type === 'mesures') preparerChiffres(q, q.valeurs[0].val, q.valeurs[1].val, q.demande === 'moins', niveau);
  else if (q.theme === 'kazu' && q.type === 'comparer') preparerChiffres(q, q.valeurs[0], q.valeurs[1], q.demande === 'moins');
  else if (q.type === 'prix') preparerChiffres(q, q.valeurs[0], q.valeurs[1], q.demande === 'moins');
}

export let debutAffichage = 0;   // le ResizeObserver ignore le changement de taille qui suit l'affichage d'une question
const libererRetour = () => { $('retour').style.minHeight = ''; };
function afficherQuestion() {
  const q = courante();
  libererRetour();
  debutAffichage = performance.now();
  $('retour').textContent = '';
  $('retour').classList.remove('ok');
  $('btn-suivant').hidden = true;
  // L'exemple : つぎへ passe d'une étape à l'autre, はじめる lance les questions.
  if (q.type === 'tuto') {
    $('btn-suivant').hidden = false;
    $('btn-suivant').textContent = q.etape < q.etapes.length - 1 ? 'つぎへ' : 'はじめる';
  } else {
    $('btn-suivant').textContent = 'つぎへ';
  }
  $('confirmation-quitter').hidden = true;
  $('rappel').hidden = true;
  debutQuestion(q);
  rendreQuestion();
  parlerConsigne();
  focaliser($('consigne'));
}

// Comparer deux nombres (cm, g, mL…) : l'énoncé redit les deux nombres, avec leur lecture en hiragana
// au-dessus ; 🔊 ou un toucher sur l'énoncé les fait réentendre.
const consigneAffichee = (q) => ((q.type === 'nombre' || q.type === 'mesures')
  ? [segValeurLue(q.valeurs[0]), 'と ', segValeurLue(q.valeurs[1]), '、 ', ...consigneDe(q)]
  : consigneDe(q));

export function parlerConsigne() {
  const q = courante();
  // Une fois la question résolue, 🔊 fait réécouter l'explication.
  if (q.resolu && q.messageFinal) {
    parler(q.messageFinal);
    return;
  }
  if (q.type === 'phrase') parler([...phraseDe(q), '…… ', ...PHRASES.nagaiMijikai]);
  else parler(consigneAffichee(q));
}

function rendreProgression() {
  const liste = $('progression');
  liste.replaceChildren();
  const vraies = session.questions.filter((q) => q.type !== 'tuto');
  const numero = vraies.indexOf(session.questions[session.index]) + 1;
  liste.setAttribute('aria-label', `すすみぐあい ${Math.max(1, numero)} / ${vraies.length}`);
  session.questions.forEach((q, i) => {
    if (q.type === 'tuto') return;
    const point = document.createElement('li');
    if (i < session.index || (i === session.index && q.resolu)) point.classList.add('fait');
    if (i === session.index) { point.classList.add('actuel'); point.setAttribute('aria-current', 'step'); }
    liste.append(point);
  });
}

export function rendreQuestion() {
  const q = courante();
  rendreProgression();
  $('ecran-question').classList.toggle('q-kazu', q.theme === 'kazu');
  $('ecran-question').classList.toggle('q-regle', q.type === 'regle');
  $('ecran-question').classList.toggle('q-okane', q.theme === 'okane');
  // Dès le départ (avant de mesurer la place des objets) : les réponses かず en liste.
  $('choix-mots').classList.toggle('choix-liste', q.theme === 'kazu' && q.type !== 'comparer' && q.type !== 'tuto');
  $('consigne').innerHTML = htmlMots(consigneAffichee(q));

  const phrase = $('phrase');
  const choix = $('choix-mots');
  phrase.hidden = q.type !== 'phrase';
  // かず : les réponses restent affichées pendant qu'on mesure la place des objets (elles en prennent).
  choix.hidden = q.type !== 'phrase' && !(q.theme === 'kazu' && q.type !== 'comparer' && q.type !== 'tuto');

  const etabli = $('etabli');
  etabli.replaceChildren();
  etabli.classList.remove('libre', 'nombres', 'scene-mv', 'avec-conv', 'scene-regle', 'scene-ordre', 'scene-ecart');
  etabli.classList.toggle('sans-noms', !reglages.noms && q.type !== 'phrase');
  reinitialiserLongueurs();
  reinitialiserCibles();

  // ものさしで はかろう : la règle et l'objet posé dessus ; trois réponses sous l'établi.
  if (q.type === 'regle') {
    remplirChoixRegle(q);
    rendreRegle(q, etabli);
    majBoutonAide();
    return;
  }
  // ちがいは なん cm？ / あと なん円？ : les deux longueurs (ou l'argent et le prix), trois réponses sous l'établi.
  if (q.type === 'ecart' || q.type === 'manque') {
    remplirChoixEcart(q);
    rendreEcart(q, etabli);
    majBoutonAide();
    return;
  }
  // ならべよう : la rangée numérotée et ce qui reste à ranger (longueurs, nombres, prix).
  if (q.type === 'ordre') {
    rendreOrdre(q, etabli);
    majBoutonAide();
    return;
  }

  if (estMV(q)) {
    if (q.type === 'lecture') remplirChoixLecture(q);
    if (q.theme === 'okane') remplirChoixOkane(q);
    rendreMV(q, etabli);
    // Lire la はかり : le bouton 🔍「目もり？」 dans le coin de la scène.
    if (q.type === 'lecture') {
      const coin = boutonMemori('hakari');
      coin.classList.add('coin');
      etabli.append(coin);
    }
    majBoutonAide();
    return;
  }

  const zoneReperes = document.createElement('div');
  zoneReperes.className = 'reperes';
  zoneReperes.id = 'reperes';

  if (q.type === 'libre') {
    rendreLibre(q, etabli);
    etabli.append(zoneReperes);
    if (q.aligne && q.preuve) afficherPreuve();
    else if (q.indices && q.aligne) afficherReperesLibre();
    majBoutonAide();
    return;
  }

  if (q.type === 'nombre') {
    etabli.classList.add('nombres');
    etabli.classList.remove('sans-noms');
    // Après l'explication, « たとえば » : les deux nombres et deux choses réelles (à la place des barres).
    const barres = q.aide >= q.aideMax && !q.exemplesVus;
    q.valeurs.forEach((v, i) => {
      const l = creerLigne(objetDessine('tepu', v.cm, v.couleur), true, [segValeur(v)]);
      l.index = i;
      if (v.m && conversionMontree(q)) {
        const conversion = document.createElement('span');
        conversion.className = 'conversion';
        conversion.innerHTML = `＝ ${nombreUnite(v.cm, 'cm')}`;
        l.etiq.append(conversion);
      }
      l.piste.hidden = !barres;
      l.el.setAttribute('aria-label', v.lecture);
      if (q.resolu && i === q.bonne) l.el.classList.add('juste');
      if (q.essais.has(i)) l.el.classList.add('essaye');
      activable(l.el, () => repondre(i));
      etabli.append(l.el);
      lignes.push(l);
    });
    if (etapeConversion(q)) {
      // La place sous les deux nombres : hauteur intérieure de l'établi (sans ses marges), moins les nombres et les écarts.
      etabli.classList.add('avec-conv');
      const st = getComputedStyle(etabli);
      const interieur = etabli.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
      const hLignes = lignes.reduce((h, l) => h + l.el.getBoundingClientRect().height, 0) + (parseFloat(st.rowGap) || 0) * lignes.length;
      etabli.append(elementConversion(q, { W: etabli.clientWidth - 24, H: Math.max(70, interieur - hLignes - 4) }));
    }
    if (etapeChiffres(q)) {
      const hLignes = lignes.reduce((h, l) => h + l.el.getBoundingClientRect().height, 0);
      const dessous = etabli.clientHeight - hLignes - 40;
      const largeur = etabli.clientWidth - 24;
      // Largeur réelle du texte (« 1 m ＝ 100 cm » est sur deux lignes : on prend les mots, pas les blocs).
      const texte = (el) => {
        const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let g = Infinity;
        let d = -Infinity;
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
          if (!n.textContent.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(n);
          const b = r.getBoundingClientRect();
          g = Math.min(g, b.left);
          d = Math.max(d, b.right);
        }
        return d > g ? d - g : 0;
      };
      const etiquettes = Math.max(...lignes.map((l) => texte(l.etiq))) + 28;
      // Pas assez de hauteur sous les nombres (petit téléphone) : le tableau va à droite, à la place des barres.
      const aDroite = dessous < 3.1 * 52 + 20 && largeur - etiquettes > 120;
      const tableau = elementChiffres(q, aDroite
        ? { unite: 'cm', W: largeur - etiquettes, H: etabli.clientHeight - 24, etroit: true }
        : { unite: 'cm', W: largeur, H: Math.max(130, dessous) });
      etabli.append(tableau);
      // À droite : les lignes (qu'on touche pour répondre) s'arrêtent avant le tableau, sans passer dessous.
      if (aDroite) lignes.forEach((l) => { l.el.style.width = `${Math.max(etiquettes - 8, etabli.clientWidth - tableau.offsetWidth - 36)}px`; });
    }
    etabli.append(zoneReperes);
    if (q.exemplesVus) {
      etabli.classList.add('avec-conv');
      const st = getComputedStyle(etabli);
      const interieur = etabli.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
      const hLignes = lignes.reduce((h, l) => h + l.el.getBoundingClientRect().height, 0) + (parseFloat(st.rowGap) || 0) * lignes.length;
      // Petit écran : la carte prend la place des deux nombres (elle les écrit, la bonne réponse en vert).
      const serre = interieur - hLignes < 170;
      if (serre) lignes.forEach((l) => { l.el.hidden = true; });
      etabli.append(elementExemples(q, { H: serre ? interieur - 4 : interieur - hLignes - 4 }));
      etabli.append(zoneReperes);
      majBoutonAide();
      return;
    }
    if (barres) dimensionner();
    if (q.preuve) afficherPreuve();
    else if (q.indices && barres) afficherReperes();
    majBoutonAide();
    return;
  }

  if (q.type === 'tehon') {
    const zone = document.createElement('div');
    zone.className = 'zone-modele';
    const l = creerLigne(q.modele, false, [TEHON]);
    l.el.classList.add('modele');
    l.modele = true;
    zone.append(l.el);
    etabli.append(zone);
    lignes.push(l);
  }

  q.objets.forEach((objet, i) => {
    const interactif = q.type !== 'phrase';
    const l = creerLigne(objet, interactif);
    l.index = i;
    if (interactif) {
      l.el.setAttribute('aria-label', `${i + 1}ばんめ${reglages.noms ? ` ${objet.yomi}` : ''}`);
      if (q.resolu && i === q.bonne) l.el.classList.add('juste');
      if (q.essais.has(i)) l.el.classList.add('essaye');
      activable(l.el, () => repondre(i));
    }
    etabli.append(l.el);
    lignes.push(l);
  });

  etabli.append(zoneReperes);

  dimensionner();

  if (q.type === 'phrase') rendrePhrase();
  if (q.preuve) afficherPreuve();
  else if (q.indices) afficherReperes();
  majBoutonAide();
}

function afficherRappel(q) {
  const rappel = $('rappel');
  rappel.innerHTML = htmlMots(rappelDe(q));
  rappel.dataset.parole = versParole(lecture(rappelDe(q)));
  rappel.hidden = false;
}

/* ----- Aides : « わからない » (toutes les questions), « そろえる » (objets libres), « うつす » (verser) ----- */

function messageAide(q) {
  if (q.type === 'mesures') {
    if (q.mixte && q.aide === 1) {
      const g = q.valeurs.find((v) => v.grande);
      return [segValeur(g), 'は ', segU(g.val, uniteDe(q.theme)), '。'];
    }
    return q.theme === 'omosa' ? tp('mv.aidePoids') : tp('mv.aideLiquide');
  }
  if (q.mixte && q.aide === 1) {
    const m = q.valeurs.find((v) => v.m);
    return [segValeur(m), 'は ', segValeur(valeurCm(m.cm)), '。'];
  }
  return PHRASES.barres;
}

const ICONE_AIDE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
export function majBoutonAide() {
  const q = courante();
  const bouton = $('btn-aide');
  let texte = '';
  if (q.type === 'tuto') texte = 'とばす';
  if (reglages.aide && !q.resolu) {
    if (q.type === 'libre' && !q.aligne) texte = 'そろえる';
    if (q.type === 'transvaser' && q.etape === 'avant') texte = 'うつす';
  }
  bouton.innerHTML = texte ? `${ICONE_AIDE}${echapper(texte)}` : '';
  bouton.hidden = !texte;
  $('btn-sais-pas').hidden = !reglages.aide || q.resolu || q.type === 'tuto';
}

export function avancerAide() {
  const q = courante();
  if (q.type === 'tuto') {
    q.etape = q.etapes.length - 1;
    suivant();
    return;
  }
  if (q.resolu) return;
  if (q.type === 'libre') {
    aligner();
    $('retour').innerHTML = htmlMots(PHRASES.soroeta);
    $('retour').classList.remove('ok');
    parlerPuisRelancer(PHRASES.soroeta, q);
    majBoutonAide();
    return;
  }
  if (q.type === 'transvaser') {
    if (q.etape !== 'avant') return;
    q.etape = 'apres';
    rendreQuestion();
    const m = [...ouVerser(q), ' うつしたよ。 うつしても かさは かわらないよ。'];
    $('retour').innerHTML = htmlMots(m);
    $('retour').classList.remove('ok');
    parlerPuisRelancer(m, q);
    majBoutonAide();
  }
}

export function repondre(reponse) {
  const q = courante();
  if (q.resolu || q.essais.has(reponse)) return;
  if (q.type === 'ordre') {
    repondreOrdre(q, reponse);
    return;
  }

  if (reponse === q.bonne) {
    sons.succes();
    resoudre(q, [...PHRASES.seikai, ...explication(q)], true);
    return;
  }

  sons.oups();
  noterFaute(q, piegeDe(q, reponse));
  // Deviner faux dans 見た目と ちがう est le but du jeu : pas de « もう いっかい » à la première réponse.
  const devine = q.type === 'devine' && q.etape === 'devine';
  const debut = devine ? [] : presque(q, reponse) ? tp('presque') : tp('encore');
  // Deux réponses seulement : barrer la mauvaise donnerait l'autre. Elle reste donc un vrai choix (ni barrée,
  // ni grisée) ; l'aide doit faire comprendre. Une nouvelle erreur passe à l'aide suivante ; s'il n'en reste
  // plus, on montre la réponse et son explication.
  if (nombreDeChoix(q) === 2) {
    q.fautes = (q.fautes || 0) + 1;
    if (q.fautes > 1 && !resteUneAide(q)) {
      resoudre(q, [...tp('voirReponse'), ...explication(q)], false);
      return;
    }
    donnerAide(q, debut, reponse);
    return;
  }
  q.essais.add(reponse);
  donnerAide(q, debut, reponse);
}

// ならべよう : on touche la plus petite (ou la plus grande) de ce qui reste. Juste : elle glisse dans la
// rangée, la voix dit sa mesure et demande la suivante. Faux : l'aide avance (alignés / droite, puis la bonne).
function repondreOrdre(q, id) {
  if (q.duel && q.duel.etape === 'duel' && (id === 0 || id === 1)) {
    repondreDuel(q, id);
    return;
  }
  if (q.ordre.includes(id)) return;
  if (id !== prochainOrdre(q)) {
    sons.oups();
    noterFaute(q);
    donnerAide(q, presqueOrdre(q, id) ? tp('presque') : tp('encore'), id);
    return;
  }
  placerOrdre(q, id);
  if (q.ordre.length === q.items.length) {
    sons.succes();
    resoudre(q, [...PHRASES.seikai, ...explication(q)], true);
    return;
  }
  note(784, { duree: 0.14, volume: 0.12 });
  libererRetour();
  deroulement += 1;
  rendreQuestion();
  // Le message finit par la question : on ne la redemande pas.
  direMessage([...ditPlace(q, id), '。 ', ...consigneDe(q)]);
}

/* ----- ２つずつ くらべよう (ならべよう, nombres et prix : 1re aide) -----
   On touche la gagnante du duel (0 : à gauche, 1 : à droite). Juste : la perdante sort, et la suite (« つぎも
   くらべる？ » après le 1er duel, le duel suivant, ou la gagnante de tous). Faux : chiffre par chiffre (ou des
   tours de blocs pour deux petits nombres) ; encore faux, ou わからない : la réponse est montrée. */
function repondreDuel(q, r) {
  const d = q.duel;
  const id = idDuel(q, r);
  if (id === gagnanteDuel(q)) {
    sons.succes();
    finDuel(q, phraseDuel(q, 'ordre.duelGagne', id));
    return;
  }
  sons.oups();
  d.faute += 1;
  if (d.faute > 1) {
    finDuel(q, [...tp('encore'), ...phraseDuel(q, 'ordre.duelMontre', gagnanteDuel(q))]);
    return;
  }
  // Chiffre par chiffre (comme dans どっちが たかい？) ; il ne change pas les aides de la question.
  const aideMax = q.aideMax;
  preparerChiffres(q, valeurOrdre(q, d.a), valeurOrdre(q, d.b), q.sens === 'plus', q.aide);
  q.aideMax = aideMax;
  if (q.chiffres) {
    derouler(q, tp('encore'));
    rendreApresReponse(r);
    return;
  }
  d.tours = true;
  rendreQuestion();
  rendreApresReponse(r);
  direMessage([...tp('encore'), ...tp('ordre.duelBlocs'), ...consigneDe(q)]);
}
function montrerDuel(q, debut) {
  finDuel(q, [...debut, ...phraseDuel(q, 'ordre.duelMontre', gagnanteDuel(q))]);
}
function finDuel(q, debut) {
  gagnerDuel(q);
  rendreQuestion();
  const d = q.duel;
  direMessage(d.etape === 'fin' ? [...debut, ...phraseDuel(q, 'ordre.duelFin', d.champion)] : [...debut, ...consigneDe(q)]);
}
// « くらべる » : le duel suivant ; « もう いい » : retour à la question.
function suiteDuel(oui) {
  const q = courante();
  if (!q || q.resolu || !q.duel || q.duel.etape !== 'suite') return;
  if (oui) {
    continuerDuel(q);
    rendreQuestion();
    direMessage(consigneDe(q));
    return;
  }
  arreterDuel(q);
  rendreQuestion();
  direMessage([...tp('ordre.duelStop'), ...consigneDe(q)]);
}
brancherSuiteDuel(suiteDuel);

// Un message qui finit déjà par la question : écrit et dit, sans la redemander ensuite.
function direMessage(m) {
  deroulement += 1;
  clearTimeout(minuteurRelance);
  libererRetour();
  $('retour').innerHTML = htmlMots(m);
  $('retour').classList.remove('ok');
  parler(m);
}

// Les pièges qu'on reconnaît (pour le suivi des parents et de l'enseignant).
function piegeDe(q, reponse) {
  if (q.type === 'regle' && q.debut && reponse === q.debut + q.L) return 'bout';
  if (q.type === 'ikura' && reponse === q.pieces.length) return 'pieces';
  if (q.type === 'ecart' || q.type === 'manque') return piegeEcart(q, reponse);
  return '';
}

// Combien de réponses la question propose (2 : deux objets, deux nombres, ながい / みじかい…).
function nombreDeChoix(q) {
  if (Array.isArray(q.options)) return q.options.length;
  if (q.type === 'phrase') return 2;
  if (['nombre', 'mesures', 'comparer', 'prix'].includes(q.type) && Array.isArray(q.valeurs)) return q.valeurs.length;
  return Array.isArray(q.objets) ? q.objets.length : 0;
}

// Reste-t-il une aide à montrer (barres, conversion, chiffres, balance, verres identiques, objets alignés) ?
function resteUneAide(q) {
  return ((q.type === 'nombre' || q.type === 'mesures' || q.theme === 'kazu') && q.aide < q.aideMax)
    || (q.type === 'libre' && !q.aligne) || (q.type === 'transvaser' && q.etape === 'avant')
    || (q.type === 'devine' && q.etape === 'devine') || (q.type === 'regle' && q.aide < q.aideMax)
    || (q.theme === 'okane' && resteAideOkane(q)) || (['ordre', 'ecart', 'manque'].includes(q.type) && q.aide < q.aideMax);
}

// « おしい » n'est vrai que si la réponse était presque juste (14 pour 15, deux longueurs très proches) ;
// sinon on encourage sans exagérer : « もう いっかい！ ».
function presque(q, reponse) {
  if (q.theme === 'kazu') {
    if (q.type === 'comparer') return Math.abs(q.valeurs[0] - q.valeurs[1]) <= 2;
    if (q.type === 'compteur') return false;
    return Math.abs(reponse - q.bonne) <= 1;
  }
  if (q.type === 'lecture') return Math.abs(reponse - q.bonne) <= (q.pas || 10);
  if (q.type === 'regle') return Math.abs(reponse - q.bonne) <= 1;
  if (q.type === 'ecart' || q.type === 'manque') return presqueEcart(q, reponse);
  if (q.theme === 'okane') return presqueOkane(q, reponse);
  const mesure = (o) => (o ? (o.cm ?? o.val ?? o.ml) : null);
  const proches = (a, b) => a > 0 && b > 0 && Math.min(a, b) / Math.max(a, b) >= 0.85;
  if (q.type === 'tehon') return proches(mesure(q.objets[reponse]), mesure(q.modele));
  if (q.type === 'phrase') return proches(mesure(q.objets[0]), mesure(q.objets[1]));
  const liste = q.type === 'nombre' ? q.valeurs : q.objets;
  if (!Array.isArray(liste) || typeof reponse !== 'number') return false;
  return proches(mesure(liste[reponse]), mesure(liste[q.bonne]));
}

// Question résolue (trouvée, ou montrée après « わからない ») : explication, règle, preuve, つぎへ.
function resoudre(q, message, trouve) {
  libererRetour();
  noterResolue(q, trouve);
  if (q.type === 'ordre' && !trouve) completerOrdre(q);
  q.resolu = true;
  q.preuve = true;
  q.montree = !trouve;
  // Deviner / verser : la balance ou les verres identiques montrent pourquoi c'est juste.
  if (q.type === 'devine') q.etape = 'hakari';
  if (q.type === 'transvaser') q.etape = 'apres';
  q.messageFinal = message;
  $('retour').innerHTML = htmlMots(message);
  $('retour').classList.toggle('ok', trouve);
  afficherRappel(q);
  // Questions sur des nombres (cm, m と cm, g, kg と g, mL, L と mL) : tout de suite, deux choses réelles
  // de la même mesure (à la place des barres ou des balances), et la voix enchaîne « たとえば、 … ».
  q.exemples = q.type === 'nombre' || q.type === 'mesures' ? exemplesDe(q) : null;
  q.exemplesVus = Boolean(q.exemples);
  const dit = q.exemples ? [...message, ' ', ...phraseExemples(q, segValeur)] : message;
  q.messageFinal = dit;
  parler(dit);
  // Même trouvé du premier coup, on montre pourquoi c'est juste.
  if ((q.type === 'nombre' || q.type === 'mesures') && q.aide < q.aideMax) q.aide = q.aideMax;
  if (['nombre', 'mesures', 'regle', 'ordre', 'ecart', 'manque'].includes(q.type)) rendreQuestion();
  rendreApresReponse();
  if (q.type === 'libre') {
    q.indices = true;
    if (q.aligne) afficherPreuve(); else aligner();
  } else if (!q.exemplesVus && !['regle', 'ordre', 'ecart', 'manque'].includes(q.type)) {
    afficherPreuve();
  }
  majBoutonAide();
  $('btn-suivant').hidden = false;
}

// Après une erreur ou « わからない » : l'aide avance d'un cran (repères, balance, verres identiques,
// conversion puis barres…), le conseil s'affiche et se dit, puis la question est reposée.
function donnerAide(q, debut, erreur) {
  q.indices = true;
  noterAide(q);
  // ならべよう : les objets s'alignent, puis la bonne chose s'allume. Nombres et prix : ２つずつ くらべよう,
  // puis les tours (pièces de 10円 ou blocs), puis la bonne chose s'allume.
  if (q.type === 'ordre') {
    avancerAideOrdre(q);
    if (cartesOrdre(q) && q.aide === 1) {
      commencerDuel(q, erreur);
      rendreQuestion();
      direMessage([...debut, ...tp('ordre.duel'), ...consigneDe(q)]);
      majBoutonAide();
      return;
    }
    if (q.duel) arreterDuel(q);
    if (cartesOrdre(q) && q.aide === 2) {
      derouler(q, debut, 'tours');
      rendreApresReponse(erreur);
      majBoutonAide();
      return;
    }
    if (q.tours) q.tours = 'fini';
    deroulement += 1;
    libererRetour();
    rendreQuestion();
    const m = [...debut, ...sansOshii(messageOrdre(q), debut.length > 0)];
    $('retour').innerHTML = htmlMots(m);
    $('retour').classList.remove('ok');
    parlerPuisRelancer(m, q);
    rendreApresReponse(erreur);
    majBoutonAide();
    return;
  }
  if (erreur !== undefined) q.erreur = erreur;
  let message = q.type === 'tehon' ? PHRASES.oshiiTehon : PHRASES.oshii;
  if (q.type === 'libre') message = PHRASES.oshiiSoroe;
  if (estMV(q)) {
    // La balance se montre, ou l'on verse dans des verres identiques.
    if (q.type === 'devine' && q.etape === 'devine') q.etape = 'hakari';
    if (q.type === 'transvaser' && q.etape === 'avant') {
      q.etape = 'apres';
      q.versePourErreur = true;
    }
    message = q.type === 'mesures' ? regleMV(q.theme, q.demande) : messageErreurMV(q);
  }
  if (q.theme === 'kazu' && q.aide < q.aideMax) {
    q.aide += 1;
    message = etapeChiffres(q) ? [] : aideKazu(q);
    rendreQuestion();
  } else if ((q.type === 'nombre' || q.type === 'mesures') && q.aide < q.aideMax) {
    q.aide += 1;
    message = etapeChiffres(q) || etapeConversion(q) ? [] : messageAide(q);
    rendreQuestion();
  } else if (q.type === 'devine' || q.type === 'transvaser') {
    rendreQuestion();
  }
  // La règle : 1re aide (le 0, et l'objet qui glisse jusqu'au 0), 2e aide (compter les cm) ; ensuite, un conseil.
  let sequence = null;
  if (q.type === 'regle' || q.type === 'ecart' || q.type === 'manque') {
    if (q.aide < q.aideMax) {
      q.aide += 1;
      sequence = q.type === 'regle' ? 'regle' : 'ecart';
    } else {
      message = q.type === 'regle' ? messageRegle() : messageEcart(q);
    }
  }
  // おかね : ranger et compter les pièces, comparer avec le prix (déroulés) ; la pièce à donner (はらって みよう).
  if (q.theme === 'okane' && q.type !== 'manque') {
    if (avancerAideOkane(q)) sequence = 'okane';
    else message = messageErreurMV(q);
    rendreQuestion();
  }
  if (sequence) {
    derouler(q, debut, sequence);
  } else if (etapeChiffres(q) && !q.chiffres.pret && q.chiffres.choix === null) {
    // Chiffre par chiffre : la voix et l'image avancent ensemble, morceau par morceau.
    derouler(q, debut);
  } else if (etapeConversion(q) && !q.conv?.fini) {
    // 1 m ＝ 100 cm (1 kg ＝ 1000 g, 1 L ＝ 1000 mL) : montré, pas seulement dit.
    derouler(q, debut, 'conversion');
  } else {
    // Un conseil arrête un déroulement en cours (sinon il continuerait d'écrire par-dessus).
    deroulement += 1;
    libererRetour();
    message = [...debut, ...sansOshii(message, debut.length > 0)];
    $('retour').innerHTML = htmlMots(message);
    $('retour').classList.remove('ok');
    parlerPuisRelancer(message, q);
  }
  rendreApresReponse(erreur);
  if (q.type === 'libre') {
    if (q.aligne) afficherReperesLibre(); else aligner();
  }
  majBoutonAide();
}
// Un conseil venu d'ailleurs (はらって みよう : trop d'argent sur le plateau) : écrit, dit, puis la question revient.
export function conseiller(q, message) {
  deroulement += 1;
  libererRetour();
  $('retour').innerHTML = htmlMots(message);
  $('retour').classList.remove('ok');
  parlerPuisRelancer(message, q);
}
// Les conseils commencent souvent par « おしい！ » : on l'enlève (il est ajouté seulement après une erreur).
// tout : un autre préfixe prend sa place (« もう いっかい！ », « だいじょうぶ！ ») ; on retire alors aussi le premier mot
// d'un texte personnalisé s'il finit par « ！ » (« ざんねん！ … »), pour ne pas dire « もう いっかい！ ざんねん！ ».
export function sansOshii(m, tout = false) {
  const [premier, ...reste] = m;
  if (typeof premier !== 'string') return m;
  const prefixe = premier.startsWith('おしい！') ? 'おしい！' : tout ? (premier.match(/^[^\s！。、？]{1,8}！/) || [''])[0] : '';
  if (!prefixe) return m;
  const suite = premier.slice(prefixe.length).trimStart();
  return suite ? [suite, ...reste] : reste;
}

/* ----- Reposer la question après une aide -----
   Quand la voix a fini le conseil (« ぼうで くらべて みよう。 ») et que rien d'autre n'a été dit
   pendant 2,5 s, la question revient : « では、 どっちが みじかい？ ». */
let minuteurRelance = 0;
function parlerPuisRelancer(message, q) {
  clearTimeout(minuteurRelance);
  let numero = 0;
  parler(message, () => {
    if (paroles !== numero) return;
    clearTimeout(minuteurRelance);
    minuteurRelance = setTimeout(() => {
      if (paroles !== numero || q !== courante() || q.resolu || ecranActuel !== 'question') return;
      // Le chiffre n'est pas encore choisi : on redemande les deux chiffres, pas la question elle-même.
      const relance = ['では、 ', ...(etapeChiffres(q) && q.chiffres.choix === null ? questionChiffres(q) : consigneDe(q))];
      $('retour').insertAdjacentHTML('beforeend', ` ${htmlMots(relance)}`);
      parler(relance);
    }, 2500);
  });
  numero = paroles;
}

/* ----- Comparer chiffre par chiffre : la voix collée à l'image -----
   Chaque morceau (etapesChiffres) commence par son geste — la flèche glisse, les chiffres battent, le ＝
   apparaît — et la voix le dit en même temps ; le texte s'écrit au fil de la voix. Le morceau suivant part
   quand la voix a fini (ou, si elle ne le signale pas, après un temps de secours). Toucher un chiffre,
   わからない ou la bonne réponse arrêtent le déroulement. */
let deroulement = 0;
// sorte : 'chiffres' (comparer chiffre par chiffre), 'conversion' (1 m ＝ 100 cm…) ou 'regle' (lire la ものさし).
const DEROULEMENTS = {
  chiffres: { etapes: etapesChiffres, faire: faireEtape, encore: (q) => etapeChiffres(q) && q.chiffres.choix === null },
  conversion: { etapes: etapesConversion, faire: faireConversion, encore: etapeConversion },
  regle: { etapes: etapesRegle, faire: faireRegle, encore: (q, aide) => !q.resolu && q.aide === aide },
  okane: { etapes: etapesOkane, faire: faireOkane, encore: (q, aide) => !q.resolu && q.aide === aide },
  ecart: { etapes: etapesEcart, faire: faireEcart, encore: (q, aide) => !q.resolu && q.aide === aide },
  tours: { etapes: etapesTours, faire: faireTours, encore: (q, aide) => !q.resolu && q.aide === aide },
};
function derouler(q, prefixe = [], sorte = 'chiffres') {
  clearTimeout(minuteurRelance);
  const chiffres = sorte === 'chiffres';
  const d = DEROULEMENTS[sorte];
  const etapes = d.etapes(q);
  const faire = d.faire;
  const aide = q.aide;
  const numero = ++deroulement;
  let texte = [];
  // La place du texte est réservée dès le début (le plus long des morceaux d'une même colonne) : le texte
  // qui s'allonge ne change pas la taille de l'établi, qui sinon se redessinerait et couperait les gestes.
  const retour = $('retour');
  const groupes = [];
  etapes.forEach((e, i) => {
    if (e.nouveau || !groupes.length) groupes.push([]);
    groupes[groupes.length - 1].push(...(i === 0 ? [...prefixe, ...e.dire] : e.dire));
  });
  let haut = 0;
  groupes.forEach((g) => {
    retour.innerHTML = htmlMots(g);
    haut = Math.max(haut, retour.offsetHeight);
  });
  retour.innerHTML = '';
  retour.style.minHeight = `${haut}px`;
  // L'établi vient de rapetisser : on redessine tout de suite à la bonne taille, et on laisse passer le
  // redessin automatique (ResizeObserver) avant le 1er geste, pour qu'il ne coupe pas une animation.
  rendreQuestion();
  const encore = () => numero === deroulement && q === courante() && ecranActuel === 'question' && d.encore(q, aide);
  const morceau = (i) => {
    if (!encore() || i >= etapes.length) return;
    const e = etapes[i];
    const debut = performance.now();
    if (faire(q, e)) rendreQuestion();
    const dire = i === 0 ? [...prefixe, ...e.dire] : e.dire;
    texte = e.nouveau && i > 0 ? [...dire] : [...texte, ...dire];
    $('retour').innerHTML = htmlMots(texte);
    $('retour').classList.remove('ok');
    // Le dernier morceau (« どっちが 大きい？ », « 2 m は 200 cm。 ») : la question revient si personne ne répond.
    if (i === etapes.length - 1) {
      if (!chiffres) libererRetour();
      if (e.question) parler(dire);
      else parlerPuisRelancer(dire, q);
      return;
    }
    let fait = false;
    const suite = () => {
      if (fait) return;
      fait = true;
      clearTimeout(secours);
      // Un geste qui dure (on compte 10, 20 … 100) : on attend qu'il soit fini, même si la voix a fini avant.
      setTimeout(() => morceau(i + 1), Math.max(250, (e.duree || 0) - (performance.now() - debut) + 250));
    };
    const secours = setTimeout(suite, Math.max(1800, e.duree || 0, lecture(dire).length * 230) + 1200);
    parler(dire, suite);
  };
  setTimeout(() => morceau(0), 220);
}

/* ----- Comparer chiffre par chiffre : on a touché un chiffre (ou わからない) -----
   Le message conclut (« 7の ほうが 大きい。 だから 73の ほうが 大きい かず。 ») et la question revient. */
function montrerChiffre(q, r, sansSavoir = false) {
  libererRetour();
  const c = q.chiffres;
  c.choix = r;
  c.juste = !sansSavoir && r === rangGagnant(c);
  c.montre = sansSavoir;
  if (!sansSavoir) (c.juste ? sons.succes : sons.oups)();
  const m = messageChoixChiffre(q);
  const message = sansSavoir ? [...tp('daijoubu'), ...sansOshii(m, true)] : m;
  rendreQuestion();
  $('retour').innerHTML = htmlMots(message);
  $('retour').classList.toggle('ok', c.juste);
  parlerPuisRelancer(message, q);
}
brancherChoixChiffre((r) => {
  const q = courante();
  if (etapeChiffres(q) && q.chiffres.choix === null) montrerChiffre(q, r);
});
brancherReponseChiffres((r) => {
  const q = courante();
  if (etapeChiffres(q) && q.chiffres.choix !== null) repondre(r);
});

/* ----- わからない -----
   1re fois (et tant qu'il reste une aide : barres, balance, verres…) : « だいじょうぶ！ » et un conseil.
   Ensuite : la réponse, montrée avec sa preuve, sans reproche ; on passe à la suite avec つぎへ. */
export function nePasSavoir() {
  const q = courante();
  if (q.resolu) return;
  q.sansSavoir = (q.sansSavoir || 0) + 1;
  noterSansSavoir(q);
  if (etapeChiffres(q) && q.chiffres.choix === null) {
    montrerChiffre(q, rangGagnant(q.chiffres), true);
    return;
  }
  // Pendant les duels : la gagnante est montrée (et l'on continue) ; « つぎも くらべる？ » : on continue.
  if (q.type === 'ordre' && q.duel) {
    if (q.duel.etape === 'duel') montrerDuel(q, tp('daijoubu'));
    else if (q.duel.etape === 'suite') suiteDuel(true);
    else direMessage(phraseDuel(q, 'ordre.duelFin', q.duel.champion));
    return;
  }
  const resteAide = resteUneAide(q);
  if (q.sansSavoir === 1 || resteAide) {
    donnerAide(q, tp('daijoubu'));
    return;
  }
  resoudre(q, [...tp('voirReponse'), ...explication(q)], false);
}

function rendreApresReponse(erreur) {
  const q = courante();
  rendreProgression();
  if (estMV(q) || ['regle', 'ordre', 'ecart'].includes(q.type)) {
    cibles.forEach((c) => {
      c.el.classList.toggle('juste', q.resolu && c.index === q.bonne);
      c.el.classList.toggle('essaye', q.essais.has(c.index));
      if (erreur === c.index) {
        c.el.classList.remove('secoue');
        void c.el.offsetWidth;
        c.el.classList.add('secoue');
      }
    });
    return;
  }
  if (q.type === 'libre') {
    libres.forEach((item) => {
      item.el.classList.toggle('juste', q.resolu && item.index === q.bonne);
      item.el.classList.toggle('essaye', q.essais.has(item.index));
    });
    return;
  }
  lignes.forEach((l) => {
    if (l.modele || l.index === undefined || q.type === 'phrase') return;
    l.el.classList.toggle('juste', q.resolu && l.index === q.bonne);
    l.el.classList.toggle('essaye', q.essais.has(l.index));
    if (erreur === l.index) {
      l.el.classList.remove('secoue');
      void l.el.offsetWidth;
      l.el.classList.add('secoue');
    }
  });
  if (q.type === 'phrase') rendrePhrase();
  if (q.indices) afficherReperes();
}

export function suivant() {
  const q = courante();
  if (q.type === 'tuto' && q.etape < q.etapes.length - 1) {
    q.etape += 1;
    afficherQuestion();
    return;
  }
  if (session.index >= session.questions.length - 1) {
    afficherFin();
    return;
  }
  session.index += 1;
  afficherQuestion();
}

function afficherFin() {
  const n = session.questions.filter((q) => q.type !== 'tuto').length;
  terminer('question', tp('finSerie', { 数: n }));
}
