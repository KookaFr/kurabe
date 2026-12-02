/* ==========================================================================
   Couche plateforme : tout ce qui touche à l'appareil passe par ici
   (voix, stockage, vibration, installation). Une application native (Capacitor)
   remplacera ces implémentations sans toucher au reste du code.
   ========================================================================== */

const synthese = 'speechSynthesis' in window ? window.speechSynthesis : null;

/* ----- Voix : la synthèse vocale du navigateur ----- */
const voix = {
  get disponible() { return Boolean(synthese); },
  // Les voix installées (parfois vides au démarrage : voir surChangementVoix).
  voixDisponibles() { return synthese ? synthese.getVoices() : []; },
  // Dit un texte (la parole en cours est interrompue). onend est aussi appelé en cas d'erreur.
  parler(texte, { voix: choisie = null, rate = 1, pitch = 1, lang = 'ja-JP', onend = null } = {}) {
    synthese.cancel();
    const enonce = new SpeechSynthesisUtterance(texte);
    if (onend) {
      enonce.onend = onend;
      enonce.onerror = onend;
    }
    enonce.lang = lang;
    if (choisie) enonce.voice = choisie;
    enonce.rate = rate;
    enonce.pitch = pitch;
    synthese.speak(enonce);
  },
  annuler() {
    if (synthese) { try { synthese.cancel(); } catch { /* rien */ } }
  },
  // Les voix arrivent parfois après le démarrage.
  surChangementVoix(cb) {
    if (synthese && typeof synthese.addEventListener === 'function') synthese.addEventListener('voiceschanged', cb);
  },
};

/* ----- Stockage des photos (IndexedDB, sur l'appareil seulement) ----- */

const stockage = (() => {
  let db = null;
  const memoire = new Map();

  const ouvrir = () => new Promise((resoudre) => {
    try {
      const requete = indexedDB.open('kurabe', 1);
      requete.onupgradeneeded = () => requete.result.createObjectStore('objets', { keyPath: 'id' });
      requete.onsuccess = () => { db = requete.result; resoudre(true); };
      requete.onerror = () => resoudre(false);
      requete.onblocked = () => resoudre(false);
    } catch {
      resoudre(false);
    }
  });

  const transaction = (mode, fn) => new Promise((resoudre) => {
    try {
      const t = db.transaction('objets', mode);
      const r = fn(t.objectStore('objets'));
      t.oncomplete = () => resoudre(r?.result);
      t.onerror = () => resoudre(null);
    } catch {
      resoudre(null);
    }
  });

  return {
    ouvrir,
    get persistant() { return Boolean(db); },
    async tous() {
      if (!db) return [...memoire.values()];
      const liste = await transaction('readonly', (s) => s.getAll());
      return Array.isArray(liste) ? liste : [];
    },
    async mettre(objet) {
      memoire.set(objet.id, objet);
      if (db) await transaction('readwrite', (s) => s.put(objet));
    },
    async enlever(id) {
      memoire.delete(id);
      if (db) await transaction('readwrite', (s) => s.delete(id));
    },
  };
})();

/* ----- Fichiers : enregistrer un fichier sur l'appareil (textes des aides, au format tableur) ----- */
const fichiers = {
  async enregistrer(nom, contenu, type = 'text/plain') {
    // Page de démonstration (Artifact claude.ai) : le cadre n'autorise pas les téléchargements directs ;
    // le fichier passe par la fonction d'enregistrement de claude.ai (l'utilisateur confirme).
    if (window.KURABE_ARTIFACT && window.claude && typeof window.claude.use === 'function') {
      const telechargements = await window.claude.use('downloads');
      if (telechargements) {
        try { await telechargements.save({ filename: nom, data: contenu }); } catch { /* refusé ou indisponible */ }
        return;
      }
    }
    // Tablette, téléphone : la feuille de partage (« Enregistrer dans Fichiers », AirDrop, e-mail). Dans une app
    // installée sur iPad, un lien de téléchargement ne fait rien.
    try {
      const fichier = new File([contenu], nom, { type });
      if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [fichier] })) {
        await navigator.share({ files: [fichier], title: nom });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;   // l'adulte a fermé la feuille de partage
    }
    const url = URL.createObjectURL(new Blob([contenu], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nom;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  },
};

/* ----- Retour haptique ----- */
const retour = {
  vibrer(ms) {
    if (navigator.vibrate) navigator.vibrate(ms);
  },
};

/* ----- Installation : le service worker (hors ligne, mises à jour) -----
   surNouvelleVersion(activer) : une nouvelle version attend ; activer() la met en service (la page se recharge). */
const installation = {
  // Pas de service worker dans la page de démonstration (Artifact) : elle n'a pas de sw.js à côté.
  possible: !window.KURABE_ARTIFACT && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'),
  enregistrerServiceWorker(surNouvelleVersion) {
    let rechargement = false;
    // Première installation : le service worker prend la page en main (clients.claim) avec le même code ;
    // recharger renverrait l'élève à l'accueil en pleine activité. On ne recharge que pour une mise à jour.
    let avaitUnServiceWorker = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!avaitUnServiceWorker) {
        avaitUnServiceWorker = true;
        return;
      }
      if (rechargement) return;
      rechargement = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const proposer = (sw) => {
        if (!navigator.serviceWorker.controller) return;   // première installation : rien à proposer
        surNouvelleVersion(() => sw.postMessage({ type: 'activer' }));
      };
      if (reg.waiting) proposer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', () => { if (sw.state === 'installed' && reg.waiting) proposer(reg.waiting); });
      });
      // Au retour dans l'app, et toutes les 15 minutes quand elle reste ouverte, on regarde s'il y a du nouveau.
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
      setInterval(() => { if (!document.hidden) reg.update().catch(() => {}); }, 15 * 60 * 1000);
    }).catch(() => {});
  },
  // Espace parents : chercher une nouvelle version tout de suite. Renvoie 'nouvelle' (prête : activer() la met
  // en service), 'a-jour', 'hors-ligne' (pas de réseau) ou 'impossible' (pas de service worker ici).
  async verifier() {
    if (!this.possible) return 'impossible';
    const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
    if (!reg) return 'impossible';
    try {
      await reg.update();
    } catch {
      return 'hors-ligne';
    }
    const attendre = (sw) => new Promise((ok) => {
      if (sw.state === 'installed' || sw.state === 'redundant') { ok(); return; }
      sw.addEventListener('statechange', () => { if (sw.state === 'installed' || sw.state === 'redundant') ok(); });
    });
    if (reg.installing) await attendre(reg.installing);
    return reg.waiting ? 'nouvelle' : 'a-jour';
  },
  activer() {
    navigator.serviceWorker.getRegistration().then((reg) => { if (reg && reg.waiting) reg.waiting.postMessage({ type: 'activer' }); });
  },
};

export const plateforme = { voix, stockage, retour, installation, fichiers };
