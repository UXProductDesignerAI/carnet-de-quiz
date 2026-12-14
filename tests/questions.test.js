import test from "node:test";
import assert from "node:assert/strict";
import { PIEGES } from "../questions.js";
import { descriptionFigure, svgFigure } from "../figure.js";

const QUESTIONS = PIEGES.flatMap((piege) => piege.questions);
const question = (id) => QUESTIONS.find((q) => q.id === id);
const bonne = (id) => question(id).reponses[0];
const carre = (x) => x * x;
// Les deux plus petits côtés au carré, comparés au carré du plus grand.
const estRectangle = (cotes) => {
  const [a, b, c] = [...cotes].sort((x, y) => x - y);
  return Math.abs(carre(a) + carre(b) - carre(c)) < 1e-9;
};
const nombre = (texte) => Number(texte.replace(",", ".").match(/[\d.]+/)[0]);
const dixieme = (x) => Math.round(x * 10) / 10;

test("5 pièges, 3 questions chacun, 15 en tout", () => {
  assert.equal(PIEGES.length, 5);
  for (const piege of PIEGES) assert.equal(piege.questions.length, 3, piege.id);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 15);
});

test("chaque piège et chaque question ont leurs textes", () => {
  for (const piege of PIEGES) {
    assert.ok(piege.nom && piege.aRetravailler && piege.commentEviter, piege.id);
  }
  for (const q of QUESTIONS) {
    assert.ok(q.enonce && q.explication, q.id);
    assert.equal(q.reponses.length, 3, q.id);
    assert.equal(new Set(q.reponses).size, 3, q.id);
  }
});

// Chaque calcul est refait ici, sans lire les explications.
const CALCULS = {
  "grand-cote-1": () => {
    assert.ok(estRectangle([10, 6, 8]));
    assert.equal(bonne("grand-cote-1"), "AB² et AC² + BC²");
  },
  "grand-cote-2": () => {
    const { points: p, angleDroit } = question("grand-cote-2").figure;
    assert.equal(angleDroit, "S");
    assert.equal(bonne("grand-cote-2"), "[RT]");
    const d = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]);
    assert.ok(estRectangle([d("R", "S"), d("S", "T"), d("R", "T")]));
    assert.ok(d("R", "T") > d("R", "S") && d("R", "T") > d("S", "T"));
  },
  "grand-cote-3": () => {
    assert.ok(estRectangle([5, 13, 12]));
    assert.equal(bonne("grand-cote-3"), "En E");
  },
  "carres-1": () => assert.equal(nombre(bonne("carres-1")), Math.hypot(3, 4)),
  "carres-2": () => assert.ok(estRectangle([9, 12, 15]) && bonne("carres-2").startsWith("Oui")),
  "carres-3": () => assert.equal(bonne("carres-3"), "NP² = 6² + 8²"),
  "racine-1": () => assert.equal(nombre(bonne("racine-1")), Math.sqrt(100)),
  "racine-2": () => assert.equal(nombre(bonne("racine-2")), carre(5) + carre(12)),
  "racine-3": () => {
    assert.ok(bonne("racine-3").startsWith("√50"));
    assert.ok(bonne("racine-3").includes(String(dixieme(Math.sqrt(50))).replace(".", ",")));
  },
  "soustraire-1": () => {
    assert.equal(nombre(bonne("soustraire-1")), Math.sqrt(carre(10) - carre(6)));
    assert.equal(nombre(question("soustraire-1").reponses[1]), dixieme(Math.hypot(10, 6)));
  },
  "soustraire-2": () => assert.equal(bonne("soustraire-2"), "EF² = 13² − 5²"),
  "soustraire-3": () => {
    assert.equal(nombre(bonne("soustraire-3")), Math.sqrt(carre(17) - carre(8)));
    assert.equal(nombre(question("soustraire-3").reponses[1]), dixieme(Math.hypot(17, 8)));
  },
  "dessin-1": () => assert.ok(!estRectangle([4, 5, 6.5]) && bonne("dessin-1").startsWith("Non")),
  "dessin-2": () => assert.ok(estRectangle([8, 15, 17]) && bonne("dessin-2").startsWith("Oui")),
  "dessin-3": () => {
    const { angleDroit, longueurs } = question("dessin-3").figure;
    assert.ok(!angleDroit && !longueurs);
    assert.equal(bonne("dessin-3"), "On ne peut pas conclure");
  },
};

test("les réponses justes sont vérifiées par le calcul", () => {
  for (const q of QUESTIONS) {
    assert.ok(CALCULS[q.id], `pas de vérification pour ${q.id}`);
    CALCULS[q.id]();
  }
});

test("les dessins du piège 5 sont bien trompeurs", () => {
  const angle = ({ points: p }, s, a, b) => {
    const u = [p[a][0] - p[s][0], p[a][1] - p[s][1]];
    const v = [p[b][0] - p[s][0], p[b][1] - p[s][1]];
    return (Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI;
  };
  assert.equal(angle(question("dessin-1").figure, "A", "B", "C"), 90);
  const ijk = question("dessin-2").figure;
  for (const [s, a, b] of [["K", "I", "J"], ["I", "K", "J"], ["J", "K", "I"]]) {
    assert.ok(Math.abs(angle(ijk, s, a, b) - 90) > 15);
  }
});

test("les figures se dessinent et leur description ne donne pas la réponse", () => {
  for (const q of QUESTIONS.filter((q) => q.figure)) {
    const svg = svgFigure(q.figure);
    assert.ok(svg.startsWith("<svg") && !svg.includes("NaN"), q.id);
    const description = descriptionFigure(q.figure);
    assert.ok(!description.includes(q.reponses[0]), q.id);
    assert.ok(!/hypoténuse|rectangle/i.test(description), q.id);
  }
});
