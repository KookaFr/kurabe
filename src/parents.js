/* ======================================================================
   Espace parents (français / japonais)
   ====================================================================== */

import { ACTIVITES, numeroAffiche, ordreTheme, themeDe, THEMES } from './accueil.js';
import { VERSION } from './version.js';
import { appliquerAnimations } from './ecrans.js';
import { $, echapper } from './outils.js';
import { definirPhotos, photos, urlPhoto, urlsPhotos } from './photos.js';
import { plateforme } from './plateforme.js';
import { effacerProgres, nombreFaites } from './progres.js';
import {
  bilan, compteRendu, dateCourte, effacerSuivi, libellePiege, nombreSeries, nomActivite, nomTheme, textesSuivi, themeDeN,
} from './suivi.js';
import { A_COMPTER } from './questions/kazu.js';
import { ecrireReglages, reglages } from './reglages.js';
import { compteursActifs, htmlMots, lecture, PHRASES, TOUS_COMPTEURS } from './texte.js';
import {
  definirTextePerso, exempleTexte, exporterCSV, GROUPES_TEXTES, importerCSV, textePerso, TEXTES_PERSO, texteActuel, toutRetablir,
  variablesDe,
} from './textes-perso.js';
import { majBoutonsLire, parler, VOIX_HOMME, voixGrave, voixJa, voixJaponaise } from './voix.js';

