/* ======================================================================
   Textes modifiables par les parents ou l'enseignant (les aides et les indices)
   ----------------------------------------------------------------------
   Chaque texte a une clé, un texte d'origine, et peut être remplacé dans l'espace parents,
   ou par un fichier tableur (CSV) exporté, modifié sur un ordinateur, puis réimporté.
   Écriture des textes :
   - 漢字《かんじ》 : un kanji avec sa lecture (affichée en furigana, ou seule en mode hiragana) ;
     ｜大きな《おおきな》 pour donner la lecture d'un groupe entier ;
   - {数} : une partie qui change (un nombre, un nom…), remplacée par l'appli ;
   - 10 g, 200 mL, 3 cm : un nombre et son unité (la voix dit « グラム », la lecture s'affiche au-dessus) ;
   - ● ◇ ◎ ◆ : les pastilles de couleur des かず (● se lit « まる », les autres ne se lisent pas) ;
   - 目《め》もり devient le mot qu'on touche pour l'explication 「目もりって なに？」.
   Tout reste sur l'appareil (localStorage), comme les autres réglages.
   (Ce module n'appelle texte.js qu'au moment de construire un texte : texte.js l'importe aussi.)
   ====================================================================== */

import { K, MEMORI, segU } from './texte.js';

const CLE_STOCKAGE = 'kurabe.textes';

