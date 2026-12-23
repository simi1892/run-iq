export type TokenGroup =
  | "Farbe"
  | "Typografie"
  | "Rahmen und Ecken"
  | "Schatten"
  | "Abstand und Grösse"
  | "Bewegung";

export interface TokenInfo {
  name: string;
  group: TokenGroup;
  usage: string;
}

/** Documentation for every token in tokens.css (names are stable API). */
export const tokenCatalog: readonly TokenInfo[] = [
  { name: "--color-ink", group: "Farbe", usage: "Text, Rahmen, Schatten, Fokus" },
  { name: "--color-paper", group: "Farbe", usage: "Seitenhintergrund" },
  {
    name: "--color-surface",
    group: "Farbe",
    usage: "Hintergrund von Knöpfen, Antworten, Feldern, Dialog",
  },
  { name: "--color-text", group: "Farbe", usage: "Standardtext" },
  { name: "--color-text-muted", group: "Farbe", usage: "Gedämpfter Text" },
  { name: "--color-text-on-strong", group: "Farbe", usage: "Text auf Rot, Blau, Grün" },
  { name: "--color-easy", group: "Farbe", usage: "Einfache Karte" },
  { name: "--color-difficult", group: "Farbe", usage: "Schwierige Karte" },
  { name: "--color-category", group: "Farbe", usage: "Kategorie, Hauptknopf" },
  { name: "--color-positive", group: "Farbe", usage: "Richtig" },
  { name: "--color-negative", group: "Farbe", usage: "Falsch, Fehler" },
  { name: "--color-focus", group: "Farbe", usage: "Fokusrahmen" },
  { name: "--color-backdrop", group: "Farbe", usage: "Hintergrund hinter Dialogen" },
  { name: "--font-family", group: "Typografie", usage: "Alle Texte (Archivo, lokal)" },
  { name: "--weight-regular", group: "Typografie", usage: "Fliesstext" },
  { name: "--weight-bold", group: "Typografie", usage: "Beschriftungen, Knöpfe" },
  { name: "--weight-black", group: "Typografie", usage: "Titel, Punkte" },
  { name: "--text-sm", group: "Typografie", usage: "Zähler, Hilfetext" },
  { name: "--text-md", group: "Typografie", usage: "Fliesstext" },
  { name: "--text-lg", group: "Typografie", usage: "Knöpfe, Antworten" },
  { name: "--text-xl", group: "Typografie", usage: "Fragetext" },
  { name: "--text-2xl", group: "Typografie", usage: "Titel, Stichwort" },
  { name: "--text-3xl", group: "Typografie", usage: "IQ-Punkte, Name beim Weitergeben" },
  { name: "--leading-tight", group: "Typografie", usage: "Titel" },
  { name: "--leading-normal", group: "Typografie", usage: "Fliesstext" },
  {
    name: "--underline-thickness",
    group: "Typografie",
    usage: "Unterstreichung von Stichwort und Hinweis",
  },
  { name: "--underline-offset", group: "Typografie", usage: "Abstand der Unterstreichung" },
  { name: "--border-width", group: "Rahmen und Ecken", usage: "Standardrahmen" },
  {
    name: "--border-width-strong",
    group: "Rahmen und Ecken",
    usage: "Karten, Auswahl, Dialog, Fokus",
  },
  { name: "--border", group: "Rahmen und Ecken", usage: "Kurzform Standardrahmen" },
  { name: "--border-strong", group: "Rahmen und Ecken", usage: "Kurzform starker Rahmen" },
  { name: "--radius-none", group: "Rahmen und Ecken", usage: "Karten, Etiketten" },
  { name: "--radius-sm", group: "Rahmen und Ecken", usage: "Knöpfe, Felder, Kacheln" },
  { name: "--shadow-offset", group: "Schatten", usage: "Standardversatz" },
  { name: "--shadow-offset-hover", group: "Schatten", usage: "Versatz beim Überfahren" },
  { name: "--shadow-offset-lg", group: "Schatten", usage: "Karten, Dialog" },
  { name: "--shadow", group: "Schatten", usage: "Knöpfe, Kacheln, Antworten" },
  { name: "--shadow-hover", group: "Schatten", usage: "Knöpfe beim Überfahren" },
  { name: "--shadow-lg", group: "Schatten", usage: "Karten, Dialog" },
  { name: "--shadow-pressed", group: "Schatten", usage: "Gedrückter Zustand" },
  { name: "--space-1", group: "Abstand und Grösse", usage: "Kleinster Abstand" },
  { name: "--space-2", group: "Abstand und Grösse", usage: "Abstand in Elementen" },
  { name: "--space-3", group: "Abstand und Grösse", usage: "Innenabstand klein" },
  { name: "--space-4", group: "Abstand und Grösse", usage: "Standardabstand" },
  { name: "--space-5", group: "Abstand und Grösse", usage: "Abstand zwischen Gruppen" },
  { name: "--space-6", group: "Abstand und Grösse", usage: "Abstand zwischen Abschnitten" },
  { name: "--space-8", group: "Abstand und Grösse", usage: "Grosser Abstand" },
  {
    name: "--size-tap-min",
    group: "Abstand und Grösse",
    usage: "Mindestgrösse für Tippziele (44 px)",
  },
  { name: "--size-hairline", group: "Abstand und Grösse", usage: "Technische Mindestgrösse" },
  { name: "--size-icon", group: "Abstand und Grösse", usage: "Symbolgrösse im Text" },
  {
    name: "--size-control-min",
    group: "Abstand und Grösse",
    usage: "Mindestbreite nebeneinander liegender Knöpfe",
  },
  { name: "--size-icon-lg", group: "Abstand und Grösse", usage: "Grosse Symbole" },
  { name: "--layout-max-width", group: "Abstand und Grösse", usage: "Maximale Lesebreite" },
  { name: "--layout-gutter", group: "Abstand und Grösse", usage: "Seitenrand (breiter ab 48rem)" },
  { name: "--motion-duration", group: "Bewegung", usage: "Dauer (0ms bei reduzierter Bewegung)" },
  { name: "--motion-easing", group: "Bewegung", usage: "Beschleunigung" },
];
