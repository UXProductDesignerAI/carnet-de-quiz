// Les 5 pièges et leurs 3 questions chacun.
// Dans "reponses", la PREMIÈRE est toujours la bonne : l'écran les mélange.
// Dans une figure, "points" place les sommets du dessin, "angleDroit" ajoute le
// petit carré, "longueurs" écrit les mesures à côté des côtés.

export const PIEGES = [
  {
    id: "grand-cote",
    nom: "Partir du mauvais côté",
    aRetravailler: "Repère d'abord le plus grand côté avant d'écrire l'égalité.",
    commentEviter:
      "Dans un triangle rectangle, le plus grand côté est l'hypoténuse, face à l'angle droit. Cherche-le en premier : son carré s'écrit seul, d'un côté de l'égalité.",
    questions: [
      {
        id: "grand-cote-1",
        enonce:
          "Triangle ABC : AB = 10 cm, AC = 6 cm, BC = 8 cm. Pour savoir s'il est rectangle, que compares-tu ?",
        reponses: ["AB² et AC² + BC²", "BC² et AB² + AC²", "AC² et AB² + BC²"],
        explication:
          "Le plus grand côté est AB (10 cm). On compare son carré à la somme des carrés des deux autres : AB² = 100 et AC² + BC² = 36 + 64 = 100. Les deux résultats sont égaux : d'après la réciproque du théorème de Pythagore, le triangle est rectangle en C.",
      },
      {
        id: "grand-cote-2",
        enonce: "Dans ce triangle, quel côté est l'hypoténuse ?",
        figure: {
          points: { R: [0, 0], S: [1.8, 2.4], T: [5.8, -0.6] },
          angleDroit: "S",
        },
        reponses: ["[RT]", "[RS]", "[ST]"],
        explication:
          "L'angle droit est en S. L'hypoténuse est le côté en face de l'angle droit, celui qui ne touche pas S : c'est [RT]. C'est aussi le plus grand côté.",
      },
      {
        id: "grand-cote-3",
        enonce:
          "Triangle EFG : EF = 5 cm, FG = 13 cm, EG = 12 cm. Il est rectangle. En quel point est l'angle droit ?",
        reponses: ["En E", "En F", "En G"],
        explication:
          "Le plus grand côté est [FG] (13 cm) : c'est l'hypoténuse. L'angle droit est au sommet en face, le point E.",
      },
    ],
  },
  {
    id: "carres",
    nom: "Oublier les carrés",
    aRetravailler: "Mets chaque longueur au carré avant d'additionner.",
    commentEviter:
      "L'égalité de Pythagore porte sur les carrés des longueurs, pas sur les longueurs. Écris toujours le petit ² avant de calculer.",
    questions: [
      {
        id: "carres-1",
        enonce: "ABC est rectangle en A, avec AB = 3 cm et AC = 4 cm. Combien mesure [BC] ?",
        reponses: ["5 cm", "7 cm", "12 cm"],
        explication:
          "BC² = AB² + AC² = 9 + 16 = 25, donc BC = 5 cm. Additionner 3 + 4 donne 7, mais ce n'est pas la longueur de [BC].",
      },
      {
        id: "carres-2",
        enonce: "Un triangle a des côtés de 9 cm, 12 cm et 15 cm. Est-il rectangle ?",
        reponses: [
          "Oui, car 15² = 9² + 12²",
          "Non, car 9 + 12 n'est pas égal à 15",
          "Oui, car 15 est plus petit que 9 + 12",
        ],
        explication:
          "15² = 225 et 9² + 12² = 81 + 144 = 225. Les deux résultats sont égaux : d'après la réciproque du théorème de Pythagore, le triangle est rectangle.",
      },
      {
        id: "carres-3",
        enonce: "MNP est rectangle en M, avec MN = 6 cm et MP = 8 cm. Quel calcul est juste ?",
        reponses: ["NP² = 6² + 8²", "NP = 6 + 8", "NP² = 6 × 2 + 8 × 2"],
        explication:
          "On additionne les carrés : NP² = 6² + 8² = 36 + 64 = 100. Attention, 6² veut dire 6 × 6, pas 6 × 2.",
      },
    ],
  },
  {
    id: "racine",
    nom: "Se tromper avec la racine",
    aRetravailler: "Vérifie si on te demande la longueur ou son carré.",
    commentEviter:
      "Pythagore donne d'abord le carré de la longueur. Pour la longueur, prends la racine carrée. Pour le carré, arrête-toi avant.",
    questions: [
      {
        id: "racine-1",
        enonce: "Dans un triangle ABC rectangle en A, on a trouvé BC² = 100. Combien mesure [BC] ?",
        reponses: ["10 cm", "100 cm", "50 cm"],
        explication:
          "BC² est le carré de la longueur. BC = √100 = 10 cm. Prendre la racine n'est pas diviser par 2.",
      },
      {
        id: "racine-2",
        enonce: "ABC est rectangle en A, avec AB = 5 cm et AC = 12 cm. Que vaut BC² ?",
        reponses: ["169", "13", "17"],
        explication:
          "BC² = 5² + 12² = 25 + 144 = 169. On demande BC², donc pas de racine. 13 est la valeur de BC.",
      },
      {
        id: "racine-3",
        enonce: "On a trouvé KL² = 50. Combien mesure [KL] ?",
        reponses: ["√50 cm, environ 7,1 cm", "50 cm", "25 cm"],
        explication:
          "KL = √50. Le résultat ne tombe pas juste : avec la calculatrice, √50 vaut environ 7,1.",
      },
    ],
  },
  {
    id: "soustraire",
    nom: "Additionner au lieu de soustraire",
    aRetravailler: "Pour un côté de l'angle droit, soustrais les carrés.",
    commentEviter:
      "Si tu cherches l'hypoténuse, additionne les carrés. Si tu cherches un des deux autres côtés, soustrais : carré de l'hypoténuse moins carré du côté connu.",
    questions: [
      {
        id: "soustraire-1",
        enonce: "ABC est rectangle en A, avec BC = 10 cm et AB = 6 cm. Combien mesure [AC] ?",
        reponses: ["8 cm", "Environ 11,7 cm", "4 cm"],
        explication:
          "[BC] est l'hypoténuse. AC² = BC² − AB² = 100 − 36 = 64, donc AC = 8 cm.",
      },
      {
        id: "soustraire-2",
        enonce: "DEF est rectangle en E, avec DF = 13 cm et DE = 5 cm. Quel calcul donne EF ?",
        reponses: ["EF² = 13² − 5²", "EF² = 13² + 5²", "EF² = 5² − 13²"],
        explication:
          "[DF] est l'hypoténuse. On part de son carré et on retire celui de [DE] : EF² = 169 − 25 = 144, donc EF = 12 cm.",
      },
      {
        id: "soustraire-3",
        enonce: "Combien mesure [RT] ?",
        figure: {
          points: { R: [0, 0], S: [8, 0], T: [0, 15] },
          angleDroit: "R",
          longueurs: { RS: "8 cm", ST: "17 cm", RT: "?" },
        },
        reponses: ["15 cm", "Environ 18,8 cm", "9 cm"],
        explication:
          "[ST] est l'hypoténuse. RT² = 17² − 8² = 289 − 64 = 225, donc RT = 15 cm. Un côté de l'angle droit est toujours plus petit que l'hypoténuse.",
      },
    ],
  },
  {
    id: "dessin",
    nom: "Se fier au dessin",
    aRetravailler: "Conclus avec un calcul ou un codage, jamais à l'œil.",
    commentEviter:
      "Un dessin peut tromper. Seuls le codage de l'angle droit ou le calcul avec les longueurs permettent de conclure.",
    questions: [
      {
        id: "dessin-1",
        enonce: "Le triangle ABC est-il rectangle ?",
        // Le dessin a l'air droit en A, les longueurs disent le contraire.
        figure: {
          points: { A: [0, 0], B: [4, 0], C: [0, 5] },
          longueurs: { AB: "4 cm", AC: "5 cm", BC: "6,5 cm" },
        },
        reponses: [
          "Non, car 6,5² n'est pas égal à 4² + 5²",
          "Oui, l'angle en A est droit sur le dessin",
          "Oui, car [BC] est le plus grand côté",
        ],
        explication:
          "6,5² = 42,25 et 4² + 5² = 41. Si le triangle était rectangle, l'égalité serait vraie d'après le théorème de Pythagore. Elle est fausse : le triangle n'est pas rectangle, même si le dessin donne cette impression.",
      },
      {
        id: "dessin-2",
        enonce: "Le triangle IJK est-il rectangle ?",
        // Le dessin n'a pas l'air droit, les longueurs disent que si.
        figure: {
          points: { K: [0, 0], I: [8, 0], J: [4, 12] },
          longueurs: { KI: "8 cm", KJ: "15 cm", IJ: "17 cm" },
        },
        reponses: [
          "Oui, car 17² = 8² + 15²",
          "Non, aucun angle n'est droit sur le dessin",
          "On ne peut pas savoir sans équerre",
        ],
        explication:
          "17² = 289 et 8² + 15² = 64 + 225 = 289. D'après la réciproque du théorème de Pythagore, le triangle est rectangle en K, même si le dessin est mal fait.",
      },
      {
        id: "dessin-3",
        enonce: "Voici le triangle PQR. Est-il rectangle ?",
        figure: {
          points: { P: [0, 0], Q: [6, 0], R: [0, 4] },
        },
        reponses: [
          "On ne peut pas conclure",
          "Il est rectangle en P",
          "Il n'est pas rectangle",
        ],
        explication:
          "L'angle en P semble droit, mais un dessin ne prouve rien. Il faudrait un codage ou les trois longueurs.",
      },
    ],
  },
];
