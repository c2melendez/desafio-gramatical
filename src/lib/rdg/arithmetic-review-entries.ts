export const arithmeticReviewEntries = [
  {
    id: "fracciones",
    area: "matematicas",
    topic: "Aritmética",
    title: "Fracciones",
    load: () => import("./arithmetic-pilots").then((module) => module.FRACTIONS_REVIEW),
  },
  {
    id: "porcentajes",
    area: "matematicas",
    topic: "Aritmética",
    title: "Porcentajes",
    load: () => import("./arithmetic-pilots").then((module) => module.PERCENTAGES_REVIEW),
  },
] as const;