const TEXTES = {
  fr: {
    titre: 'Réglages pour les parents',
    fermer: 'Retour',
    langue: 'Langue de cette page',
    questions: 'Questions et aides',
    sousActivites: 'Choisir les activités montrées à l’élève',
    sousQuestions: 'Nombre de questions, écriture, aides, compteurs, balance',
    progresTitre: 'Progression de l’élève',
    sousPhotos: 'Utiliser des photos d’objets de la maison',
    sousVoix: 'Voix (femme ou homme), vitesse, sons',
    sousToucher: 'Temps d’appui, touchers répétés, animations',
    sousTextes: 'Changer les phrases que dit l’application',
    sousIpad: 'Installer l’application, bloquer l’écran',
    activites: 'Activités proposées',
    activitesAide: 'Gardez au moins une activité. Commencez par la 1, puis ajoutez les autres quand elle est réussie.',
    nbQuestions: 'Questions par série',
    ecriture: 'Écriture',
    lireUnites: 'Lecture des unités en petit au-dessus des symboles (グラム sur g, センチ sur cm…)',
    toucherLire: 'Lecture au toucher (pour qui ne lit pas) : toucher une phrase la fait lire ; avec le bouton 👆, toucher un bouton le lit au lieu de l’activer',
    hiragana: 'Hiragana seuls',
    kanji: 'Kanji avec furigana',
    nombreMax: 'べんきょう : nombres jusqu’à',
    compter: 'べんきょう : la voix compte à chaque ＋1 / −1',
    etudeAide: 'Dans « べんきょう », votre enfant tire le ruban (n’importe où sur la zone, pas seulement sur la poignée) ou utilise les gros boutons ＋1 / −1. Chaque centimètre ajouté ou retiré apparaît comme un bloc numéroté. Dans « のばして みよう », la poignée bleue sous le ruban change le premier nombre sans changer le second. Avec des nombres plus grands, le geste doit être plus précis.',
    aide: 'Boutons d’aide (わからない, そろえる, うつす)',
    aideAide: 'Activités 6 et 7 : l’aide convertit d’abord dans la même unité (1 m ＝ 100 cm), puis dessine des barres à l’échelle. Activités 8 et 9 : elle fait glisser les objets jusqu’à la ligne de départ. Elle apparaît aussi d’elle-même après une erreur.',
    aideMV: 'Nombres (かず) : chaque nombre est écrit avec sa lecture en hiragana (3 さん, 23 にじゅうさん, 300 さんびゃく). « いくつ？ » : compter jusqu’à 5, puis 10, en rangées de 5 puis en désordre ; la preuve numérote les objets dans l’ordre. « よみかた » : chiffre → hiragana puis l’inverse (1–10, 11–20, jusqu’à 99). Les dizaines sont partout des cadres de 10 pleins (« 10の まとまり »), comptés 10, 20, 30… ; les unités sont les « ばら ». Les leçons utilisent aussi les plaques de 100 ; la voix dit le nombre à chaque jeton posé. « いくつ？ » demande avec le bon compteur (いぬは なんびき？, えんぴつは なんぼん？, りんごは なんこ？) et les réponses montrent la lecture (3びき さんびき). « かぞえかた » : d’abord choisir le compteur d’une chose (いきもの → ひき, ほそながい もの → ほん, うすい もの → まい, のりもの → だい, ひと → にん, ほん・ノート → さつ), puis la bonne lecture quand le son change (いっぽん, さんぼん, ろっぽん, はっぽん, じゅっぽん ; ひとり, ふたり). Les compteurs travaillés se choisissent plus bas (こ, ひき, ほん au départ). Après une erreur ou « わからない », l’aide décompose le nombre (16 ＝ 10 と 6 : « じゅう » et « ろく ») ou fait compter les 10 ; « おしい » n’est dit que si la réponse était presque juste. Masses : la balance de cuisine (はかり) est l’instrument principal. « はりで くらべる » compare deux balances sans aucun nombre ; « みためと ちがう » : l’élève devine d’abord (un gros objet peut être léger), puis les balances vérifient ; « はかりを よもう » : lire l’aiguille (centaines, puis 50, puis dizaines). Leçons guidées (l’élève pose ou enlève les objets en les touchant, puis la voix explique) : « はかりの よみかた », « g と kg » (1円玉 ＝ 1 g … 1 kg ＝ 1000 g), puis l’entraînement « はかって みよう ». La rubrique « ね、しっていた？（むかしは…）» rassemble la culture : la balance à plateaux (てんびん, avec son exercice et « つりあわせよう »), 匁 et la pièce de 5 円, et pour les longueurs あた／ひろ et 尺／寸, pour les liquides 合／升. Masses 5 et 6, liquides 4 et 5 : l’aide convertit d’abord dans la même unité (1 kg ＝ 1000 g, 1 L ＝ 1000 mL), puis montre des balances de cuisine ou des verres doseurs. « うつして くらべよう » : le bouton « うつす » (ou une erreur) verse les deux récipients dans des verres identiques. « つりあわせよう » : on touche le bac pour poser une つみき (jusqu’à 20) ou une おもり (1 g et 10 g, ou 10 g et 100 g jusqu’à 1000), on touche un poids sur le plateau pour le reposer ; les poids sont rangés par 5, une sorte par rangée, les plus lourds en bas, et l’égalité les compte (10 g × 9 ＋ 1 g × 7 ＝ 97 g) ; la balance penche moins quand on approche. « はかって いれよう » : on glisse le doigt vers le haut ou le bas ; la taille du verre doseur (200 mL, 500 mL, 1 L) se choisit en haut de l’écran.',
    theme_kazu: 'Nombres (かず)',
    compteurs: 'Compteurs travaillés (かぞえかた ; « いくつ？ » ne compte que des choses qui utilisent ces compteurs)',
    exemple: 'Exemple guidé avant la 1re question (« れい » : 10の まとまり)',
    textes: 'Textes des aides et des indices',
    textesAide: 'Vous pouvez changer les mots des aides, des indices, des règles et des encouragements, pour qu’ils ressemblent à ceux de l’école ou de la maison. Écrivez 漢字《かんじ》 pour un kanji avec sa lecture. Gardez les parties entre accolades ({数}…) : l’appli les remplace (par exemple par le nombre). « 10 g », « 200 mL » : la voix dit aussi l’unité. Un texte vide revient au texte d’origine. Pour préparer les textes sur un ordinateur : « Exporter » donne un fichier tableur (Excel, Numbers, Google Sheets) ; écrivez vos textes dans la colonne 新しい文, enregistrez au format CSV, puis « Importer » (ici ou sur un autre appareil).',
    groupe_general: 'Partout',
    groupe_kazu: 'Nombres (かず)',
    groupe_nagasa: 'Longueurs (ながさ)',
    groupe_mv: 'Masses et liquides (おもさ・かさ)',
    groupe_okane: 'L’argent (おかね)',
    exporter: 'Exporter (tableur)',
    importer: 'Importer',
    toutRetablir: 'Tout rétablir',
    confirmerRetablir: 'Remettre tous les textes d’origine ?',
    progres: 'Activités terminées par l’élève (cochées sur l’accueil) : {n}',
    progresEffacer: 'Remettre la progression à zéro',
    progresConfirmer: 'Enlever toutes les coches de l’accueil ?',
    suiviAide: 'Pour chaque question : trouvée du premier coup, trouvée après une erreur ou une aide, ou réponse montrée (わからない). Tout reste sur cet appareil ; le compte rendu part seulement si vous le partagez (LINE, e-mail…), par exemple avec l’enseignant.',
    suiviSous: '{q} questions · {p} % du premier coup',
    suiviVide: 'Pas encore de questions enregistrées',
    suiviPeriode: 'Période',
    jours7: '7 derniers jours',
    jours30: '30 derniers jours',
    tout: 'Tout',
    legende1: 'du premier coup',
    legende2: 'après une erreur ou une aide',
    legende3: 'réponse montrée',
    suiviLecons: 'Leçons finies',
    dernieres: 'Dernières séries',
    interrompue: 'interrompue',
    leconFinie: 'leçon finie',
    surPremier: '{p} sur {q} du premier coup',
    voirCompteRendu: 'Voir le compte rendu',
    suiviLangue: 'Langue du compte rendu',
    partager: 'Partager le compte rendu',
    copier: 'Copier',
    copie: 'Copié. Vous pouvez le coller dans LINE ou un e-mail.',
    partage: 'Partagé.',
    copieImpossible: 'Copie impossible : sélectionnez le texte du compte rendu ci-dessus.',
    effacerSuivi: 'Effacer le suivi',
    confirmerSuivi: 'Effacer tout le suivi de l’élève ? (Les réglages ne changent pas.)',
    tendHausse: 'en progrès',
    tendBaisse: 'en baisse',
    retablir: 'Rétablir',
    ecouterTexte: 'Écouter',
    original: 'Texte d’origine :',
    variables: 'Remplacé par l’appli :',
    modifies: '{n} modifié(s)',
    importOk: '{n} texte(s) importé(s).',
    importRien: 'Aucun texte reconnu dans ce fichier (il faut les colonnes キー et 新しい文).',
    importEchec: 'Les textes sont lus, mais l’appareil a refusé de les enregistrer (stockage plein ou navigation privée) : ils seront perdus à la fermeture.',
    balance: 'Balance de cuisine (はかり)',
    balanceAiguille: 'À aiguille',
    balanceNumerique: 'Numérique (chiffres)',
    balanceAide: 'Numérique : un écran à chiffres, comme les balances de cuisine actuelles. 「はりで くらべる」 devient alors 「すうじで くらべる」 (on compare les nombres affichés) ; la balance numérique sert aussi dans 「見た目と ちがう」, 「いちばん おもいのは？」, l’aide de 「g で くらべる」 et 「kg と g」, et les leçons 「g と kg」 et 「はかって みよう」. 「はかりを よもう」 et 「はかりの よみかた」 gardent toujours l’aiguille : on y apprend à la lire.',
    theme_nagasa: 'Longueurs (ながさ)',
    theme_omosa: 'Masses (おもさ)',
    theme_kasa: 'Liquides (かさ)',
    noms: 'Afficher le nom des objets',
    court: 'Demander aussi « le plus court » (短い)',
    courtAide: 'Les élèves confondent souvent « long » et « court » : activez-le quand « long » est acquis.',
    oui: 'Oui',
    non: 'Non',
    photos: 'Photos d’objets de la maison',
    photosAide: 'Posez l’objet à l’horizontale sur un fond uni (une feuille blanche) et photographiez-le d’au-dessus. Mesurez-le avec une règle : l’outil l’affiche ensuite à la bonne échelle. Variez les longueurs (par exemple 5, 10, 15 et 25 cm) : les questions faciles demandent des objets très différents. Vous pouvez aussi le peser sur la balance de cuisine (en g), ou noter la contenance écrite sur une bouteille ou une brique (en mL) : la photo apparaîtra alors aussi dans les questions sur les masses ou les liquides.',
    photosUsage: 'Utiliser les photos dans les questions',
    jamais: 'Jamais',
    melange: 'Avec les dessins',
    toujours: 'Dès que possible',
    prendre: 'Prendre une photo',
    galerie: 'Choisir dans la galerie',
    aucune: 'Aucune photo pour l’instant. Il en faut au moins deux pour qu’elles apparaissent dans les questions.',
    prive: 'Les photos restent sur cet appareil. Elles ne sont envoyées nulle part.',
    stockage: 'Ici, les photos ne pourront pas être gardées après fermeture de la page (stockage indisponible).',
    supprimer: 'Supprimer',
    confirmer: 'Supprimer ?',
    annuler: 'Annuler',
    voix: 'Voix et sons',
    vitesse: 'Vitesse de la voix',
    lente: 'Lente',
    normale: 'Normale',
    rapide: 'Rapide',
    sons: 'Sons',
    ecouter: 'Écouter la voix',
    genreVoix: 'Voix',
    femme: 'Femme',
    homme: 'Homme',
    voixPrecise: 'Voix japonaises installées sur cet appareil',
    voixAuto: 'Automatique',
    voixGrave: 'Aucune voix japonaise d’homme n’est installée sur cet appareil : la voix habituelle est rendue plus grave. Pour une vraie voix d’homme : sur iPad, Réglages › Accessibilité › Contenu énoncé › Voix › Japonais › Otoya (ou Hattori), puis revenir ici ; sur Android (Samsung), Paramètres › Gestion globale › Synthèse vocale › réglages du moteur (Google ou Samsung) › Japonais : choisir une voix d’homme si le moteur en propose une.',
    sansVoix: 'Aucune voix japonaise trouvée. Sur iPad : Réglages › Accessibilité › Contenu énoncé › Voix › Japonais. Sur Android (Samsung) : Paramètres › Gestion globale › Synthèse vocale, puis installez la voix japonaise du moteur choisi.',
    toucher: 'Toucher',
    dureeAppui: 'Temps d’appui pour valider',
    immediat: 'Immédiat',
    antiRebond: 'Ignorer les touchers répétés',
    rebondMeme: '0,3 s (même bouton)',
    verser: 'Verser (はんぶんこ, まぜて みよう)',
    verserMaintenir: 'En appuyant',
    verserTouche: 'Par touches de 20 mL',
    animations: 'Animations',
    animAuto: 'Comme l’appareil',
    animReduites: 'Réduites',
    ipad: 'Sur la tablette ou le smartphone',
    version: 'Version',
    chercherMaj: 'Chercher une nouvelle version',
    majCherche: 'Recherche… (téléchargement de la nouvelle version s’il y en a une)',
    majAJour: 'C’est la dernière version.',
    majNouvelle: 'Une nouvelle version est prête (elle se met aussi en place toute seule au retour à l’accueil).',
    majInstaller: 'Mettre à jour maintenant',
    majHorsLigne: 'Impossible de vérifier : l’appareil n’est pas connecté à Internet.',
    majImpossible: 'Les mises à jour sont automatiques ici (pas d’installation hors ligne).',
    ipadAide: 'iPad : Safari › Partager › « Sur l’écran d’accueil ». Pour empêcher de sortir de l’outil : Réglages › Accessibilité › Accès guidé. Android (Samsung) : Chrome › menu ⋮ › « Ajouter à l’écran d’accueil » ou « Installer l’application ». Pour bloquer l’écran sur l’outil : Paramètres › Sécurité › Épingler les applications. Les photos ajoutées restent sur l’appareil où elles ont été prises : ajoutez-les sur chaque appareil.',
    photoTitre: 'Nouvelle photo',
    recadrer: 'Encadrez l’objet exactement d’un bout à l’autre : la largeur du cadre correspond à sa longueur.',
    tourner: 'Tourner',
    autre: 'Autre photo',
    suivant: 'Suivant',
    retour: 'Retour',
    enregistrer: 'Enregistrer',
    infos: 'Nom et mesures de l’objet',
    yomi: 'Nom en hiragana (obligatoire)',
    kanjiChamp: 'Nom en kanji (facultatif)',
    cm: 'Longueur réelle en cm',
    cmAide: 'Mesurez l’objet avec une règle, d’un bout à l’autre (facultatif si vous indiquez un poids ou une contenance).',
    erreurYomi: 'Écrivez le nom de l’objet en hiragana.',
    erreurCm: 'Indiquez une longueur entre 1 et 300 cm.',
    erreurMesure: 'Indiquez au moins une mesure : longueur, poids ou contenance.',
    erreurG: 'Indiquez un poids entre 1 et 5000 g.',
    erreurMl: 'Indiquez une contenance entre 10 et 5000 mL.',
    g: 'Poids en g (balance de cuisine)',
    gAide: 'Facultatif : pour les questions sur les masses.',
    ml: 'Contenance en mL (écrite sur l’étiquette)',
    mlAide: 'Facultatif : pour « うつして くらべよう » (verser dans des verres identiques).',
    erreurImage: 'Cette image n’a pas pu être lue. Essayez une autre photo.',
  },
  ja: {
    titre: '保護者の方の設定',
    fermer: '戻る',
    langue: 'このページの言語',
    questions: '問題とヒント',
    sousActivites: '子どもに見せる問題を選ぶ',
    sousQuestions: '問題の数・表記・ヒント・助数詞・はかり',
    progresTitre: '子どもの進み具合',
    sousPhotos: '家の物の写真を使う',
    sousVoix: '声（女性・男性）・速さ・効果音',
    sousToucher: '長押し・連続タッチ・アニメーション',
    sousTextes: 'アプリが話す文を変える',
    sousIpad: 'インストール・画面の固定',
    activites: '表示する問題',
    activitesAide: '1つ以上選んでください。1から始めて、できるようになったら他の問題を増やしましょう。',
    nbQuestions: '1回あたりの問題数',
    ecriture: '文字',
    lireUnites: '単位の読み方を小さく書く（g の上に グラム）',
    toucherLire: '触って読む：文を触ると読み上げます。👆を押すと、ボタンに触れても読み上げるだけになります',
    hiragana: 'ひらがな',
    kanji: '漢字＋ふりがな',
    nombreMax: 'べんきょう：数の範囲',
    compter: 'べんきょう：＋1・−1 で数を読み上げる',
    etudeAide: '「べんきょう」ではテープを引っ張るか（どこからでも）、＋1・−1 のボタンを使います。足したり引いたりした 1 cm ずつが番号つきのブロックで見えます。「のばして みよう」ではテープの下の青い●で最初の数を変えられます（2つめの数はそのまま）。数が大きいと細かい動きが必要です。',
    aide: '助けのボタン（わからない・そろえる・うつす）',
    aideAide: '6・7：まず同じ単位に直し（1 m＝100 cm）、次に棒で示します。8・9：物の端をそろえます。間違えたときは自動で出ます。',
    aideMV: 'かず：数字にはいつもひらがなの読み方がつきます（3 さん、23 にじゅうさん、300 さんびゃく）。10のまとまり（いっぱいの10のわく）を 10、20、30 と数え、べんきょうでは100の板も使い、のせるたびに声で数を言います。おもさ：はかりが中心です。「はりで くらべる」は数字のないはかりで比べます。「見た目と ちがう」はまず予想して（大きくても軽い物があります）、はかりで確かめます。「はかりを よもう」は針を読みます。べんきょうでは「はかりの よみかた」「g と kg」（1円玉＝1 g … 1 kg＝1000 g）「はかって みよう」をします。物を触ってのせたりおろしたりすると、声で説明します。「ね、しっていた？（むかしは…）」には てんびん、もんめ（5円玉）、あた・ひろ、しゃく・すん、ごう・しょう があります。おもさ 5・6、かさ 4・5 はまず同じ単位に直し（1 kg＝1000 g、1 L＝1000 mL）、次にはかりや計量カップで示します。「うつして くらべよう」は「うつす」ボタン（または間違い）で同じ器に移します。「つりあわせよう」は 20 まではつみき、それより大きいと g のおもりです。箱を触ると1個のり、皿のおもりを触ると箱に戻ります。おもりは5個ずつ並びます。「はかって いれよう」は指を上下に動かします。カップの大きさ（200 mL・500 mL・1 L）は画面の上で選べます。「はんぶんこ」「まぜて みよう」は器を押している間だけ注がれます（「タッチ」の設定で、1回タッチごとに 20 mL ずつ注ぐこともできます）。',
    theme_kazu: 'かず',
    compteurs: '練習する数え方（「いくつ？」もこの数え方の物だけ）',
    exemple: '最初の問題の前に例を見せる（10のまとまり）',
    textes: 'ヒントやことばを変える',
    textesAide: 'ヒント、きまり、ほめことばなどを、学校や家での言い方に合わせて変えられます。漢字《かんじ》と書くと、漢字に読みがつきます。{数} などの { } の部分は、アプリが数や名前に置きかえるので、そのまま残してください。「10 g」「200 mL」と書くと、単位も読み上げます。空にすると元の文にもどります。パソコンで準備するには：「書き出す」で表のファイル（Excel・Numbers・Googleスプレッドシート）を作り、「新しい文」の列に書いて CSV で保存し、「読み込む」で取りこみます（ほかの端末でもできます）。',
    groupe_general: '全体',
    groupe_kazu: 'かず',
    groupe_nagasa: 'ながさ',
    groupe_mv: 'おもさ・かさ',
    groupe_okane: 'おかね',
    exporter: '書き出す（表）',
    importer: '読み込む',
    toutRetablir: 'すべて元にもどす',
    confirmerRetablir: 'すべての文を元にもどしますか？',
    progres: 'おわった問題（ホームに ✓ が つきます）：{n}',
    progresEffacer: '✓ を すべて 消す',
    progresConfirmer: 'ホームの ✓ を すべて 消しますか？',
    suiviAide: '問題ごとに「1回目で正解」「まちがいやヒントのあとで正解」「答えを見た（わからない）」を記録します。記録はこの端末の中だけにあります。おしらせは、LINE やメールで共有したときだけ送られます（先生に送るなど）。',
    suiviSous: '{q}問・1回目で正解 {p}%',
    suiviVide: 'まだ 記録が ありません',
    suiviPeriode: '期間',
    jours7: '7日間',
    jours30: '30日間',
    tout: 'すべて',
    legende1: '1回目で正解',
    legende2: 'まちがいやヒントのあとで正解',
    legende3: '答えを見た',
    suiviLecons: 'おわった べんきょう',
    dernieres: 'さいきんの 練習',
    interrompue: 'とちゅうで やめた',
    leconFinie: 'べんきょう おわり',
    surPremier: '{q}問中 {p}問 1回目で正解',
    voirCompteRendu: 'おしらせを 見る',
    suiviLangue: 'おしらせの ことば',
    partager: 'おしらせを 共有する',
    copier: 'コピー',
    copie: 'コピーしました。LINE や メールに はりつけられます。',
    partage: '共有しました。',
    copieImpossible: 'コピーできません。上の おしらせの 文を 選んで コピーしてください。',
    effacerSuivi: '記録を 消す',
    confirmerSuivi: '子どもの 記録を すべて 消しますか？（設定は 変わりません）',
    tendHausse: 'のびて いる',
    tendBaisse: '下がって いる',
    retablir: '元にもどす',
    ecouterTexte: '聞く',
    original: '元の文：',
    variables: 'アプリが置きかえる部分：',
    modifies: '{n}件変更',
    importOk: '{n}件の文を読み込みました。',
    importRien: '読み込める文がありません（「キー」と「新しい文」の列が必要です）。',
    importEchec: '文は読み込みましたが、この端末に保存できませんでした（空き容量不足、またはプライベートブラウズ）。ページを閉じると消えます。',
    balance: 'はかりの種類',
    balanceAiguille: '針（アナログ）',
    balanceNumerique: '数字（デジタル）',
    balanceAide: 'デジタル：今の台所のはかりのように数字で表示します。「はりで くらべる」は「すうじで くらべる」（表示された数字をくらべる）に変わります。ほかに「見た目と ちがう」「いちばん おもいのは？」、「g で くらべる」「kg と g」のヒント、べんきょう「g と kg」「はかって みよう」でも使います。「はかりを よもう」「はかりの よみかた」は針の読み方を学ぶ活動なので、いつも針のはかりです。',
    theme_nagasa: 'ながさ',
    theme_omosa: 'おもさ',
    theme_kasa: 'かさ',
    noms: '物の名前を表示する',
    court: '「短い」も聞く',
    courtAide: '「長い」と「短い」は間違えやすいので、「長い」ができてから使いましょう。',
    oui: 'はい',
    non: 'いいえ',
    photos: '家の物の写真',
    photosAide: '物を横向きに無地の紙の上に置き、真上から撮ってください。定規で長さを測ると、正しい大きさで表示されます。長さの違う物を選びましょう（例：5・10・15・25 cm）。キッチンスケールで重さ（g）を量ったり、ボトルやパックの容量（mL）を入れたりすると、おもさ・かさの問題にも出ます。',
    photosUsage: '問題に写真を使う',
    jamais: '使わない',
    melange: 'イラストと混ぜる',
    toujours: 'できるだけ使う',
    prendre: '写真を撮る',
    galerie: 'アルバムから選ぶ',
    aucune: 'まだ写真はありません。問題に使うには2枚以上必要です。',
    prive: '写真はこの端末の中だけに保存され、どこにも送信されません。',
    stockage: 'この環境ではページを閉じると写真が消えます（保存できません）。',
    supprimer: '削除',
    confirmer: '削除しますか？',
    annuler: 'やめる',
    voix: '声と音',
    vitesse: '話す速さ',
    lente: 'ゆっくり',
    normale: 'ふつう',
    rapide: '速い',
    sons: '効果音',
    ecouter: '声を聞く',
    genreVoix: '声',
    femme: '女性の声',
    homme: '男性の声',
    voixPrecise: 'この端末にある日本語の声',
    voixAuto: '自動',
    voixGrave: '日本語の男性の声が入っていないため、今の声を低くしています。iPad：設定 › アクセシビリティ › 読み上げコンテンツ › 声 › 日本語 › Otoya（または Hattori）。Android（Galaxy）：設定 › 一般管理 › テキスト読み上げ › エンジンの設定 › 日本語 で男性の声を選んでください（ある場合）。',
    sansVoix: '日本語の声が見つかりません。iPad：設定 › アクセシビリティ › 読み上げコンテンツ › 声 › 日本語。Android（Galaxy）：設定 › 一般管理 › テキスト読み上げ で日本語の声を追加してください。',
    toucher: 'タッチ',
    dureeAppui: '長押しする時間（押し続けて決定）',
    immediat: 'すぐ',
    antiRebond: '連続タッチを無視する',
    rebondMeme: '0.3秒（同じボタン）',
    verser: '注ぐ（はんぶんこ・まぜて みよう）',
    verserMaintenir: '押している間',
    verserTouche: '1回タッチで 20 mL',
    animations: '動き（アニメーション）',
    animAuto: '端末の設定どおり',
    animReduites: '少なく',
    ipad: 'タブレット・スマートフォンで使う',
    version: 'バージョン',
    chercherMaj: '新しいバージョンをさがす',
    majCherche: 'さがしています…（新しいバージョンがあればダウンロードします）',
    majAJour: 'これが最新のバージョンです。',
    majNouvelle: '新しいバージョンの準備ができました（ホーム画面に戻ると自動で新しくなります）。',
    majInstaller: '今すぐ新しくする',
    majHorsLigne: 'インターネットにつながっていないので、たしかめられません。',
    majImpossible: 'ここでは自動で新しくなります（オフライン用のインストールなし）。',
    ipadAide: 'iPad：Safari › 共有 › 「ホーム画面に追加」。他のアプリに移らないように：設定 › アクセシビリティ › アクセスガイド。Android（Galaxy）：Chrome › メニュー ⋮ › 「ホーム画面に追加」または「アプリをインストール」。画面の固定：設定 › セキュリティ › アプリの固定。写真は撮った端末の中だけにあるので、端末ごとに追加してください。',
    photoTitre: '新しい写真',
    recadrer: '物の端から端までぴったり囲んでください。枠の幅が物の長さになります。',
    tourner: '回転',
    autre: '撮り直す',
    suivant: '次へ',
    retour: '戻る',
    enregistrer: '保存',
    infos: '物の名前と長さ・重さ・容量',
    yomi: '名前（ひらがな・必須）',
    kanjiChamp: '名前（漢字・なくてもよい）',
    cm: '実際の長さ（cm）',
    cmAide: '定規で端から端まで測ってください（重さか容量を入れたら、なくてもかまいません）。',
    erreurYomi: '名前をひらがなで書いてください。',
    erreurCm: '1〜300 cm の長さを入れてください。',
    erreurMesure: '長さ・重さ・容量のどれか1つを入れてください。',
    erreurG: '1〜5000 g の重さを入れてください。',
    erreurMl: '10〜5000 mL の容量を入れてください。',
    g: '重さ（g・キッチンスケールで）',
    gAide: 'なくてもよい：おもさの問題に使います。',
    ml: '容量（mL・ラベルに書いてある）',
    mlAide: 'なくてもよい：「うつして くらべよう」に使います。',
    erreurImage: 'この写真は読み込めませんでした。他の写真で試してください。',
  },
};