// groupe : où le texte apparaît ; fr / ja : ce qu'il est (pour l'adulte) ; vars : les parties qui changent,
// avec un exemple (pour écouter le texte) ; prefixe : suivi d'un autre texte (une espace est ajoutée).
export const TEXTES_PERSO = [
  // ----- Partout
  { cle: 'seikai', groupe: 'general', prefixe: true, defaut: '正解《せいかい》！', fr: 'Bonne réponse (avant l’explication)', ja: '正解のとき（説明の前）' },
  { cle: 'presque', groupe: 'general', prefixe: true, defaut: 'おしい！', fr: 'Réponse presque juste (avant l’aide)', ja: '惜しいとき（ヒントの前）' },
  { cle: 'encore', groupe: 'general', prefixe: true, defaut: 'もう いっかい！', fr: 'Réponse fausse (avant l’aide)', ja: '間違えたとき（ヒントの前）' },
  { cle: 'daijoubu', groupe: 'general', prefixe: true, defaut: 'だいじょうぶ！', fr: 'Bouton わからない (avant l’aide)', ja: '「わからない」を押したとき（ヒントの前）' },
  { cle: 'voirReponse', groupe: 'general', prefixe: true, defaut: 'こたえを 見《み》て みよう。', fr: 'わからない une 2e fois : on montre la réponse', ja: '2回目の「わからない」：答えを見せる前' },
  // Comparer deux nombres de même taille, chiffre par chiffre (cm, g, mL, かず)
  // たとえば : des choses réelles à la fin des questions sur des nombres (cm, m と cm, g, kg と g, mL, L と mL)
  { cle: 'ex.debut', groupe: 'general', prefixe: true, defaut: 'たとえば、', fr: 'Exemples réels : début (après l’explication)', ja: 'たとえば（説明のあと）' },
  { cle: 'ex.environ', groupe: 'general', prefixe: true, defaut: '{数}は {もの} くらい。', vars: { 数: '2 m', もの: 'バスケの せんしゅ' }, fr: 'Exemples réels : environ la taille d’une chose', ja: '～くらい' },
  { cle: 'ex.pres', groupe: 'general', prefixe: true, defaut: '{数}は {もの}より すこし {形}。', vars: { 数: '240 cm', もの: 'たった クマ', 形: '大《おお》きい' }, fr: 'Exemples réels : un peu plus ou un peu moins qu’une chose', ja: '～より すこし 大きい・小さい' },
  // Pourquoi 1 m ＝ 100 cm (1 kg ＝ 1000 g, 1 L ＝ 1000 mL) : la 1re aide de « m と cm », « kg と g », « L と mL »
  { cle: 'conv.question', groupe: 'general', prefixe: true, defaut: '{一}は なん {小}かな？', vars: { 一: '1 m', 小: 'cm' }, fr: 'Conversion : la question (une barre de 1 m apparaît)', ja: '換算：1 mは何cm？' },
  { cle: 'conv.morceaux', groupe: 'general', prefixe: true, defaut: '{片}の まとまりが 10こ。', vars: { 片: '10 cm' }, fr: 'Conversion : la barre se coupe en 10 morceaux', ja: '換算：10このまとまり' },
  { cle: 'conv.un', groupe: 'general', prefixe: true, defaut: '{一}は {全}。', vars: { 一: '1 m', 全: '100 cm' }, fr: 'Conversion : 1 m ＝ 100 cm', ja: '換算：1 m＝100 cm' },
  { cle: 'conv.plusieurs', groupe: 'general', prefixe: true, defaut: '{多}は {全}が {数}つ。', vars: { 多: '2 m', 全: '100 cm', 数: 2 }, fr: 'Conversion : 2 m, c’est 2 fois 100 cm', ja: '換算：2 mは100 cmが2つ' },
  { cle: 'conv.total', groupe: 'general', prefixe: true, defaut: '{多}は {計}。', vars: { 多: '2 m', 計: '200 cm' }, fr: 'Conversion : le total (2 m ＝ 200 cm)', ja: '換算：2 m＝200 cm' },
  { cle: 'keta.aligner', groupe: 'general', prefixe: true, defaut: 'みぎの はしを そろえて ならべるよ。', fr: 'Comparer chiffre par chiffre, nombres de tailles différentes : on aligne à droite', ja: '桁数がちがうとき：右をそろえる' },
  { cle: 'keta.vides', groupe: 'general', prefixe: true, defaut: '上《うえ》は {あ}、 下《した》は {い}。', vars: { あ: 1, い: 'なにも ない' }, fr: 'Comparer chiffre par chiffre : la colonne avec une case vide', ja: '空いているところがある列' },
  { cle: 'keta.rien', groupe: 'general', defaut: 'なにも ない', fr: 'Comparer chiffre par chiffre : une case vide (dans « 下は なにも ない »)', ja: '空いているところ' },
  { cle: 'keta.zero', groupe: 'general', prefixe: true, defaut: 'なにも ない ところは 0と 同《おな》じ。', fr: 'Comparer chiffre par chiffre : la case vide vaut 0 (le 0 apparaît)', ja: '何もないところは0（0が出る）' },
  { cle: 'keta.debut', groupe: 'general', prefixe: true, defaut: '左《ひだり》の 数字《すうじ》から くらべよう。', fr: 'Comparer chiffre par chiffre : début de l’aide', ja: '左の数字から比べる：ヒントの始め' },
  { cle: 'keta.paire', groupe: 'general', prefixe: true, defaut: '{あ}と {い}。', vars: { あ: 4, い: 4 }, fr: 'Comparer chiffre par chiffre : les deux chiffres regardés (ils battent pendant qu’on les dit)', ja: '見ている2つの数字' },
  { cle: 'keta.egal', groupe: 'general', prefixe: true, defaut: '同《おな》じ だね。', fr: 'Comparer chiffre par chiffre : ils sont égaux (le ＝ apparaît)', ja: '同じだね（＝が出る）' },
  { cle: 'keta.suivant', groupe: 'general', prefixe: true, defaut: '同《おな》じ だから、 つぎの 数字《すうじ》を くらべよう。', fr: 'Comparer chiffre par chiffre : on passe au chiffre suivant (la flèche glisse)', ja: '次の数字へ（矢印が動く）' },
  { cle: 'keta.question', groupe: 'general', defaut: 'どっちが {大小}？', vars: { 大小: '大《おお》きい' }, fr: 'Comparer chiffre par chiffre : la question sur les deux chiffres (après « 3と 7。 »)', ja: '2つの数字のどちらが大きいか（小さいか）' },
  { cle: 'keta.juste', groupe: 'general', prefixe: true, defaut: 'そう！', fr: 'Comparer chiffre par chiffre : bon chiffre touché', ja: '正しい数字を選んだとき' },
  { cle: 'keta.ordre', groupe: 'general', prefixe: true, defaut: 'おしい！ かぞえると、 {小}の あとに {大}が くるね。 あとに くる ほうが 大《おお》きい。', vars: { 小: 3, 大: 7 }, fr: 'Comparer chiffre par chiffre : mauvais chiffre touché', ja: '違う数字を選んだとき' },
  { cle: 'keta.donc', groupe: 'general', defaut: '{数}の ほうが {大小}。 だから {かず}の ほうが {大小} かず。', vars: { 数: 7, 大小: '大《おお》きい', かず: 73 }, fr: 'Comparer chiffre par chiffre : conclusion', ja: '数字を比べたあとのまとめ' },
  // ならべよう : ranger 3 ou 4 choses (longueurs, nombres, prix) ; {形} : みじかい, ながい, ちいさい, おおきい, やすい, たかい
  { cle: 'ordre.debut', groupe: 'general', prefixe: true, defaut: '{形} じゅんに ならべよう。', vars: { 形: 'みじかい' }, fr: 'ならべよう : la consigne', ja: '並べよう：問題' },
  { cle: 'ordre.premier', groupe: 'general', defaut: 'いちばん {形}のは どれ？', vars: { 形: 'みじかい' }, fr: 'ならべよう : la première chose à toucher', ja: '並べよう：最初' },
  { cle: 'ordre.suivant', groupe: 'general', defaut: 'のこりで いちばん {形}のは どれ？', vars: { 形: 'みじかい' }, fr: 'ならべよう : la chose suivante', ja: '並べよう：次' },
  { cle: 'ordre.aligne', groupe: 'general', prefixe: true, defaut: 'はしを そろえたよ。 みぎの はしを くらべて、 いちばん {形}のを さがそう。', vars: { 形: 'みじかい' }, fr: 'ならべよう (longueurs), 1re aide : les objets s’alignent, les bouts sont marqués', ja: '並べよう（長さ）ヒント1：はしをそろえる' },
  { cle: 'ordre.duel', groupe: 'general', prefixe: true, defaut: '２つずつ くらべよう。', fr: 'ならべよう (nombres, prix), 2e aide : comparer deux par deux', ja: '並べよう（数・値段）ヒント2：2つずつくらべる' },
  { cle: 'ordre.duelQuestion', groupe: 'general', defaut: '{あ}と {い}、 どっちが {形}？', vars: { あ: 'えんぴつ', い: 'アイス', 形: 'たかい' }, fr: 'ならべよう, duel : la question', ja: '並べよう：2つの比較（問題）' },
  { cle: 'ordre.duelGagne', groupe: 'general', prefixe: true, defaut: 'そう！ {あ}の ほうが {形}。', vars: { あ: 'アイス', 形: 'たかい' }, fr: 'ならべよう, duel : bonne réponse', ja: '並べよう：2つの比較（正解）' },
  { cle: 'ordre.duelMontre', groupe: 'general', prefixe: true, defaut: '{あ}の ほうが {形}よ。', vars: { あ: 'アイス', 形: 'たかい' }, fr: 'ならべよう, duel : la réponse montrée (après une 2e erreur ou わからない)', ja: '並べよう：2つの比較（答えを見せる）' },
  { cle: 'ordre.duelGagnePrix', groupe: 'general', prefixe: true, defaut: 'そう！ {一}と {二}、 すうじが {大小}のは {勝}。 だから {あ}の ほうが {形}。', vars: { 一: '70', 二: '150', 勝: '70', 大小: 'ちいさい', あ: 'ふうせん', 形: 'やすい' }, fr: 'ならべよう (prix), duel : bonne réponse et sa raison', ja: '並べよう（値段）：2つの比較（正解と理由）' },
  { cle: 'ordre.duelMontrePrix', groupe: 'general', prefixe: true, defaut: '{一}と {二}、 すうじが {大小}のは {勝}。 だから {あ}の ほうが {形}よ。', vars: { 一: '70', 二: '150', 勝: '70', 大小: 'ちいさい', あ: 'ふうせん', 形: 'やすい' }, fr: 'ならべよう (prix), duel : la réponse montrée, avec sa raison', ja: '並べよう（値段）：2つの比較（答えと理由）' },
  { cle: 'ordre.duelSuite', groupe: 'general', defaut: 'つぎも くらべる？', fr: 'ならべよう, après le 1er duel : continuer ?', ja: '並べよう：続けてくらべる？' },
  { cle: 'ordre.duelStop', groupe: 'general', prefixe: true, defaut: 'わかった。', fr: 'ならべよう : on arrête les duels (« もう いい »)', ja: '並べよう：比較をやめる' },
  { cle: 'ordre.duelFin', groupe: 'general', defaut: '{あ}が いちばん {形}ね。 {あ}を さわって ならべよう。', vars: { あ: 'アイス', 形: 'たかい' }, fr: 'ならべよう : fin des duels, la gagnante', ja: '並べよう：比較の結果' },
  { cle: 'ordre.duelBlocs', groupe: 'general', prefixe: true, defaut: 'タワーを みて くらべよう。', fr: 'ならべよう, duel avec deux petits nombres (moins de 10) : regarder les tours', ja: '並べよう：タワーを見てくらべる' },
  { cle: 'ordre.piece', groupe: 'general', prefixe: true, defaut: 'これは 10円だま。', fr: 'ならべよう (prix), 1re aide : la pièce de 10円, de face (une fois par séance)', ja: '並べよう（値段）ヒント1：10円玉' },
  { cle: 'ordre.tourner', groupe: 'general', prefixe: true, defaut: 'たおして、 つみあげるよ。', fr: 'ならべよう (prix), 1re aide : la pièce se couche', ja: '並べよう（値段）ヒント1：たおす' },
  { cle: 'ordre.toursOkane', groupe: 'general', prefixe: true, defaut: '10円だまを ねだんの ぶんだけ つみあげたよ。 {形} ねだんは、 {高低} タワー。', vars: { 形: 'たかい', 高低: 'たかい' }, fr: 'ならべよう (prix), 1re aide : les tours de pièces', ja: '並べよう（値段）ヒント1：10円玉のタワー' },
  { cle: 'ordre.toursKazu', groupe: 'general', prefixe: true, defaut: 'かずの ぶんだけ ブロックを つみあげたよ。 {形} かずは、 {高低} タワー。', vars: { 形: 'ちいさい', 高低: 'ひくい' }, fr: 'ならべよう (nombres), 1re aide : les tours de blocs', ja: '並べよう（数）ヒント1：ブロックのタワー' },
  { cle: 'ordre.finPrix', groupe: 'general', defaut: '{形} ほど すうじが {大小}、 10円だまの タワーも {高低}。', vars: { 形: 'やすい', 大小: 'ちいさく', 高低: 'ひくい' }, fr: 'ならべよう (prix) : la fin de l’explication (nombres et tours de 10円)', ja: '並べよう（値段）：説明（数字と10円玉のタワー）' },
  { cle: 'ordre.finKazu', groupe: 'general', defaut: 'すうじが だんだん {変化数} なるね。 タワーは、 かずの ぶんだけ ブロックを つみあげたもの。 タワーも だんだん {変化} なるね。', vars: { 変化数: 'おおきく', 変化: 'たかく' }, fr: 'ならべよう (nombres) : la fin de l’explication (tours de blocs)', ja: '並べよう（数）：説明（ブロックのタワー）' },
  { cle: 'ordre.rappelPrix', groupe: 'general', defaut: '{形} ＝ すうじが {大小}', vars: { 形: 'やすい', 大小: 'ちいさい' }, fr: 'ならべよう (prix) : la règle prix ↔ nombre', ja: 'きまり：値段と数字' },
  { cle: 'ordre.pourquoiPrix', groupe: 'general', prefixe: true, defaut: '{あ}は {一}、 {い}は {二}。 すうじを くらべると、 {数}の ほうが {大小}。 タワーも {高低}。 だから {あ}は いちばん {形く} ない。', vars: { あ: 'アイス', 一: '290円', い: 'えんぴつ', 二: '150円', 数: '150', 大小: 'ちいさい', 高低: 'ひくい', 形く: 'やすく' }, fr: 'ならべよう (prix), 1re aide : pourquoi la carte touchée n’est pas la bonne (comparée à une autre, qui n’est pas la réponse)', ja: '並べよう（値段）ヒント1：選んだものが違う理由' },
  { cle: 'ordre.pourquoiKazu', groupe: 'general', prefixe: true, defaut: '{あ}と {い}。 {い}の ほうが {大小}。 タワーも {高低}。 だから {あ}は いちばん {形く} ない。', vars: { あ: '31', い: '25', 大小: 'ちいさい', 高低: 'ひくい', 形く: 'ちいさく' }, fr: 'ならべよう (nombres), 1re aide : pourquoi le nombre touché n’est pas le bon', ja: '並べよう（数）ヒント1：選んだ数が違う理由' },
  { cle: 'ordre.pourquoiPlus', groupe: 'general', prefixe: true, defaut: '{あ}より {高低} タワーが あるよ。 だから {あ}は いちばん {形く} ない。', vars: { あ: 'えんぴつ', 高低: 'ひくい', 形く: 'やすく' }, fr: 'ならべよう, 1re aide : la carte touchée n’est pas la bonne (seule la réponse la bat : on ne la montre pas)', ja: '並べよう ヒント1：もっと低いタワーがある' },
  { cle: 'ordre.toursQuestion', groupe: 'general', defaut: 'いちばん {形}のは、 いちばん {高低} タワー。 どれかな？', vars: { 形: 'やすい', 高低: 'ひくい' }, fr: 'ならべよう, 1re aide : la question avec les tours', ja: '並べよう ヒント1：タワーで質問' },
  { cle: 'ordre.montre', groupe: 'general', prefixe: true, defaut: 'いちばん {形}のは これ。', vars: { 形: 'みじかい' }, fr: 'ならべよう, dernière aide : la bonne chose s’allume', ja: '並べよう 最後のヒント：正しい物が光る' },
  { cle: 'ordre.rappel', groupe: 'general', defaut: 'いちばん {形}のから じゅんに えらぶ', vars: { 形: 'みじかい' }, fr: 'ならべよう : règle rappelée', ja: 'きまり：並べ方' },
  { cle: 'otsukare', groupe: 'general', defaut: 'おつかれさま！', fr: 'Fin d’une série (titre)', ja: '終わり（見出し）' },
  { cle: 'finSerie', groupe: 'general', defaut: '{数}問《もん》 できたよ。', vars: { 数: 6 }, fr: 'Fin d’une série de questions', ja: '問題の終わり' },
  { cle: 'finLecon', groupe: 'general', defaut: 'さいごまで できたね！', fr: 'Fin d’une leçon べんきょう', ja: 'べんきょうの終わり' },

  // ----- かず
  { cle: 'kazu.compter', groupe: 'kazu', defaut: 'おしい！ ひとつずつ、 ゆびで さしながら かぞえよう。', fr: 'いくつ？ : erreur de comptage', ja: '「いくつ？」数え間違い' },
  { cle: 'kazu.lireVoix', groupe: 'kazu', defaut: 'おしい！ こえを よく きいてね。', fr: 'よみかた : choisir le nombre entendu', ja: '「よみかた」聞いた数を選ぶ' },
  { cle: 'kazu.lirePetit', groupe: 'kazu', defaut: 'おしい！ ●を かぞえて みよう。', fr: 'よみかた : nombre jusqu’à 10', ja: '「よみかた」10まで' },
  { cle: 'kazu.lireGrand', groupe: 'kazu', defaut: 'おしい！ ◇10の まとまりと ●を よく 見《み》てね。', fr: 'よみかた : nombre plus grand que 10', ja: '「よみかた」10より大きい数' },
  { cle: 'kazu.baraErreur', groupe: 'kazu', defaut: 'おしい！ ◎ばらを ゆびで さしながら かぞえよう。', fr: '10の まとまり : les ばら sont fausses', ja: '「10の まとまり」ばらの間違い' },
  { cle: 'kazu.dixErreur', groupe: 'kazu', defaut: 'おしい！ ◇10の まとまりを さきに かぞえよう。', fr: '10の まとまり : les dizaines sont fausses', ja: '「10の まとまり」10の間違い' },
  { cle: 'kazu.aideBara', groupe: 'kazu', defaut: '◇10の まとまりは あって いるよ。 {数}。 こんどは ◎ばらを ひとつずつ かぞえよう。', vars: { 数: 30 }, fr: '10の まとまり : aide quand les dizaines sont justes', ja: '「10の まとまり」10はあっている時のヒント' },
  { cle: 'kazu.aideDix', groupe: 'kazu', defaut: '◎ばらは あって いるよ。 ◇10の まとまりを 10ずつ かぞえよう： {かぞえる}。', vars: { かぞえる: 'じゅう、 にじゅう、 さんじゅう' }, fr: '10の まとまり : aide quand les ばら sont justes', ja: '「10の まとまり」ばらはあっている時のヒント' },
  { cle: 'kazu.comparer', groupe: 'kazu', defaut: 'おしい！ ◇10の まとまりの かずを くらべよう。', fr: 'どっちが 大きい？ : erreur', ja: '「どっちが 大きい？」間違い' },
  { cle: 'son.autre', groupe: 'kazu', defaut: 'おしい！ 「{よみ}」は {かず}の とき。 ここは {数}だよ。', vars: { よみ: 'よんほん', かず: 4, 数: 3 }, fr: 'かぞえかた : lecture d’un autre nombre', ja: '「かぞえかた」別の数の読み方を選んだ' },
  { cle: 'son.pareil', groupe: 'kazu', defaut: 'おしい！ {数}の ときは おとが かわらないよ。 「{よみかた}」と 「{助数詞}」で 「{こたえ}」。', vars: { 数: 2, よみかた: 'に', 助数詞: 'ほん', こたえ: 'にほん' }, fr: 'かぞえかた : le son ne change pas', ja: '「かぞえかた」音が変わらない数' },
  { cle: 'son.change', groupe: 'kazu', defaut: 'おしい！ {数}の ときは おとが かわるよ。 {かわる} かわって 「{こたえ}」。 おぼえよう。', vars: { 数: 6, かわる: '「ろく」が 「ろっ」に、 「ほん」が 「ぽん」に', こたえ: 'ろっぽん' }, fr: 'かぞえかた : le son change (à retenir)', ja: '「かぞえかた」音が変わる数（覚える）' },
  { cle: 'son.nin12', groupe: 'kazu', defaut: 'おしい！ ひとは 1で 「ひとり」、 2で 「ふたり」。 とくべつな いいかた だよ。 おぼえよう。', fr: 'かぞえかた : ひとり, ふたり', ja: '「かぞえかた」ひとり・ふたり' },
  { cle: 'son.nin4', groupe: 'kazu', defaut: 'おしい！ 4の ときは 「よん」では なくて 「よ」： 「よにん」。 おぼえよう。', fr: 'かぞえかた : よにん', ja: '「かぞえかた」よにん' },

  // ----- ながさ
  { cle: 'nagasa.oshii', groupe: 'nagasa', defaut: 'おしい！ はしを よく 見《み》てね。', fr: 'Erreur (objets alignés)', ja: '間違い（そろっている物）' },
  { cle: 'nagasa.tehon', groupe: 'nagasa', defaut: 'おしい！ 手本《てほん》の はしと くらべてね。', fr: '手本と 同じ : erreur', ja: '「手本と 同じ」間違い' },
  { cle: 'nagasa.soroe', groupe: 'nagasa', defaut: 'おしい！ はしを そろえて 見《み》よう。', fr: 'ずれている, ななめ : erreur', ja: '「ずれている」「ななめ」間違い' },
  { cle: 'nagasa.barres', groupe: 'nagasa', defaut: 'ぼうで くらべて 見《み》よう。', fr: 'cm で くらべる : aide (barres)', ja: '「cm で くらべる」ヒント（ぼう）' },
  { cle: 'nagasa.soroeta', groupe: 'nagasa', defaut: 'はしを そろえたよ。', fr: 'Bouton そろえる', ja: '「そろえる」ボタン' },
  // ものさしで はかろう : lire une règle (l'objet part de 0, puis le piège : il part de 3…)
  { cle: 'mono.gauche0', groupe: 'nagasa', prefixe: true, defaut: 'ひだりの はしは 0。', fr: 'Règle, 1re aide : le bout gauche est sur 0 (le 0 s’allume)', ja: 'ものさし ヒント1：左のはしは0' },
  { cle: 'mono.droite0', groupe: 'nagasa', prefixe: true, defaut: '0から はじまって いるから、 みぎの はしの 数字《すうじ》が 長《なが》さ。', fr: 'Règle, 1re aide : on lit le nombre sous le bout droit (il s’allume)', ja: 'ものさし ヒント1：右のはしの数字が長さ' },
  { cle: 'mono.gauche', groupe: 'nagasa', prefixe: true, defaut: 'ひだりの はしを 見《み》て。 0では なくて、 {数}から はじまって いるよ。', vars: { 数: 3 }, fr: 'Règle, 1re aide (le piège) : l’objet ne part pas de 0', ja: 'ものさし ヒント1：0からではない' },
  { cle: 'mono.glisser', groupe: 'nagasa', prefixe: true, defaut: '0に あわせよう。', fr: 'Règle, 1re aide (le piège) : l’objet glisse jusqu’au 0', ja: 'ものさし ヒント1：0にあわせる（動く）' },
  { cle: 'mono.droite', groupe: 'nagasa', prefixe: true, defaut: 'これで、 みぎの はしの 数字《すうじ》が 長《なが》さ。', fr: 'Règle, 1re aide (le piège) : après le glissement, on lit le bout droit', ja: 'ものさし ヒント1：あわせたあと右のはしを読む' },
  { cle: 'mono.cases', groupe: 'nagasa', prefixe: true, defaut: '1 cmずつ かぞえよう。', fr: 'Règle, 2e aide : on compte les cm un à un (les cases s’allument)', ja: 'ものさし ヒント2：1 cmずつ数える' },
  { cle: 'mono.total', groupe: 'nagasa', prefixe: true, defaut: '1 cmが {数}こで {長}。', vars: { 数: 7, 長: '7 cm' }, fr: 'Règle, 2e aide : le total compté', ja: 'ものさし ヒント2：1 cmが7こで7 cm' },
  { cle: 'mono.encore', groupe: 'nagasa', defaut: 'おしい！ 1 cmずつ かぞえて みよう。', fr: 'Règle : erreur après toutes les aides', ja: 'ものさし：ヒントのあとの間違い' },
  { cle: 'mono.rappel0', groupe: 'nagasa', defaut: '0に あわせて、 みぎの はしの 数字《すうじ》を よむ', fr: 'Règle rappelée : l’objet part de 0', ja: 'きまり：0にあわせて右のはしを読む' },
  { cle: 'mono.rappel', groupe: 'nagasa', defaut: '0から じゃ ない ときは、 1 cmを かぞえる', fr: 'Règle rappelée : l’objet ne part pas de 0', ja: 'きまり：0からでないときは1 cmを数える' },
  // ちがいは なん cm？ : la différence entre deux longueurs
  { cle: 'ecart.bout', groupe: 'nagasa', prefixe: true, defaut: 'みじかい ほうの はしに せんを ひくよ。', fr: 'ちがいは, 1re aide : un trait au bout du plus court', ja: 'ちがい ヒント1：短い方のはしに線' },
  { cle: 'ecart.depasse', groupe: 'nagasa', prefixe: true, defaut: 'はみだした ところが ちがい。', fr: 'ちがいは, 1re aide : la partie qui dépasse s’entoure', ja: 'ちがい ヒント1：はみ出したところ' },
  { cle: 'ecart.compter', groupe: 'nagasa', prefixe: true, defaut: 'はみだした ところを 1 cmずつ かぞえよう。', fr: 'ちがいは, 2e aide : on compte les cm qui dépassent', ja: 'ちがい ヒント2：1 cmずつ数える' },
  { cle: 'ecart.fin', groupe: 'nagasa', defaut: 'ちがいは {差}。', vars: { 差: '5 cm' }, fr: 'ちがいは : la conclusion', ja: 'ちがいは〇cm' },
  { cle: 'ecart.encore', groupe: 'nagasa', defaut: 'おしい！ はみだした ところを かぞえよう。', fr: 'ちがいは : erreur après toutes les aides', ja: 'ちがい：ヒントのあとの間違い' },
  { cle: 'ecart.rappel', groupe: 'nagasa', defaut: 'ちがい ＝ 長《なが》い ほう − 短《みじか》い ほう', fr: 'ちがいは : règle rappelée', ja: 'きまり：ちがい' },
  { cle: 'regle.nagasa.long', groupe: 'nagasa', defaut: '長《なが》い ＝ 数字《すうじ》が 大《おお》きい', fr: 'Règle rappelée : le plus long', ja: 'きまり：長い' },
  { cle: 'regle.nagasa.court', groupe: 'nagasa', defaut: '短《みじか》い ＝ 数字《すうじ》が 小《ちい》さい', fr: 'Règle rappelée : le plus court', ja: 'きまり：短い' },

  // ----- おもさ・かさ
  { cle: 'mv.devine', groupe: 'mv', defaut: 'そう おもうよね。 はかりで たしかめよう。', fr: '見た目と ちがう : après la devinette', ja: '「見た目と ちがう」予想のあと' },
  { cle: 'mv.hakari', groupe: 'mv', defaut: 'おしい！ はりを よく 見《み》てね。', fr: 'はかり à aiguille : erreur', ja: '針のはかり：間違い' },
  { cle: 'mv.hakariNum', groupe: 'mv', defaut: 'おしい！ はかりの 数字《すうじ》を よく 見《み》てね。', fr: 'はかり numérique : erreur', ja: 'デジタルのはかり：間違い' },
  { cle: 'mv.verres', groupe: 'mv', defaut: 'おしい！ たかさを よく 見《み》てね。', fr: 'Verres identiques : erreur', ja: '同じコップ：間違い' },
  { cle: 'mv.transvaser', groupe: 'mv', defaut: 'おしい！ {どこ} うつして くらべよう。 うつしても かさは かわらないよ。', vars: { どこ: 'おなじ なべに' }, fr: 'うつして くらべよう : erreur', ja: '「うつして くらべよう」間違い' },
  { cle: 'mv.aidePoids', groupe: 'mv', defaut: 'はかりで くらべて 見《み》よう。', fr: 'g で くらべる : aide', ja: '「g で くらべる」ヒント' },
  { cle: 'mv.aideLiquide', groupe: 'mv', defaut: 'カップで くらべて 見《み》よう。', fr: 'mL で くらべる : aide', ja: '「mL で くらべる」ヒント' },
  { cle: 'lecture.grands', groupe: 'mv', defaut: 'おしい！ はりの さきを よく 見《み》てね。 まず 大《おお》きい 目《め》もりを 見《み》よう。 はりの すぐ まえの 大《おお》きい 目《め》もりは いくつ？', fr: 'はかりを よもう : les centaines sont fausses', ja: '「はかりを よもう」100の位の間違い' },
  { cle: 'lecture.juste', groupe: 'mv', defaut: 'おしい！ はりは ちょうど 大《おお》きい 目《め》もりを さして いるよ。 その すうじを よもう。', vars: { 数: 300 }, fr: 'はかりを よもう : l’aiguille est sur un grand trait', ja: '「はかりを よもう」針が大きい目もりの上' },
  { cle: 'lecture.petits', groupe: 'mv', defaut: 'おしい！ {数}は あって いるよ。 そこから ちいさい 目《め》もりを ひとつずつ かぞえよう。 1つで 10 g。', vars: { 数: 200 }, fr: 'はかりを よもう : les dizaines sont fausses', ja: '「はかりを よもう」10の位の間違い' },
  { cle: 'lecture.petitsZero', groupe: 'mv', defaut: 'おしい！ ちいさい 目《め》もりを 0から ひとつずつ かぞえよう。 1つで 10 g。', fr: 'はかりを よもう : moins de 100 g', ja: '「はかりを よもう」100 gより少ない' },
  { cle: 'regle.omosa.plus', groupe: 'mv', defaut: '重《おも》い ＝ 数字《すうじ》が 大《おお》きい', fr: 'Règle rappelée : le plus lourd', ja: 'きまり：重い' },
  { cle: 'regle.omosa.moins', groupe: 'mv', defaut: '軽《かる》い ＝ 数字《すうじ》が 小《ちい》さい', fr: 'Règle rappelée : le plus léger', ja: 'きまり：軽い' },
  { cle: 'regle.kasa.plus', groupe: 'mv', defaut: '多《おお》い ＝ 数字《すうじ》が 大《おお》きい', fr: 'Règle rappelée : le plus de liquide', ja: 'きまり：多い' },
  { cle: 'regle.kasa.moins', groupe: 'mv', defaut: '少《すく》ない ＝ 数字《すうじ》が 小《ちい》さい', fr: 'Règle rappelée : le moins de liquide', ja: 'きまり：少ない' },

  // ----- おかね
  { cle: 'okane.ikura', groupe: 'okane', defaut: 'おかねは ぜんぶで いくら？', fr: 'いくら？ : la question', ja: '「いくら？」問題' },
  { cle: 'okane.tariru', groupe: 'okane', defaut: '{もの}を かいたい。 おかねは たりる？', vars: { もの: 'パン' }, fr: 'たりる？ : la question', ja: '「たりる？」問題' },
  { cle: 'okane.payer', groupe: 'okane', defaut: '{もの}を かおう。 ちょうど {円} はらってね。', vars: { もの: 'パン', 円: '130円' }, fr: 'はらって みよう : la question', ja: '「はらって みよう」問題' },
  { cle: 'okane.trier', groupe: 'okane', prefixe: true, defaut: '大《おお》きい おかねから ならべよう。', fr: 'Aide : les pièces se rangent, de la plus grande à la plus petite', ja: 'ヒント：大きいお金から並べる（動く）' },
  { cle: 'okane.toucher', groupe: 'okane', defaut: 'おかねを さわって ならべよう', fr: 'Pièces en vrac : on les touche pour les ranger (écrit dans la rangée vide)', ja: 'お金をさわるとここに並ぶ（空の列）' },
  { cle: 'okane.ranges', groupe: 'okane', prefixe: true, defaut: 'ぜんぶ ならんだね。 大《おお》きい おかねから かぞえよう。', fr: 'Toutes les pièces rangées par l’élève', ja: '全部並べたとき' },
  { cle: 'okane.compter', groupe: 'okane', prefixe: true, defaut: '大《おお》きい おかねから かぞえよう。', fr: 'Aide : on compte en cumulant (chaque pièce s’allume)', ja: 'ヒント：大きいお金から数える' },
  { cle: 'okane.total', groupe: 'okane', prefixe: true, defaut: 'ぜんぶで {円}。', vars: { 円: '132円' }, fr: 'Aide et explication : le total', ja: 'ぜんぶで〇円' },
  { cle: 'okane.ecritTotal', groupe: 'okane', defaut: 'ぜんぶで {円}', vars: { 円: '132円' }, fr: 'Le total écrit sous les pièces', ja: 'お金の下の合計' },
  { cle: 'okane.encore', groupe: 'okane', defaut: 'おしい！ 大《おお》きい おかねから じゅんばんに かぞえよう。', fr: 'いくら？ : erreur après toutes les aides', ja: '「いくら？」ヒントのあとの間違い' },
  { cle: 'okane.motteiru', groupe: 'okane', defaut: 'もって いる おかね', fr: 'たりる？ : le titre du porte-monnaie', ja: '「たりる？」持っているお金' },
  { cle: 'okane.btnTariru', groupe: 'okane', defaut: 'たりる', fr: 'たりる？ : bouton « assez »', ja: '「たりる」ボタン' },
  { cle: 'okane.btnTarinai', groupe: 'okane', defaut: 'たりない', fr: 'たりる？ : bouton « pas assez »', ja: '「たりない」ボタン' },
  { cle: 'okane.comparer', groupe: 'okane', prefixe: true, defaut: 'もって いる おかねは {円}、 ねだんは {値}。 くらべよう。', vars: { 円: '160円', 値: '150円' }, fr: 'たりる？, 2e aide : deux barres, l’argent qu’on a et le prix', ja: '「たりる？」ヒント2：持っているお金と値段の棒' },
  { cle: 'okane.barreAvoir', groupe: 'okane', defaut: 'もって いる', fr: 'たりる？ : la barre de l’argent qu’on a', ja: '棒：持っている' },
  { cle: 'okane.barrePrix', groupe: 'okane', defaut: 'ねだん', fr: 'たりる？ : la barre du prix', ja: '棒：値段' },
  { cle: 'okane.assez', groupe: 'okane', defaut: 'もって いる おかねは {円}。 {値}より おおいから たりる。 おつりは {差}。', vars: { 円: '160円', 値: '150円', 差: '10円' }, fr: 'たりる？ : explication (assez)', ja: '「たりる？」説明：たりる' },
  { cle: 'okane.chodo', groupe: 'okane', defaut: 'もって いる おかねは {円}。 ちょうど {値}だから たりる。 おつりは なし。', vars: { 円: '150円', 値: '150円' }, fr: 'たりる？ : explication (juste assez)', ja: '「たりる？」説明：ちょうど' },
  { cle: 'okane.pasAssez', groupe: 'okane', defaut: 'もって いる おかねは {円}。 {値}より すくないから たりない。 あと {差} いるね。', vars: { 円: '80円', 値: '100円', 差: '20円' }, fr: 'たりる？ : explication (pas assez)', ja: '「たりる？」説明：たりない' },
  { cle: 'okane.tariruEncore', groupe: 'okane', defaut: 'おしい！ もって いる おかねと ねだんを くらべよう。', fr: 'たりる？ : erreur après toutes les aides', ja: '「たりる？」ヒントのあとの間違い' },
  { cle: 'okane.plateau', groupe: 'okane', defaut: 'だした おかね： {円}', vars: { 円: '110円' }, fr: 'はらって みよう : le plateau et son total', ja: '出したお金（合計）' },
  { cle: 'okane.saifu', groupe: 'okane', defaut: 'さいふ（さわって だす）', fr: 'はらって みよう : le porte-monnaie', ja: 'さいふ（さわって出す）' },
  { cle: 'okane.donner', groupe: 'okane', prefixe: true, defaut: '{円}を だそう。', vars: { 円: '100円' }, fr: 'はらって みよう, aide : la pièce à donner (elle s’allume)', ja: 'ヒント：出すお金（光る）' },
  { cle: 'okane.reprendre', groupe: 'okane', prefixe: true, defaut: '{円}を さいふに もどそう。', vars: { 円: '10円' }, fr: 'はらって みよう, aide : la pièce à reprendre', ja: 'ヒント：もどすお金' },
  { cle: 'okane.payerAide', groupe: 'okane', prefixe: true, defaut: '大《おお》きい おかねから だそう。', fr: 'はらって みよう : aide générale', ja: 'ヒント：大きいお金から出す' },
  { cle: 'okane.trop', groupe: 'okane', prefixe: true, defaut: '{円}。 {値}より おおいよ。 さわって もどそう。', vars: { 円: '150円', 値: '130円' }, fr: 'はらって みよう : trop donné', ja: '出しすぎ' },
  { cle: 'okane.paye', groupe: 'okane', defaut: 'ぜんぶで {円}。 ちょうど はらえたね。', vars: { 円: '130円' }, fr: 'はらって みよう : réussi', ja: 'ちょうど払えた' },
  { cle: 'manque.question', groupe: 'okane', defaut: '{もの}は {値}。 いま {円} ある。 あと {なん} あれば かえる？', vars: { もの: 'パン', 値: '150円', 円: '120円', なん: 'なん円' }, fr: 'あと なん円？ : la question', ja: '「あと なん円？」問題' },
  { cle: 'manque.debut', groupe: 'okane', prefixe: true, defaut: '{円}から {値}まで、 おかねを たして いこう。', vars: { 円: '120円', 値: '150円' }, fr: 'あと なん円？, 1re aide : on complète avec des pièces jusqu’au prix', ja: 'ヒント1：ねだんまでお金をたす' },
  { cle: 'manque.total', groupe: 'okane', prefixe: true, defaut: 'たした おかねは {差}。', vars: { 差: '30円' }, fr: 'あと なん円？, 1re aide : ce qu’on a ajouté', ja: 'ヒント1：たしたお金' },
  { cle: 'manque.fin', groupe: 'okane', defaut: 'あと {差} あれば かえるね。', vars: { 差: '30円' }, fr: 'あと なん円？ : la conclusion', ja: 'あと〇円あれば買える' },
  { cle: 'manque.encore', groupe: 'okane', defaut: 'おしい！ もって いる おかねから ねだんまで、 たして かぞえよう。', fr: 'あと なん円？ : erreur après toutes les aides', ja: '「あと なん円？」ヒントのあとの間違い' },
  { cle: 'manque.rappel', groupe: 'okane', defaut: 'あと いくら ＝ ねだん − もって いる おかね', fr: 'あと なん円？ : règle rappelée', ja: 'きまり：あといくら' },
  { cle: 'okane.rappelIkura', groupe: 'okane', defaut: '大《おお》きい おかねから かぞえる', fr: 'Règle rappelée : compter l’argent', ja: 'きまり：大きいお金から数える' },
  { cle: 'okane.rappelTariru', groupe: 'okane', defaut: 'おかねが ねだんより おおいか おなじ ＝ たりる', fr: 'Règle rappelée : assez d’argent', ja: 'きまり：たりる' },
  { cle: 'okane.rappelPayer', groupe: 'okane', defaut: '大《おお》きい おかねから だす', fr: 'Règle rappelée : payer', ja: 'きまり：大きいお金から出す' },
];
export const GROUPES_TEXTES = ['general', 'kazu', 'nagasa', 'mv', 'okane'];
const PAR_CLE = Object.fromEntries(TEXTES_PERSO.map((d) => [d.cle, d]));

