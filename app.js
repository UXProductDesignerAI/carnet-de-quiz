// Les trois écrans. Les règles sont dans etats.js.
import { PIEGES } from "./questions.js";
import { svgFigure } from "./figure.js";
import * as R from "./etats.js";
import { charger, enregistrer } from "./stockage.js";

// Toujours un mot à côté du signe : l'état se lit sans la couleur.
const ETATS = {
  "pas-teste": ["○", "pas testé"],
  "a-revoir": ["↻", "à revoir"],
  "en-bonne-voie": ["↗", "en bonne voie"],
  evite: ["🏅", "évité"],
};

const $ = (id) => document.getElementById(id);
const piegeDe = (id) => PIEGES.find((p) => p.id === id);
const questionDe = (q) => piegeDe(q.piege).questions.find((x) => x.id === q.question);

function element(balise, texte, classe) {
  const e = document.createElement(balise);
  if (texte) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
}

function pastille(classe, signe, mot) {
  const p = element("span", "", `pastille ${classe}`);
  const s = element("span", signe);
  s.setAttribute("aria-hidden", "true");
  p.append(s, ` ${mot}`);
  return p;
}

let donnees = charger(PIEGES);

function changer(nouvelles) {
  donnees = nouvelles;
  enregistrer(donnees);
}

function montrer(ecran) {
  for (const id of ["accueil", "quiz", "resultat"]) $(id).hidden = id !== ecran;
  if ($("revoir").open) $("revoir").close();
  window.scrollTo(0, 0);
  $(ecran).querySelector("h1").focus({ preventScroll: true });
}

// --- Écran 1 ---

function afficherAccueil() {
  $("dernier").hidden = $("premier").hidden = donnees.dernierScore === null;
  $("dernier").textContent = `Dernier quiz : ${donnees.dernierScore} sur 5`;

  $("pieges").replaceChildren(
    ...PIEGES.map((piege) => {
      const etat = R.etatPiege(donnees, piege.id);
      const carte = element("li");
      carte.append(element("h3", piege.nom), pastille(etat, ...ETATS[etat]));
      if (etat === "a-revoir") carte.append(element("p", piege.aRetravailler));
      return carte;
    }),
  );
  montrer("accueil");
}

// --- Écran 2 ---

function afficherQuestion() {
  const courante = R.questionEnCours(donnees);
  const q = questionDe(courante);
  $("repere").textContent = `${donnees.quiz.position + 1} sur ${donnees.quiz.questions.length}`;
  $("enonce").textContent = q.enonce;
  $("figure").innerHTML = q.figure ? svgFigure(q.figure) : "";

  $("reponses").replaceChildren(
    ...courante.ordre.map((i) => {
      const label = element("label", "", "reponse");
      const radio = element("input");
      radio.type = "radio";
      radio.name = "reponse";
      radio.value = i;
      label.append(radio, element("span", q.reponses[i]));
      return label;
    }),
  );
  $("correction").replaceChildren();
  $("avancer").textContent = "Valider";
  $("avancer").disabled = true;

  if (courante.choix !== null) afficherCorrection();
  montrer("quiz");
}

function afficherCorrection() {
  const courante = R.questionEnCours(donnees);
  const q = questionDe(courante);
  const juste = courante.choix === 0;

  for (const radio of $("reponses").querySelectorAll("input")) {
    const i = Number(radio.value);
    radio.checked = i === courante.choix;
    radio.disabled = true;
    const label = radio.parentElement;
    if (i === 0) label.append(element("em", "✓ bonne réponse"));
    else if (i === courante.choix) label.append(element("em", "✗ ta réponse"));
    label.classList.toggle("bonne", i === 0);
    label.classList.toggle("fausse", i === courante.choix && !juste);
  }

  $("correction").replaceChildren(
    element("p", juste ? "✓ Juste" : "✗ Faux", juste ? "verdict juste" : "verdict faux"),
    element("p", q.explication),
  );
  const derniere = donnees.quiz.position === donnees.quiz.questions.length - 1;
  $("avancer").textContent = derniere ? "Terminer" : "Suivant";
  $("avancer").disabled = false;
}

function commencer() {
  changer(R.demarrerQuiz(donnees, PIEGES));
  // Une entrée dans l'historique : « retour » ramène à l'écran 1.
  history.pushState({ ecran: "quiz" }, "");
  afficherQuestion();
}

function fermer() {
  changer(R.abandonner(donnees));
  afficherAccueil();
  if (history.state?.ecran) history.back();
}

$("entrainer").addEventListener("click", commencer);
$("fermer-quiz").addEventListener("click", fermer);
$("fermer-resultat").addEventListener("click", fermer);

$("reponses").addEventListener("change", () => {
  $("avancer").disabled = false;
});

// Un double appui sur « Valider » ne doit pas sauter l'explication.
$("avancer").addEventListener("click", (e) => {
  if (e.detail > 1) e.preventDefault();
});

$("formulaire").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!donnees.quiz) return;

  if (R.questionEnCours(donnees).choix === null) {
    const coche = $("reponses").querySelector("input:checked");
    if (!coche) return;
    changer(R.valider(donnees, Number(coche.value)));
    afficherCorrection();
    $("avancer").focus({ preventScroll: true });
    $("correction").scrollIntoView({ block: "nearest" });
    return;
  }

  changer(R.suivant(donnees));
  if (donnees.quiz) afficherQuestion();
  else {
    history.replaceState({ ecran: "resultat" }, "");
    afficherResultat();
  }
});

// --- Écran 3 ---

function afficherResultat() {
  $("score").textContent = `${R.score(donnees.resultat)} sur ${donnees.resultat.length}`;
  $("bilan").replaceChildren(
    ...donnees.resultat.map((q) => {
      const piege = piegeDe(q.piege);
      const reussi = q.choix === 0;
      const carte = element("li");
      carte.append(
        element("h2", piege.nom),
        reussi ? pastille("evite", "✓", "réussi") : pastille("a-revoir", "✗", "raté"),
      );
      if (!reussi) {
        const bouton = element("button", "Revoir la question", "secondaire");
        bouton.type = "button";
        bouton.addEventListener("click", () => revoir(q));
        carte.append(element("p", piege.commentEviter), bouton);
      }
      return carte;
    }),
  );
  montrer("resultat");
}

function revoir(reponse) {
  const q = questionDe(reponse);
  $("revoir-enonce").textContent = q.enonce;
  $("revoir-figure").innerHTML = q.figure ? svgFigure(q.figure) : "";
  $("revoir-choix").textContent = q.reponses[reponse.choix];
  $("revoir-bonne").textContent = q.reponses[0];
  $("revoir-explication").textContent = q.explication;
  $("revoir").showModal();
  $("revoir").scrollTop = 0;
}

// --- Retour du téléphone, ouverture et reprise ---

window.addEventListener("popstate", () => {
  if (donnees.quiz) changer(R.abandonner(donnees));
  afficherAccueil();
});

if (donnees.quiz) {
  // Page rechargée ou appli relancée : on reprend là où on en était.
  if (history.state?.ecran !== "quiz") history.pushState({ ecran: "quiz" }, "");
  afficherQuestion();
} else if (history.state?.ecran === "resultat" && donnees.resultat) {
  afficherResultat();
} else {
  afficherAccueil();
}