export const t = (cle) => (TEXTES[reglages.langue] || TEXTES.fr)[cle] ?? cle;

// Les rubriques qu'on a ouvertes restent ouvertes (même après un changement de réglage ou de langue).
const CLE_OUVERTS = 'kurabe.parents.ouverts';
let ouverts = new Set();
try { ouverts = new Set(JSON.parse(localStorage.getItem(CLE_OUVERTS) || '[]')); } catch { /* rien */ }
const sauverOuverts = () => { try { localStorage.setItem(CLE_OUVERTS, JSON.stringify([...ouverts])); } catch { /* rien */ } };

// Un bloc de réglages. Avec une clé : une rubrique repliable (titre et une ligne de résumé ; repliée au départ).
// On ajoute le contenu au bloc renvoyé ; bloc.racine est ce qu'on place dans la page.
function bloc(titre, aide, cle = null, sous = '') {
  let section;
  let contenu;
  if (cle) {
    section = document.createElement('details');
    section.className = 'bloc repliable';
    section.open = ouverts.has(cle);
    section.addEventListener('toggle', () => {
      if (section.open) ouverts.add(cle); else ouverts.delete(cle);
      sauverOuverts();
    });
    const resume = document.createElement('summary');
    resume.innerHTML = `<span class="bloc-titre">${echapper(titre)}</span>${sous ? `<span class="bloc-sous">${echapper(sous)}</span>` : ''}`;
    contenu = document.createElement('div');
    contenu.className = 'bloc-contenu';
    section.append(resume, contenu);
  } else {
    section = document.createElement('section');
    section.className = 'bloc';
    const h = document.createElement('h3');
    h.textContent = titre;
    section.append(h);
    contenu = section;
  }
  if (aide) {
    const p = document.createElement('p');
    p.textContent = aide;
    contenu.append(p);
  }
  contenu.racine = section;
  return contenu;
}