/* ----- Stockage ----- */

function lireStockage() {
  try { return JSON.parse(localStorage.getItem(CLE_STOCKAGE)) || {}; } catch { return {}; }
}
let perso = lireStockage();
// Rend false si l'appareil refuse l'écriture (stockage plein ou navigation privée) : l'appelant le dit.
function ecrireStockage() {
  try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(perso)); return true; } catch { return false; }
}
export const textePerso = (cle) => perso[cle] ?? null;
export const texteActuel = (cle) => perso[cle] ?? PAR_CLE[cle]?.defaut ?? '';
export const nbTextesPerso = () => Object.keys(perso).filter((c) => PAR_CLE[c]).length;
// Un texte vide, ou identique à l'original, revient à l'original.
export function definirTextePerso(cle, texte) {
  if (!PAR_CLE[cle]) return;
  const t = (texte ?? '').replace(/\r\n?/g, '\n').trim();
  if (!t || t === PAR_CLE[cle].defaut) delete perso[cle];
  else perso[cle] = t;
  ecrireStockage();
}
export function toutRetablir() {
  perso = {};
  ecrireStockage();
}

/* ----- Du texte écrit par l'adulte aux segments de l'appli ----- */

const UNITES = { kg: 'kg', mL: 'ml', cm: 'cm', g: 'g', L: 'l', m: 'm', 円: 'yen' };
const MOTIF = /\{([^}]+)\}|｜([^《｜]+)《([^》]+)》|([\u3400-\u9FFF々〆]+)《([^》]+)》|(\d+(?:\.\d+)?)[ \u00a0]?(kg|mL|cm|g|L|m|円)(?![A-Za-z])/g;

