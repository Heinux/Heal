/**
 * 432Hz SHIELD - INFINITY VERSION
 * Ratio: 432 / 440 = 0.98181818...
 */

const SACRED_RATIO = 0.98181818;
const STANDARD_RATIO = 1.0;

// État global
let isShieldActive = true;

/**
 * Cœur du système : Force l'application de la fréquence
 */
function enforceSacredGeometry(media) {
    if (!media) return;

    const targetRate = isShieldActive ? SACRED_RATIO : STANDARD_RATIO;
    // Si bouclier actif, on désactive la correction de pitch pour laisser le son descendre
    const targetPitchPreservation = !isShieldActive; 

    // 1. Force le Pitch (Hauteur)
    if (media.preservesPitch !== targetPitchPreservation) {
        if ('preservesPitch' in media) media.preservesPitch = targetPitchPreservation;
        else if ('mozPreservesPitch' in media) media.mozPreservesPitch = targetPitchPreservation;
        else if ('webkitPreservesPitch' in media) media.webkitPreservesPitch = targetPitchPreservation;
    }

    // 2. Force la Vitesse (Fréquence)
    // On applique seulement si l'écart est significatif pour éviter de spammer le navigateur
    if (Math.abs(media.playbackRate - targetRate) > 0.0001) {
        media.playbackRate = targetRate;
        // console.log(⁠ [Shield] Correction appliquée : ${isShieldActive ? '432Hz' : 'Standard'} ⁠);
    }
}

/**
 * Scanner global : Applique la correction à tous les médias trouvés
 */
function scanAndEnforce() {
    const medias = document.querySelectorAll('video, audio');
    medias.forEach(media => {
        enforceSacredGeometry(media);
        
        // On attache des écouteurs persistants pour les changements de source (YouTube Next Video)
        // L'événement 'durationchange' se produit quand une nouvelle vidéo est chargée dans le même lecteur
        if (!media.dataset.shieldAttached) {
            media.addEventListener('play', () => enforceSacredGeometry(media));
            media.addEventListener('durationchange', () => enforceSacredGeometry(media));
            media.addEventListener('emptied', () => enforceSacredGeometry(media));
            media.addEventListener('ratechange', () => enforceSacredGeometry(media));
            media.dataset.shieldAttached = "true";
        }
    });
}

/**
 * INITIALISATION & ÉCOUTE
 */

// 1. Récupérer l'état stocké au chargement
chrome.storage.local.get(['isEnabled'], (result) => {
    if (result.isEnabled !== undefined) {
        isShieldActive = result.isEnabled;
    }
    scanAndEnforce();
});

// 2. Écouter le Switch (Popup)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "SET_FREQUENCY") {
        isShieldActive = request.value;
        scanAndEnforce();
    }
});

// 3. Boucle de Sécurité (La Patrouille)
// C'est ça qui corrige le bug YouTube. Vérifie toutes les secondes que le réglage n'a pas sauté.
setInterval(scanAndEnforce, 1000);

// 4. Observateur DOM (Pour les nouveaux éléments)
const observer = new MutationObserver((mutations) => {
    scanAndEnforce();
});
observer.observe(document.documentElement, { childList: true, subtree: true });

// 5. Hook Prototype (Injection noyau)
const originalPlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function() {
    enforceSacredGeometry(this);
    return originalPlay.apply(this, arguments);
};

console.log("[432Hz Shield] Système Infinity actif.");