let compteurChamps = 0;

function groupeChoix(cle, libelle, options, { apres } = {}) {
  const fs = document.createElement('fieldset');
  fs.className = 'reglage';
  const lg = document.createElement('legend');
  lg.textContent = libelle;
  const zone = document.createElement('div');
  zone.className = 'options';
  const nom = `choix-${cle}-${compteurChamps++}`;
  options.forEach(([valeur, texte]) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = nom;
    input.id = `${nom}-${String(valeur)}`;
    input.checked = String(reglages[cle]) === String(valeur);
    input.addEventListener('change', () => {
      ecrireReglages({ [cle]: valeur });
      if (apres) apres();
    });
    label.append(input, document.createTextNode(texte));
    zone.append(label);
  });
  fs.append(lg, zone);
  return fs;
}

function groupeActivites() {
  const zone = document.createElement('div');
  zone.className = 'options';
  let themePrecedent = null;
  THEMES.flatMap((th) => ordreTheme(th.cle)).forEach((a) => {
    if (themeDe(a) !== themePrecedent) {
      themePrecedent = themeDe(a);
      const titre = document.createElement('p');
      titre.className = 'sous-titre-reglage';
      titre.textContent = t(`theme_${themePrecedent}`);
      zone.append(titre);
    }
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = `activite-${a.n}`;
    input.checked = reglages.activites.includes(a.n);
    input.addEventListener('change', () => {
      const choisies = ACTIVITES.filter((x) => $(`activite-${x.n}`).checked).map((x) => x.n);
      if (!choisies.length) {
        input.checked = true;
        return;
      }
      ecrireReglages({ activites: choisies });
    });
    const texte = reglages.langue === 'ja' ? `${numeroAffiche(a)}. ${lecture(a.titre)}（${lecture(a.sous)}）` : `${numeroAffiche(a)}. ${a.fr}`;
    label.append(input, document.createTextNode(texte));
    zone.append(label);
  });
  return zone;
}

