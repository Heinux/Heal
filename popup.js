document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('toggleSwitch');
    const statusText = document.getElementById('statusText');
    const freqLabel = document.getElementById('freqLabel');

    // Fonction pour mettre à jour l'interface
    function updateUI(is432) {
        if (is432) {
            statusText.textContent = "PROTECTION ACTIVE";
            statusText.style.color = "#00ff41";
            freqLabel.textContent = "432 Hz";
            freqLabel.style.color = "#00ff41";
        } else {
            statusText.textContent = "MODE STANDARD (440)";
            statusText.style.color = "#ff3333"; // Rouge alerte
            freqLabel.textContent = "440 Hz";
            freqLabel.style.color = "#ff3333";
        }
    }

    // 1. Charger l'état sauvegardé au démarrage
    chrome.storage.local.get(['isEnabled'], (result) => {
        // Par défaut on est ON (true) si c'est la première fois
        const isEnabled = result.isEnabled !== undefined ? result.isEnabled : true;
        toggle.checked = isEnabled;
        updateUI(isEnabled);
    });

    // 2. Gérer le clic sur le switch
    toggle.addEventListener('change', () => {
        const isEnabled = toggle.checked;
        updateUI(isEnabled);

        // Sauvegarder l'état
        chrome.storage.local.set({ isEnabled: isEnabled });

        // Envoyer l'ordre à l'onglet actif
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, { 
                    command: "SET_FREQUENCY", 
                    value: isEnabled 
                });
            }
        });
    });
});