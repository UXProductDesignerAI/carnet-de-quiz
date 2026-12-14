const CLE = "carnet-de-quiz.appuis";

const bouton = document.getElementById("entrainer");
const affichage = document.getElementById("compteur");

// Le téléphone peut refuser l'enregistrement : le bouton doit marcher quand même.
function lire() {
  try {
    return Number(localStorage.getItem(CLE)) || 0;
  } catch {
    return 0;
  }
}

function enregistrer(valeur) {
  try {
    localStorage.setItem(CLE, String(valeur));
  } catch {
    // Le compteur reste affiché, mais ne sera pas conservé.
  }
}

let appuis = lire();
affichage.textContent = appuis;

bouton.addEventListener("click", () => {
  appuis += 1;
  affichage.textContent = appuis;
  enregistrer(appuis);
});