// かぞえかた : les compteurs travaillés (いくつ？ n'utilise que des choses comptées avec eux).
function groupeCompteurs() {
  const fs = document.createElement('fieldset');
  fs.className = 'reglage';
  const lg = document.createElement('legend');
  lg.textContent = t('compteurs');
  const zone = document.createElement('div');
  zone.className = 'options';
  TOUS_COMPTEURS.forEach((c) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = compteursActifs().includes(c);
    input.dataset.compteur = c;
    input.addEventListener('change', () => {
      const choisis = [...zone.querySelectorAll('input:checked')].map((x) => x.dataset.compteur);
      if (!choisis.length) {
        input.checked = true;
        return;
      }
      ecrireReglages({ compteurs: choisis });
    });
    const ex = A_COMPTER.find((x) => x[2] === c);
    label.append(input, document.createTextNode(`〜${c}（${ex[0]}）`));
    zone.append(label);
  });
  fs.append(lg, zone);
  return fs;
}

function listePhotos() {
  const liste = document.createElement('div');
  liste.className = 'liste-photos';
  if (!photos.length) {
    const p = document.createElement('p');
    p.textContent = t('aucune');
    liste.append(p);
    return liste;
  }
  [...photos].sort((a, b) => (a.cm || 0) - (b.cm || 0)).forEach((p) => {
    const ligne = document.createElement('div');
    ligne.className = 'photo-ligne';
    const img = document.createElement('img');
    img.src = urlPhoto(p);
    img.alt = '';
    const infos = document.createElement('div');
    infos.className = 'infos';
    const mesures = [p.cm ? `${p.cm} cm` : '', p.g ? `${p.g} g` : '', p.ml ? `${p.ml} mL` : ''].filter(Boolean).join(' · ');
    infos.innerHTML = `<strong>${echapper(p.kanji ? `${p.kanji}（${p.yomi}）` : p.yomi)}</strong><span>${echapper(mesures)}</span>`;
    const actions = document.createElement('div');
    actions.className = 'actions';
    const effacer = document.createElement('button');
    effacer.type = 'button';
    effacer.className = 'btn btn-petit btn-danger';
    effacer.textContent = t('supprimer');
    effacer.addEventListener('click', () => {
      actions.replaceChildren();
      const question = document.createElement('span');
      question.textContent = t('confirmer');
      const oui = document.createElement('button');
      oui.type = 'button';
      oui.className = 'btn btn-petit btn-danger';
      oui.textContent = t('supprimer');
      oui.addEventListener('click', async () => {
        await plateforme.stockage.enlever(p.id);
        definirPhotos(photos.filter((x) => x.id !== p.id));
        if (urlsPhotos.has(p.id)) URL.revokeObjectURL(urlsPhotos.get(p.id));
        urlsPhotos.delete(p.id);
        rendreParents();
      });
      const non = document.createElement('button');
      non.type = 'button';
      non.className = 'btn btn-petit';
      non.textContent = t('annuler');
      non.addEventListener('click', rendreParents);
      actions.append(question, oui, non);
    });
    actions.append(effacer);
    ligne.append(img, infos, actions);
    liste.append(ligne);
  });
  return liste;
}

