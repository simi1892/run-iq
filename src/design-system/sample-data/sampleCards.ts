/**
 * Original German sample content for stories only (Swiss spelling, not from Swiss IQ).
 * Never exported from the design-system index.
 */

export interface SampleCard {
  category: string;
  difficulty: "easy" | "difficult";
  question: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  cue: string;
  hint: string;
  funFact?: string;
}

export const easyCard: SampleCard = {
  category: "Geografie",
  difficulty: "easy",
  question: "Welcher Fluss fliesst durch Basel und mündet in die Nordsee?",
  options: ["Rhein", "Rhone", "Aare"],
  correctIndex: 0,
  cue: "Basel",
  hint: "Nordsee",
  funFact: "Bei Basel verlässt der Rhein die Schweiz und wird zur Schifffahrtsstrasse.",
};

export const easyCardWithoutFunFact: SampleCard = {
  category: "Natur",
  difficulty: "easy",
  question: "Wie viele Beine hat eine Spinne?",
  options: ["Sechs", "Acht", "Zehn"],
  correctIndex: 1,
  cue: "Spinne",
  hint: "Beine",
};

export const difficultCard: SampleCard = {
  category: "Wissenschaft",
  difficulty: "difficult",
  question: "Welches chemische Element trägt im Periodensystem das Symbol Fe?",
  options: ["Fluor", "Eisen", "Francium"],
  correctIndex: 1,
  cue: "Symbol Fe",
  hint: "Periodensystem",
  funFact: "Das Symbol Fe kommt vom lateinischen Wort ferrum.",
};

export const difficultHistoryCard: SampleCard = {
  category: "Geschichte",
  difficulty: "difficult",
  question:
    "In welchem Jahr wurde mit der ersten Bundesverfassung der Schweizer Bundesstaat gegründet?",
  options: ["1291", "1848", "1874"],
  correctIndex: 1,
  cue: "Bundesverfassung",
  hint: "Bundesstaat",
  funFact: "Bern wurde 1848 zur Bundesstadt gewählt.",
};

/** Content at the maximum lengths: category 30, question 300, options up to 80 characters. */
export const longCard: SampleCard = {
  category: "Kultur, Kunst und Gesellschaft",
  difficulty: "difficult",
  question:
    "Welche bekannte Schweizer Erfindung aus dem Jahr 1908, die in Bern von einem Konditor entwickelt wurde und heute in fast jedem Laden als dreieckige Schokolade mit Mandeln und Honig-Nougat erhältlich ist, trägt einen Namen aus dem Familiennamen des Erfinders und dem italienischen Wort für den Nougat?",
  options: [
    "Toblerone, benannt nach Theodor Tobler und dem italienischen Wort torrone",
    "Ovomaltine, benannt nach dem lateinischen Wort ovum und dem englischen Wort malt",
    "Ragusa, benannt nach der historischen Hafenstadt an der Adria",
  ],
  correctIndex: 0,
  cue: "dreieckige Schokolade",
  hint: "Bern",
  funFact:
    "Die Dreiecksform soll an eine Pyramide aus Tänzerinnen erinnern, nicht an das Matterhorn.",
};

/** The cue appears twice in the question; only the first occurrence is marked. */
export const cueTwiceCard: SampleCard = {
  category: "Tiere",
  difficulty: "easy",
  question: "Welches Tier im Zoo Zürich ist das grösste Landtier im Zoo?",
  options: ["Giraffe", "Elefant", "Nashorn"],
  correctIndex: 1,
  cue: "Zoo",
  hint: "Landtier",
};

/** The cue is not part of the question; the card must still render the full question. */
export const cueNotFoundCard: SampleCard = {
  category: "Sport",
  difficulty: "easy",
  question: "Wie viele Spielerinnen stehen bei einem Fussballteam auf dem Platz?",
  options: ["Neun", "Elf", "Zwölf"],
  correctIndex: 1,
  cue: "Eishockey",
  hint: "Fussballteam",
};
