import test from "node:test";
import assert from "node:assert/strict";
import { PIEGES } from "../questions.js";
import * as R from "../etats.js";
import { charger, enregistrer } from "../stockage.js";

const ID = "carres";
const PIEGE = PIEGES.find((p) => p.id === ID);

// Répond à toute la suite d'un quiz ; "juste" dit, piège par piège, s'il est réussi.
function jouer(donnees, juste = () => true) {
  let d = R.demarrerQuiz(donnees, PIEGES);
  while (d.quiz) d = R.suivant(R.valider(d, juste(R.questionEnCours(d).piege) ? 0 : 1));
  return d;
}
// Répond à une question précise d'un piège, hors quiz complet.
function repondre(donnees, question, choix) {
  const quiz = { position: 0, questions: [{ piege: ID, question, ordre: [0, 1, 2], choix: null }] };
  return R.valider({ ...donnees, quiz }, choix);
}
function fauxCoffre() {
  const contenu = new Map();
  return { getItem: (c) => contenu.get(c) ?? null, setItem: (c, v) => contenu.set(c, v) };
}

test("Avant le premier quiz, les 5 pièges sont « pas testé »", () => {
  for (const p of PIEGES) assert.equal(R.etatPiege(R.donneesVides(), p.id), "pas-teste");
});

test("Un quiz pose 5 questions, une par piège", () => {
  const { quiz } = R.demarrerQuiz(R.donneesVides(), PIEGES);
  assert.equal(quiz.questions.length, 5);
  assert.equal(new Set(quiz.questions.map((q) => q.piege)).size, 5);
});

test("On ne peut pas passer une question sans répondre", () => {
  const d = R.demarrerQuiz(R.donneesVides(), PIEGES);
  assert.equal(R.suivant(d).quiz.position, 0);
  assert.equal(R.valider(d, null), d);
});

test("Une réponse validée ne peut plus être changée", () => {
  const d = R.valider(R.demarrerQuiz(R.donneesVides(), PIEGES), 1);
  const encore = R.valider(d, 0);
  assert.equal(R.questionEnCours(encore).choix, 1);
  assert.equal(R.etatPiege(encore, R.questionEnCours(d).piege), "a-revoir");
});

test("Une erreur met le piège « à revoir »", () => {
  const d = repondre(R.donneesVides(), "carres-1", 2);
  assert.equal(R.etatPiege(d, ID), "a-revoir");
});

test("Une réussite après une erreur met le piège « en bonne voie »", () => {
  const d = repondre(repondre(R.donneesVides(), "carres-1", 1), "carres-2", 0);
  assert.equal(R.etatPiege(d, ID), "en-bonne-voie");
});

test("Réussir deux questions différentes met le piège « évité »", () => {
  const d = repondre(repondre(R.donneesVides(), "carres-1", 0), "carres-2", 0);
  assert.equal(R.etatPiege(d, ID), "evite");
});

test("Réussir deux fois la même question laisse le piège « en bonne voie »", () => {
  const d = repondre(repondre(R.donneesVides(), "carres-1", 0), "carres-1", 0);
  assert.equal(R.etatPiege(d, ID), "en-bonne-voie");
});

test("Une erreur fait perdre « évité », et il faut de nouveau deux réussites différentes", () => {
  let d = repondre(repondre(R.donneesVides(), "carres-1", 0), "carres-2", 0);
  d = repondre(d, "carres-3", 1);
  assert.equal(R.etatPiege(d, ID), "a-revoir");
  d = repondre(d, "carres-1", 0);
  assert.equal(R.etatPiege(d, ID), "en-bonne-voie");
});

test("Une question jamais vue passe avant les autres", () => {
  for (const tirage of [0, 0.5, 0.99]) {
    assert.equal(R.choisirQuestion(PIEGE, ["carres-1", "carres-3"], () => tirage), "carres-2");
  }
});

test("Quand les 3 questions ont été vues, la plus ancienne revient", () => {
  assert.equal(R.choisirQuestion(PIEGE, ["carres-2", "carres-3", "carres-1"]), "carres-2");
});

test("En trois quiz, les 15 questions sont toutes posées", () => {
  let d = R.donneesVides();
  const posees = [];
  for (let i = 0; i < 3; i++) {
    d = jouer(d);
    posees.push(...d.resultat.map((q) => q.question));
  }
  assert.equal(new Set(posees).size, 15);
});

test("Une question affichée compte comme vue, même sans réponse", () => {
  const d = R.demarrerQuiz(R.donneesVides(), PIEGES);
  const { piege, question } = R.questionEnCours(d);
  assert.deepEqual(R.abandonner(d).pieges[piege].vues, [question]);
});

test("Le score sur 5 est enregistré quand on termine le quiz", () => {
  const d = jouer(R.donneesVides(), (piege) => piege !== ID);
  assert.equal(d.dernierScore, 4);
  assert.equal(d.quiz, null);
  assert.ok(R.quizTermine(d));
});

test("Fermer à la question 4 garde les 3 réponses et ne change pas « Dernier quiz »", () => {
  let d = R.demarrerQuiz(jouer(R.donneesVides()), PIEGES); // un premier quiz à 5 sur 5
  const repondus = [];
  for (let i = 0; i < 3; i++) {
    repondus.push(R.questionEnCours(d).piege);
    d = R.suivant(R.valider(d, 1));
  }
  d = R.abandonner(d);
  assert.equal(d.quiz, null);
  assert.equal(d.dernierScore, 5);
  for (const id of repondus) assert.equal(R.etatPiege(d, id), "a-revoir");
});

test("Après un abandon, le quiz suivant repart de la question 1, sans réponse", () => {
  const d = R.abandonner(R.suivant(R.valider(R.demarrerQuiz(R.donneesVides(), PIEGES), 0)));
  const { quiz } = R.demarrerQuiz(d, PIEGES);
  assert.equal(quiz.position, 0);
  assert.ok(quiz.questions.every((q) => q.choix === null));
});

test("Après un rechargement, on retrouve la même question et le même ordre des réponses", () => {
  const coffre = fauxCoffre();
  const d = R.suivant(R.valider(R.demarrerQuiz(R.donneesVides(), PIEGES), 0));
  enregistrer(d, coffre);
  assert.deepEqual(R.questionEnCours(charger(PIEGES, coffre)), R.questionEnCours(d));
});

test("Quand on ferme puis rouvre l'appli, les états des pièges sont conservés", () => {
  const coffre = fauxCoffre();
  const d = jouer(R.donneesVides(), (piege) => piege !== ID);
  enregistrer(d, coffre);
  assert.deepEqual(charger(PIEGES, coffre), d);
});

test("Si le téléphone refuse d'enregistrer, le quiz continue sans planter", () => {
  const refus = () => {
    throw new Error("refusé");
  };
  const coffre = { getItem: refus, setItem: refus };
  assert.deepEqual(charger(PIEGES, coffre), R.donneesVides());
  assert.equal(enregistrer(R.donneesVides(), coffre), false);
  assert.equal(jouer(charger(PIEGES, coffre)).dernierScore, 5);
});

test("Des données abîmées sont remplacées par un carnet vide", () => {
  const coffre = fauxCoffre();
  coffre.setItem("carnet-de-quiz.donnees", "{abîmé");
  assert.deepEqual(charger(PIEGES, coffre), R.donneesVides());
});