/* ----- Textes des aides et des indices, modifiables (textes-perso.js) ----- */

function blocTextes() {
  const b = bloc(t('textes'), t('textesAide'), 'textes', t('sousTextes'));
  b.racine.classList.add('bloc-textes');
  const statut = document.createElement('p');
  statut.className = 'statut-textes';
  statut.setAttribute('role', 'status');
  const actions = document.createElement('div');
  actions.className = 'actions-textes';
  const bouton = (texte, action) => {
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'btn btn-petit';
    x.textContent = texte;
    x.addEventListener('click', action);
    return x;
  };
  const fichier = document.createElement('input');
  fichier.type = 'file';
  fichier.accept = '.csv,text/csv,text/plain';
  fichier.hidden = true;
  fichier.addEventListener('change', async () => {
    const f = fichier.files && fichier.files[0];
    if (!f) return;
    // Excel au Japon enregistre le CSV en Shift_JIS : on essaie UTF-8 strict, puis Shift_JIS.
    const octets = await f.arrayBuffer();
    let texte;
    try { texte = new TextDecoder('utf-8', { fatal: true }).decode(octets); } catch {
      try { texte = new TextDecoder('shift_jis', { fatal: true }).decode(octets); } catch { texte = ''; }
    }
    const { lus, enregistre } = importerCSV(texte);
    fichier.value = '';
    rendreParents();
    const s = $('parents').querySelector('.statut-textes');
    if (s) s.textContent = !lus ? t('importRien') : enregistre === false ? t('importEchec') : t('importOk').replace('{n}', lus);
  });
  actions.append(
    bouton(t('exporter'), () => plateforme.fichiers.enregistrer('kurabe-textes.csv', exporterCSV(reglages.langue), 'text/csv')),
    bouton(t('importer'), () => fichier.click()),
    bouton(t('toutRetablir'), () => {
      if (!window.confirm(t('confirmerRetablir'))) return;
      toutRetablir();
      rendreParents();
    }),
    fichier,
  );
  b.append(actions, statut);
  GROUPES_TEXTES.forEach((g) => {
    const liste = TEXTES_PERSO.filter((d) => d.groupe === g);
    const details = document.createElement('details');
    details.className = 'groupe-textes';
    const resume = document.createElement('summary');
    const majResume = () => {
      const n = liste.filter((d) => textePerso(d.cle) !== null).length;
      resume.textContent = `${t(`groupe_${g}`)}${n ? ` — ${t('modifies').replace('{n}', n)}` : ''}`;
    };
    majResume();
    details.append(resume);
    liste.forEach((d) => details.append(champTexte(d, majResume)));
    b.append(details);
  });
  return b;
}

function champTexte(d, majResume) {
  const div = document.createElement('div');
  div.className = 'texte-perso';
  const id = `texte-${d.cle.replace(/\W/g, '-')}`;
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = reglages.langue === 'ja' ? d.ja : d.fr;
  const zone = document.createElement('textarea');
  zone.id = id;
  zone.rows = 2;
  zone.lang = 'ja';
  zone.value = texteActuel(d.cle);
  // Ce que verra l'élève (avec les furigana), et le texte d'origine quand on l'a changé.
  const apercu = document.createElement('p');
  apercu.className = 'apercu-texte';
  apercu.lang = 'ja';
  const original = document.createElement('p');
  original.className = 'original-texte';
  const vars = variablesDe(d.cle);
  const aideVars = document.createElement('p');
  aideVars.className = 'vars-texte';
  aideVars.hidden = !vars.length;
  aideVars.textContent = `${t('variables')} ${vars.map((v) => `{${v}}`).join(' ')}`;
  const maj = () => {
    apercu.innerHTML = htmlMots(exempleTexte(d.cle, zone.value || d.defaut));
    const change = textePerso(d.cle) !== null;
    div.classList.toggle('modifie', change);
    original.hidden = !change;
    original.textContent = `${t('original')} ${d.defaut}`;
    majResume();
  };
  let minuteur = 0;
  zone.addEventListener('input', () => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { definirTextePerso(d.cle, zone.value); maj(); }, 300);
    apercu.innerHTML = htmlMots(exempleTexte(d.cle, zone.value || d.defaut));
  });
  const boutons = document.createElement('div');
  boutons.className = 'boutons-texte';
  const ecouter = document.createElement('button');
  ecouter.type = 'button';
  ecouter.className = 'btn btn-petit';
  ecouter.textContent = `🔊 ${t('ecouterTexte')}`;
  ecouter.addEventListener('click', () => parler(exempleTexte(d.cle, zone.value || d.defaut)));
  const retablir = document.createElement('button');
  retablir.type = 'button';
  retablir.className = 'btn btn-petit';
  retablir.textContent = t('retablir');
  retablir.addEventListener('click', () => {
    definirTextePerso(d.cle, '');
    zone.value = d.defaut;
    maj();
  });
  boutons.append(ecouter, retablir);
  div.append(label, zone, apercu, original, aideVars, boutons);
  maj();
  return div;
}

/* ----- Suivi de l'élève : bilan, barres par activité, compte rendu à partager ----- */

