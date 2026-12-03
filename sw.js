/* くらべよう : fonctionnement hors ligne.
   VERSION change à chaque mise à jour (npm run version-sw l'écrit depuis git) : le nouveau cache se remplit,
   puis la page passe à la nouvelle version d'elle-même, à l'accueil (jamais pendant un exercice) ; jusque-là
   l'ancienne reste servie entière, pour ne jamais mélanger un index.html neuf et des modules src/ anciens. */
const VERSION = 'kurabe-v63-1c78fa1';
const FICHIERS = [
  './index.html', './kurabe.css', './manifest.webmanifest',
  './icone.svg', './icone-180.png', './icone-192.png', './icone-512.png', './icone-maskable-512.png',
  './polices/BIZUDPGothic-Regular.woff2', './polices/BIZUDPGothic-Bold.woff2',
  './src/accueil.js', './src/app.js', './src/dessins.js', './src/ecrans.js', './src/etude/etude.js',
  './src/etude/ruban.js', './src/etude/verre.js', './src/explications.js', './src/lecons/etapes-culture.js', './src/lecons/etapes-kazu.js',
  './src/lecons/etapes-masses.js', './src/lecons/etapes-oto.js', './src/lecons/moteur.js', './src/lecons/versement.js', './src/objets.js', './src/outils.js', './src/progres.js',
  './src/parents.js', './src/photos.js', './src/plateforme.js', './src/questions/chiffres.js', './src/questions/conversion.js', './src/questions/exemples.js',
  './src/questions/regle.js', './src/questions/okane.js', './src/questions/ordre.js', './src/questions/ecart.js', './src/questions/kazu.js', './src/questions/longueurs.js',
  './src/questions/mv.js', './src/questions/session.js', './src/reglages.js', './src/tactile.js',
  './src/suivi.js', './src/texte.js', './src/textes-perso.js', './src/version.js', './src/voix.js',
];

self.addEventListener('install', (ev) => {
  // cache: 'reload' : on va chercher les fichiers sur le réseau, jamais dans le cache HTTP du navigateur
  // (sinon un module vieux de quelques minutes pouvait se retrouver dans le nouveau cache).
  // Polices et icônes ne changent pas d'une version à l'autre : on les reprend de la version déjà installée
  // (la mise à jour se télécharge plus vite, et réussit même si on ferme l'app peu après).
  const fixes = (f) => /\/polices\/|\/icone/.test(f);
  ev.waitUntil(caches.open(VERSION)
    .then((c) => Promise.all(FICHIERS.map(async (f) => {
      const ancien = fixes(f) ? await caches.match(f) : null;
      if (ancien) return c.put(f, ancien);
      const r = await fetch(new Request(f, { cache: 'reload' }));
      if (!r.ok) throw new Error(`${f} : ${r.status}`);
      return c.put(f, r);
    })))
    // Jusqu'à la v52, la page attendait qu'on touche « あたらしく する » : on remplace ces versions tout de suite
    // (la page se recharge d'elle-même). Les suivantes se mettent en service seules, à l'accueil.
    .then(() => caches.keys())
    .then((cles) => {
      if (cles.some((c) => { const m = c.match(/^kurabe-v(\d+)/); return m && Number(m[1]) <= 52; })) self.skipWaiting();
    }));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => c.startsWith('kurabe-') && c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

// La page a accepté la nouvelle version : on prend la main, elle se recharge (controllerchange).
self.addEventListener('message', (ev) => {
  if (ev.data && ev.data.type === 'activer') self.skipWaiting();
});

// Cache d'abord : l'app marche sans réseau. Les fichiers de la version ne sont jamais réécrits dans son cache
// (sinon une version suivante s'y glisserait fichier par fichier) : on change de version en installant un nouveau
// service worker, avec la barre « あたらしく する ». Seul un fichier absent du cache est demandé au réseau.
self.addEventListener('fetch', (ev) => {
  const requete = ev.request;
  if (requete.method !== 'GET' || new URL(requete.url).origin !== self.location.origin) return;
  // Toute navigation (./, ./index.html, ./index.html?x) reçoit la même page.
  const cle = requete.mode === 'navigate' ? './index.html' : requete;
  ev.respondWith(caches.open(VERSION).then(async (cache) => {
    const enCache = await cache.match(cle, { ignoreSearch: true });
    if (enCache) return enCache;
    // La police complète n'est pas préchargée (4,4 Mo) : elle n'est demandée que si un kanji hors de l'app
    // apparaît, et on la garde alors pour le hors-ligne. Les autres fichiers ne sont jamais ajoutés ici.
    const reponse = await fetch(requete).catch(() => Response.error());
    if (reponse.ok && new URL(requete.url).pathname.includes('/polices/complet/')) cache.put(requete, reponse.clone());
    return reponse;
  }));
});