// Dans un groupe à furigana (｜大きな 木《おおきな き》), l'espace devient insécable : htmlMots coupe aux espaces.
const insecable = (s) => s.replace(/[ \u3000]/g, '\u00a0');

export function analyserTexte(texte, vars = {}) {
  const segs = [];
  const ajouter = (v) => {
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) v.forEach(ajouter);
    else if (typeof v === 'number') segs.push(String(v));
    else segs.push(v);
  };
  let fin = 0;
  for (const m of String(texte).matchAll(MOTIF)) {
    ajouter(texte.slice(fin, m.index));
    fin = m.index + m[0].length;
    if (m[1] !== undefined) ajouter(m[1] in vars ? vars[m[1]] : m[0]);
    else if (m[2] !== undefined) ajouter(K(insecable(m[2]), insecable(m[3])));
    else if (m[4] !== undefined) ajouter(K(m[4], insecable(m[5])));
    else ajouter(segU(m[6], UNITES[m[7]]));
  }
  ajouter(texte.slice(fin));
  // 目《め》もり : le mot qu'on touche pour l'explication 「目もりって なに？」.
  for (let i = 0; i < segs.length - 1; i++) {
    const s = segs[i];
    const suite = segs[i + 1];
    if (s && s.k === '目' && s.y === 'め' && typeof suite === 'string' && suite.startsWith('もり')) {
      segs.splice(i, 2, MEMORI, ...(suite.length > 2 ? [suite.slice(2)] : []));
    }
  }
  return segs;
}

