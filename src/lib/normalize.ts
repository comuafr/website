/**
 * Forme de comparaison pour la recherche et les filtres : sans accents, en minuscules,
 * tirets unifiés (« 0–10 V » se trouve en tapant « 0-10 »). Utilisée côté build pour
 * indexer les pièces et côté navigateur pour la saisie.
 */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[\u2010-\u2015]/g, '-')
    .toLowerCase()
    .trim();
}

/**
 * JSON destiné à une balise <script> (données structurées, catalogue du bon de commande).
 * Le « < » est échappé : un texte saisi dans l'admin ne peut pas refermer la balise.
 */
export function jsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
