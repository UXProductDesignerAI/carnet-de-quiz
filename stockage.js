// Garde les données sur le téléphone, et nulle part ailleurs.
// Le téléphone peut refuser : le quiz doit marcher quand même.
import { VERSION, donneesVides } from "./etats.js";

const CLE = "carnet-de-quiz.donnees";

export function charger(pieges, coffre) {
  try {
    const donnees = JSON.parse((coffre ?? localStorage).getItem(CLE));
    if (donnees?.version !== VERSION) return donneesVides();
    // Une question retirée depuis : on abandonne ce qui la montrait.
    const connue = (q) =>
      pieges.some((p) => p.id === q.piege && p.questions.some((x) => x.id === q.question));
    if (donnees.quiz && !donnees.quiz.questions.every(connue)) donnees.quiz = null;
    if (donnees.resultat && !donnees.resultat.every(connue)) donnees.resultat = null;
    return donnees;
  } catch {
    return donneesVides();
  }
}

export function enregistrer(donnees, coffre) {
  try {
    (coffre ?? localStorage).setItem(CLE, JSON.stringify(donnees));
    return true;
  } catch {
    return false;
  }
}