// Le texte (modifié, ou d'origine) d'une clé, prêt à afficher et à dire.
export function tp(cle, vars = {}) {
  const d = PAR_CLE[cle];
  if (!d) return [cle];
  const segs = analyserTexte(texteActuel(cle), vars);
  if (d.prefixe) {
    const dernier = segs[segs.length - 1];
    if (typeof dernier !== 'string' || !/\s$/.test(dernier)) segs.push(' ');
  }
  return segs;
}
// Pour écouter un texte dans l'espace parents : avec les exemples de ses variables.
export const exempleTexte = (cle, texte) => analyserTexte(texte ?? texteActuel(cle), PAR_CLE[cle]?.vars || {});
export const variablesDe = (cle) => Object.keys(PAR_CLE[cle]?.vars || {});

/* ----- Fichier tableur (CSV) : exporter, modifier sur un ordinateur, réimporter ----- */

const ENTETES = ['キー', '場所', '説明', '元の文', '新しい文'];
const champ = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
export function exporterCSV(langue) {
  const lignes = [ENTETES.map(champ).join(',')];
  TEXTES_PERSO.forEach((d) => {
    lignes.push([d.cle, d.groupe, langue === 'ja' ? d.ja : d.fr, d.defaut, perso[d.cle] ?? ''].map(champ).join(','));
  });
  // BOM : Excel reconnaît alors l'UTF-8 (sinon les kana s'affichent mal).
  return `\uFEFF${lignes.join('\r\n')}\r\n`;
}

