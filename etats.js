// Les règles du quiz, sans rien afficher.
// Chaque fonction reçoit les données et en renvoie une copie mise à jour.
//
// pieges[id].vues     : questions déjà affichées, la plus ancienne en premier
// pieges[id].reussies : questions différentes réussies depuis la dernière erreur
//                       (null tant que le piège n'a eu aucune réponse)
// quiz                : le quiz en cours, ou null
// resultat            : les 5 questions du dernier quiz terminé

export const VERSION = 1;

export function donneesVides() {
  return { version: VERSION, pieges: {}, quiz: null, resultat: null, dernierScore: null };
}

const fiche = (donnees, id) => donnees.pieges[id] ?? { vues: [], reussies: null };

export function etatPiege(donnees, id) {
  const { reussies } = fiche(donnees, id);
  if (reussies === null) return "pas-teste";
  if (reussies.length === 0) return "a-revoir";
  return reussies.length === 1 ? "en-bonne-voie" : "evite";
}

// Une formulation jamais vue ; si toutes l'ont été, la plus ancienne.
export function choisirQuestion(piege, vues, hasard = Math.random) {
  const ids = piege.questions.map((q) => q.id);
  const nouvelles = ids.filter((id) => !vues.includes(id));
  if (nouvelles.length) return nouvelles[Math.floor(hasard() * nouvelles.length)];
  return vues.find((id) => ids.includes(id));
}

function melanger(liste, hasard) {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

export const questionEnCours = (donnees) => donnees.quiz?.questions[donnees.quiz.position] ?? null;

// « Vue » veut dire affichée, même sans réponse. Modifie la copie reçue.
function marquerVue(donnees) {
  const { piege, question } = questionEnCours(donnees);
  const f = fiche(donnees, piege);
  donnees.pieges[piege] = { ...f, vues: [...f.vues.filter((id) => id !== question), question] };
}

export function demarrerQuiz(donnees, pieges, hasard = Math.random) {
  const suite = structuredClone(donnees);
  const questions = melanger(pieges, hasard).map((piege) => ({
    piege: piege.id,
    question: choisirQuestion(piege, fiche(suite, piege.id).vues, hasard),
    ordre: melanger([0, 1, 2], hasard), // ordre d'affichage des réponses
    choix: null, // réponse validée ; 0 est la bonne
  }));
  suite.quiz = { questions, position: 0 };
  marquerVue(suite);
  return suite;
}

// La réponse compte tout de suite et ne peut plus être changée.
export function valider(donnees, choix) {
  if (![0, 1, 2].includes(choix) || questionEnCours(donnees)?.choix !== null) return donnees;
  const suite = structuredClone(donnees);
  const courante = questionEnCours(suite);
  courante.choix = choix;

  const f = fiche(suite, courante.piege);
  const reussies = choix === 0 ? [...new Set([...(f.reussies ?? []), courante.question])] : [];
  suite.pieges[courante.piege] = { ...f, reussies };
  return suite;
}

export const score = (questions) => questions.filter((q) => q.choix === 0).length;

export const quizTermine = (donnees) => donnees.resultat !== null;

// « Suivant », ou « Terminer » à la dernière question. Sans réponse validée, rien ne bouge.
export function suivant(donnees) {
  const courante = questionEnCours(donnees);
  if (!courante || courante.choix === null) return donnees;
  const suite = structuredClone(donnees);
  if (suite.quiz.position < suite.quiz.questions.length - 1) {
    suite.quiz.position += 1;
    marquerVue(suite);
  } else {
    suite.resultat = suite.quiz.questions;
    suite.dernierScore = score(suite.resultat);
    suite.quiz = null;
  }
  return suite;
}

// « Fermer » : les réponses déjà validées restent comptées.
export function abandonner(donnees) {
  return { ...structuredClone(donnees), quiz: null };
}