function blocSuivi() {
  const L = reglages.langue === 'ja' ? 'ja' : 'fr';
  const T = textesSuivi(L);
  const jours = Number(reglages.suiviJours) || 0;
  const b = bilan(jours);
  const tot = b.total;
  const pct = tot.questions ? Math.round((100 * tot.premier) / tot.questions) : 0;
  const sous = tot.questions ? t('suiviSous').replace('{q}', tot.questions).replace('{p}', pct) : t('suiviVide');
  const bS = bloc(t('progresTitre'), t('suiviAide'), 'progres', sous);
  bS.racine.classList.add('bloc-suivi');
  bS.append(groupeChoix('suiviJours', t('suiviPeriode'), [[7, t('jours7')], [30, t('jours30')], [0, t('tout')]], { apres: rendreParents }));
  const el = (balise, classe, texte) => {
    const x = document.createElement(balise);
    if (classe) x.className = classe;
    if (texte !== undefined) x.textContent = texte;
    return x;
  };
  const nomComplet = (a) => `${nomTheme(themeDeN(a.n), L)} · ${nomActivite(a.n, L)}`;
  const pieges = (a) => Object.entries(a.pieges).map(([cle, n]) => T.piege(libellePiege(cle, L), n)).join('');

  if (!tot.series) {
    bS.append(el('p', 'suivi-vide', T.rien));
  } else {
    const resume = el('div', 'suivi-resume');
    resume.append(el('p', '', T.jours(tot.jours.size, Math.max(1, Math.round(tot.secondes / 60)))));
    if (tot.questions) resume.append(el('p', '', T.questions(tot.questions, pct, tot.apres, tot.montre)));
    if (tot.lecons) resume.append(el('p', '', T.lecons(tot.lecons)));
    bS.append(resume);
    // Bien réussi / à retravailler (avec les pièges reconnus).
    [[T.bien, b.bien, 'bien'], [T.travailler, b.travailler, 'travailler']].forEach(([titre, liste, classe]) => {
      if (!liste.length) return;
      const zone = el('div', `suivi-liste ${classe}`);
      zone.append(el('h4', '', titre));
      const ul = el('ul');
      liste.slice(0, 5).forEach((a) => ul.append(el('li', '', `${nomComplet(a)} : ${t('surPremier').replace('{p}', a.premier).replace('{q}', a.questions)}${pieges(a)}`)));
      zone.append(ul);
      bS.append(zone);
    });
    // Par activité : une barre (du premier coup / après une aide / montrée), les nombres écrits à côté.
    const questions = b.activites.filter((a) => !a.etude && a.questions);
    if (questions.length) {
      const legende = el('div', 'suivi-legende');
      [['s1', 'legende1'], ['s2', 'legende2'], ['s3', 'legende3']].forEach(([c, cle]) => {
        const item = el('span', 'suivi-cle');
        item.append(el('i', c), document.createTextNode(t(cle)));
        legende.append(item);
      });
      bS.append(legende);
      THEMES.forEach((th) => {
        const liste = questions.filter((a) => themeDeN(a.n) === th.cle)
          .sort((x, y) => ACTIVITES.findIndex((a) => a.n === x.n) - ACTIVITES.findIndex((a) => a.n === y.n));
        if (!liste.length) return;
        bS.append(el('h4', 'suivi-theme', nomTheme(th.cle, L)));
        liste.forEach((a) => {
          const ligne = el('div', 'suivi-ligne');
          const nom = el('span', 'suivi-nom', nomActivite(a.n, L));
          const barre = el('span', 'suivi-barre');
          barre.setAttribute('role', 'img');
          const resumeBarre = `${a.premier} ${t('legende1')}, ${a.apres} ${t('legende2')}, ${a.montre} ${t('legende3')}`;
          barre.setAttribute('aria-label', resumeBarre);
          barre.title = resumeBarre;
          [['s1', a.premier], ['s2', a.apres], ['s3', a.montre]].forEach(([c, n]) => {
            if (!n) return;
            const seg = el('i', c);
            seg.style.flexGrow = String(n);
            barre.append(seg);
          });
          const tendance = a.tendance === 'hausse' ? ` ↗ ${t('tendHausse')}` : a.tendance === 'baisse' ? ` ↘ ${t('tendBaisse')}` : '';
          const chiffres = el('span', 'suivi-chiffres', `${a.premier} / ${a.apres} / ${a.montre} · ${a.pct} %${tendance}${pieges(a)}`);
          ligne.append(nom, barre, chiffres);
          bS.append(ligne);
        });
      });
    }
    const lecons = b.activites.filter((a) => a.etude && a.finies);
    if (lecons.length) {
      bS.append(el('h4', 'suivi-theme', t('suiviLecons')));
      const ul = el('ul', 'suivi-lecons');
      lecons.forEach((a) => ul.append(el('li', '', `${nomTheme(themeDeN(a.n), L)} · ${nomActivite(a.n, L)} × ${a.finies}`)));
      bS.append(ul);
    }
    // Les dernières séries, la plus récente d'abord.
    if (b.dernieres.length) {
      bS.append(el('h4', 'suivi-theme', t('dernieres')));
      const ul = el('ul', 'suivi-dernieres');
      b.dernieres.forEach((s) => {
        const heure = new Date(s.debut).toLocaleTimeString(L === 'fr' ? 'fr-FR' : 'ja-JP', { hour: '2-digit', minute: '2-digit' });
        const premier = s.q.filter((x) => x.ok === 'premier').length;
        const etat = s.g === 'e' ? t('leconFinie') : `${premier}/${s.q.length} ${t('legende1')}${s.fin ? '' : ` (${t('interrompue')})`}`;
        ul.append(el('li', '', `${dateCourte(s.debut, L)} ${heure} — ${nomActivite(s.n, L)} : ${etat}`));
      });
      bS.append(ul);
    }
  }

  // Le compte rendu à partager (japonais pour l'enseignant, ou français), qu'on peut lire avant.
  const langue = reglages.suiviLangue === 'fr' ? 'fr' : 'ja';
  bS.append(groupeChoix('suiviLangue', t('suiviLangue'), [['ja', '日本語'], ['fr', 'Français']], { apres: rendreParents }));
  const texte = compteRendu(jours, langue);
  const apercu = el('details', 'suivi-apercu');
  apercu.append(el('summary', '', t('voirCompteRendu')), el('pre', '', texte));
  bS.append(apercu);
  const statut = el('p', 'suivi-statut');
  statut.setAttribute('role', 'status');
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      statut.textContent = t('copie');
    } catch {
      statut.textContent = t('copieImpossible');
      apercu.open = true;
    }
  };
  const actions = el('div', 'suivi-actions');
  const bPartager = el('button', 'btn btn-principal btn-petit', t('partager'));
  bPartager.type = 'button';
  bPartager.addEventListener('click', async () => {
    try {
      if (navigator.share && !window.KURABE_ARTIFACT) {
        await navigator.share({ title: 'くらべよう', text: texte });
        statut.textContent = t('partage');
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    copier();
  });
  const bCopier = el('button', 'btn btn-petit', t('copier'));
  bCopier.type = 'button';
  bCopier.addEventListener('click', copier);
  actions.append(bPartager, bCopier);
  bS.append(actions, statut);

  // Remises à zéro : le suivi, et les coches de l'accueil.
  const zero = el('div', 'suivi-actions suivi-zero');
  const bEffacer = el('button', 'btn btn-petit', t('effacerSuivi'));
  bEffacer.type = 'button';
  bEffacer.disabled = nombreSeries() === 0;
  bEffacer.addEventListener('click', () => {
    if (!window.confirm(t('confirmerSuivi'))) return;
    effacerSuivi();
    rendreParents();
  });
  const bCoches = el('button', 'btn btn-petit', t('progresEffacer'));
  bCoches.type = 'button';
  bCoches.disabled = nombreFaites() === 0;
  bCoches.addEventListener('click', () => {
    if (!window.confirm(t('progresConfirmer'))) return;
    effacerProgres();
    rendreParents();
  });
  zero.append(el('span', 'suivi-coches', t('progres').replace('{n}', nombreFaites())), bEffacer, bCoches);
  bS.append(zero);
  return bS;
}

export function rendreParents() {
  $('ecran-parents').lang = reglages.langue;
  $('parents-titre').textContent = t('titre');
  $('btn-fermer-parents').textContent = t('fermer');
  const zone = $('parents');
  const defilement = zone.scrollTop;
  zone.replaceChildren();

  const bLangue = bloc(t('langue'));
  bLangue.append(groupeChoix('langue', t('langue'), [['fr', 'Français'], ['ja', '日本語']], { apres: rendreParents }));
  bLangue.querySelector('legend').hidden = true;

  const bActivites = bloc(t('activites'), t('activitesAide'), 'activites', t('sousActivites'));
  bActivites.append(groupeActivites());
  const bQuestions = bloc(t('questions'), '', 'questions', t('sousQuestions'));
  bQuestions.append(
    groupeChoix('nbQuestions', t('nbQuestions'), [[4, '4'], [6, '6'], [8, '8']]),
    groupeChoix('ecriture', t('ecriture'), [['hiragana', t('hiragana')], ['kanji', t('kanji')]]),
    groupeChoix('lireUnites', t('lireUnites'), [[true, t('oui')], [false, t('non')]]),
    groupeChoix('toucherLire', t('toucherLire'), [[true, t('oui')], [false, t('non')]], { apres: majBoutonsLire }),
    groupeChoix('noms', t('noms'), [[true, t('oui')], [false, t('non')]]),
    groupeChoix('court', t('court'), [[true, t('oui')], [false, t('non')]]),
    groupeChoix('aide', t('aide'), [[true, t('oui')], [false, t('non')]]),
  );
  const bProgres = blocSuivi();
  const aideAide = document.createElement('p');
  aideAide.textContent = t('aideAide');
  bQuestions.append(
    aideAide,
    groupeChoix('nombreMax', t('nombreMax'), [[10, '10'], [20, '20'], [50, '50'], [100, '100'], [1000, '1000']]),
    groupeChoix('compter', t('compter'), [[true, t('oui')], [false, t('non')]]),
  );
  bQuestions.append(groupeCompteurs(), groupeChoix('exemple', t('exemple'), [[true, t('oui')], [false, t('non')]]));
  const balanceAide = document.createElement('p');
  balanceAide.textContent = t('balanceAide');
  bQuestions.append(groupeChoix('balance', t('balance'), [['aiguille', t('balanceAiguille')], ['numerique', t('balanceNumerique')]]), balanceAide);
  const etudeAide = document.createElement('p');
  etudeAide.textContent = t('etudeAide');
  const aideMV = document.createElement('p');
  aideMV.textContent = t('aideMV');
  bQuestions.append(etudeAide, aideMV);
  const aideCourt = document.createElement('p');
  aideCourt.textContent = t('courtAide');
  bQuestions.append(aideCourt);

  const bPhotos = bloc(t('photos'), t('photosAide'), 'photos', t('sousPhotos'));
  if (!plateforme.stockage.persistant) {
    const avert = document.createElement('p');
    avert.className = 'avertissement';
    avert.textContent = t('stockage');
    bPhotos.append(avert);
  }
  // Deux boutons : l'appareil photo, ou une photo déjà prise.
  // (Sur Android, un seul bouton ouvre souvent la galerie sans proposer l'appareil photo.)
  const ajouter = document.createElement('div');
  ajouter.className = 'boutons-photo';
  [['fichier-camera', t('prendre'), 'btn btn-principal'], ['fichier-photo', t('galerie'), 'btn']].forEach(([id, texte, classe]) => {
    const bouton = document.createElement('label');
    bouton.className = classe;
    bouton.htmlFor = id;
    bouton.tabIndex = 0;
    bouton.textContent = texte;
    bouton.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); $(id).click(); }
    });
    ajouter.append(bouton);
  });
  const prive = document.createElement('p');
  prive.textContent = t('prive');
  bPhotos.append(
    listePhotos(),
    ajouter,
    groupeChoix('photos', t('photosUsage'), [['jamais', t('jamais')], ['melange', t('melange')], ['toujours', t('toujours')]]),
    prive,
  );

  const bVoix = bloc(t('voix'), '', 'voix', t('sousVoix'));
  const ecouter = document.createElement('button');
  ecouter.type = 'button';
  ecouter.className = 'btn';
  ecouter.textContent = t('ecouter');
  ecouter.addEventListener('click', () => parler(PHRASES.dotchiNagai));
  // Femme / homme, puis (si l'appareil en a plusieurs) la voix exacte ; on l'entend à chaque choix.
  const essayerVoix = () => {
    rendreParents();
    parler(['この こえで はなすよ。 ', ...PHRASES.dotchiNagai]);
  };
  bVoix.append(groupeChoix('voixGenre', t('genreVoix'), [['femme', t('femme')], ['homme', t('homme')]], {
    apres: () => {
      ecrireReglages({ voixNom: '' });
      essayerVoix();
    },
  }));
  const installees = voixJa();
  if (installees.length > 1) {
    bVoix.append(groupeChoix('voixNom', t('voixPrecise'), [
      ['', t('voixAuto')],
      ...installees.map((v) => [v.name, VOIX_HOMME.test(v.name) ? `${v.name} (${t('homme')})` : v.name]),
    ], { apres: essayerVoix }));
  }
  if (voixGrave()) {
    const p = document.createElement('p');
    p.textContent = t('voixGrave');
    bVoix.append(p);
  }
  bVoix.append(
    groupeChoix('vitesse', t('vitesse'), [[0.7, t('lente')], [0.9, t('normale')], [1.1, t('rapide')]]),
    groupeChoix('sons', t('sons'), [[true, t('oui')], [false, t('non')]]),
    ecouter,
  );
  if (plateforme.voix.disponible && plateforme.voix.voixDisponibles().length && !voixJaponaise()) {
    const p = document.createElement('p');
    p.textContent = t('sansVoix');
    bVoix.append(p);
  }

  const bToucher = bloc(t('toucher'), '', 'toucher', t('sousToucher'));
  bToucher.append(
    groupeChoix('dureeAppui', t('dureeAppui'), [[0, t('immediat')], [300, '0,3 s'], [600, '0,6 s'], [1000, '1 s']]),
    groupeChoix('antiRebond', t('antiRebond'), [[0, t('non')], [300, t('rebondMeme')], [500, '0,5 s'], [1000, '1 s']]),
    groupeChoix('verserParTouche', t('verser'), [[false, t('verserMaintenir')], [true, t('verserTouche')]]),
    groupeChoix('animations', t('animations'), [['auto', t('animAuto')], ['reduites', t('animReduites')]], { apres: appliquerAnimations }),
  );

  const bIpad = bloc(t('ipad'), t('ipadAide'), 'ipad', t('sousIpad'));

  // La version qui tourne sur cet appareil, et chercher une nouvelle version tout de suite.
  const bVersion = bloc(`${t('version')} : くらべよう ${VERSION}`);
  const ligneMaj = document.createElement('div');
  ligneMaj.className = 'ligne-maj';
  const chercher = document.createElement('button');
  chercher.type = 'button';
  chercher.className = 'btn btn-petit';
  chercher.textContent = t('chercherMaj');
  const etat = document.createElement('p');
  etat.className = 'etat-maj';
  etat.setAttribute('role', 'status');
  chercher.onclick = async () => {
    chercher.disabled = true;
    etat.textContent = t('majCherche');
    const r = await plateforme.installation.verifier();
    chercher.disabled = false;
    etat.textContent = t({ nouvelle: 'majNouvelle', 'a-jour': 'majAJour', 'hors-ligne': 'majHorsLigne' }[r] || 'majImpossible');
    if (r === 'nouvelle') {
      const installer = document.createElement('button');
      installer.type = 'button';
      installer.className = 'btn btn-petit btn-principal';
      installer.textContent = t('majInstaller');
      installer.onclick = () => plateforme.installation.activer();
      etat.append(' ', installer);
    }
  };
  ligneMaj.append(chercher, etat);
  bVersion.append(ligneMaj);

  // La version en premier : une ligne, sans avoir à descendre (les mises à jour se font seules, à l'accueil).
  zone.append(...[bVersion, bLangue, bProgres, bActivites, bQuestions, bPhotos, bVoix, bToucher, blocTextes(), bIpad].map((x) => x.racine || x));
  // La licence : usage non commercial (LICENSE.md).
  const mention = document.createElement('p');
  mention.className = 'mention-licence';
  mention.textContent = reglages.langue === 'ja'
    ? `くらべよう ${VERSION} ・ © 2026 KookaFr ・ 非営利の利用のみ（PolyForm Noncommercial 1.0.0）`
    : `くらべよう ${VERSION} · © 2026 KookaFr · Utilisation non commerciale seulement (licence PolyForm Noncommercial 1.0.0)`;
  zone.append(mention);
  zone.scrollTop = defilement;
}
