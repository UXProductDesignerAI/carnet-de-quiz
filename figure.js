// Dessine le triangle d'une question, et le décrit pour les lecteurs d'écran.
// La description dit seulement ce qui est marqué sur la figure.

const TAILLE = 200; // plus grande dimension du triangle, en unités du dessin
const MARGE_X = 70; // place pour les longueurs écrites sur les côtés
const MARGE_Y = 36;

export function descriptionFigure({ points, angleDroit, longueurs = {} }) {
  const phrases = [`Triangle ${Object.keys(points).join("")}.`];
  if (angleDroit) phrases.push(`Angle droit codé en ${angleDroit}.`);
  for (const [cote, mesure] of Object.entries(longueurs)) {
    phrases.push(mesure === "?" ? `${cote} est à trouver.` : `${cote} = ${mesure}.`);
  }
  return phrases.join(" ");
}

export function svgFigure(figure) {
  const { points, angleDroit, longueurs = {} } = figure;
  const noms = Object.keys(points);
  const xs = noms.map((n) => points[n][0]);
  const ys = noms.map((n) => points[n][1]);
  const echelle =
    TAILLE / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));

  // Dans un SVG, l'axe vertical descend : on le retourne.
  const p = {};
  for (const n of noms) {
    p[n] = [
      MARGE_X + (points[n][0] - Math.min(...xs)) * echelle,
      MARGE_Y + (Math.max(...ys) - points[n][1]) * echelle,
    ];
  }
  const largeur = (Math.max(...xs) - Math.min(...xs)) * echelle + 2 * MARGE_X;
  const hauteur = (Math.max(...ys) - Math.min(...ys)) * echelle + 2 * MARGE_Y;
  const centre = [0, 1].map((i) => noms.reduce((s, n) => s + p[n][i], 0) / noms.length);

  const n = (v) => Math.round(v * 10) / 10;
  const vers = (a, b) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  };
  const texte = (x, y, contenu, ancre) =>
    `<text x="${n(x)}" y="${n(y)}" text-anchor="${ancre}" dominant-baseline="middle">${contenu}</text>`;

  const traits = noms.map((nom) => p[nom].map(n).join(",")).join(" ");
  let svg = `<polygon points="${traits}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`;

  if (angleDroit) {
    const s = p[angleDroit];
    const [u, v] = noms.filter((m) => m !== angleDroit).map((m) => vers(s, p[m]));
    const c = 16;
    const coin = [
      [s[0] + u[0] * c, s[1] + u[1] * c],
      [s[0] + (u[0] + v[0]) * c, s[1] + (u[1] + v[1]) * c],
      [s[0] + v[0] * c, s[1] + v[1] * c],
    ];
    svg += `<polyline points="${coin.map((q) => q.map(n).join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="2"/>`;
  }

  // Lettres des sommets, poussées vers l'extérieur.
  for (const nom of noms) {
    const [dx, dy] = vers(centre, p[nom]);
    svg += texte(p[nom][0] + dx * 16, p[nom][1] + dy * 16, nom, "middle");
  }

  // Longueurs, au milieu de chaque côté, vers l'extérieur.
  for (const [cote, mesure] of Object.entries(longueurs)) {
    const [a, b] = [p[cote[0]], p[cote[1]]];
    const milieu = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const [ux, uy] = vers(a, b);
    let normale = [-uy, ux];
    if (normale[0] * (milieu[0] - centre[0]) + normale[1] * (milieu[1] - centre[1]) < 0) {
      normale = [uy, -ux];
    }
    const ancre = normale[0] > 0.4 ? "start" : normale[0] < -0.4 ? "end" : "middle";
    svg += texte(milieu[0] + normale[0] * 14, milieu[1] + normale[1] * 14, mesure, ancre);
  }

  return `<svg viewBox="0 0 ${n(largeur)} ${n(hauteur)}" role="img" aria-label="${descriptionFigure(figure)}" fill="currentColor" font-size="16">${svg}</svg>`;
}