// Un lecteur CSV simple : guillemets, virgules et retours à la ligne dans les champs ; « ; » ou tabulation aussi.
function lireCSV(texte) {
  const t = texte.replace(/^\uFEFF/, '');
  const premiere = t.split(/\r?\n/, 1)[0] || '';
  const sep = [',', ';', '\t'].map((c) => [c, premiere.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const lignes = [];
  let ligne = [];
  let val = '';
  let guillemets = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (guillemets) {
      if (c === '"' && t[i + 1] === '"') { val += '"'; i++; } else if (c === '"') guillemets = false; else val += c;
    } else if (c === '"') guillemets = true;
    else if (c === sep) { ligne.push(val); val = ''; } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      ligne.push(val); lignes.push(ligne); ligne = []; val = '';
    } else val += c;
  }
  if (val || ligne.length) { ligne.push(val); lignes.push(ligne); }
  return lignes.filter((l) => l.some((x) => x.trim()));
}

// Réimporter : la colonne 新しい文 remplace le texte (vide : on revient à l'original). Rend le nombre de textes lus.
export function importerCSV(texte) {
  const lignes = lireCSV(String(texte || '').replace(/^\uFEFF/, ''));
  if (!lignes.length) return { lus: 0, inconnus: 0 };
  const entete = lignes[0].map((x) => x.trim());
  // Sans les deux colonnes attendues (fichier mal encodé ou autre tableau), on n'importe rien :
  // deviner la colonne enregistrait du charabia avec un message de succès.
  if (!entete.includes('キー') || !entete.includes('新しい文')) return { lus: 0, inconnus: lignes.length };
  const iCle = entete.indexOf('キー');
  const iNouveau = entete.indexOf('新しい文');
  let lus = 0;
  let inconnus = 0;
  lignes.slice(entete.includes('キー') ? 1 : 0).forEach((l) => {
    const cle = (l[iCle] || '').trim();
    if (!PAR_CLE[cle]) { inconnus += 1; return; }
    // Un texte d'aide reste court (300 caractères) et sans caractère de remplacement (fichier abîmé).
    const nouveau = (l[iNouveau] || '').replace(/\r\n?/g, '\n').trim().slice(0, 300);
    if (nouveau.includes('\uFFFD')) { inconnus += 1; return; }
    if (nouveau) perso[cle] = nouveau; else delete perso[cle];
    if (nouveau === PAR_CLE[cle].defaut) delete perso[cle];
    lus += 1;
  });
  const enregistre = ecrireStockage();
  return { lus, inconnus, enregistre };
}
