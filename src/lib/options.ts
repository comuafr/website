import partTypeIds from './part-types.json';

// Options sélectionnables à la commande. Le propriétaire coche dans l'admin
// celles qui s'appliquent à chaque produit ; les libellés sont dans
// src/i18n/translations (clés `options.<id>.label` et `.short`).
// Trois formes : `choice` (à choisir à l'achat), `checkbox` (option gratuite, ou à prix réduit
// si `discount`), `text` (champ libre).
// Ajouter une option = l'ajouter ici, dans les traductions et dans public/admin/config.yml.
// La couleur et la personnalisation d'un tour se règlent par téléphone : pas d'option ici.

export const orderOptions = {
  // Choix obligatoire entre plusieurs valeurs (libellés : `options.<id>.values.<valeur>`).
  bac: { type: 'choice', values: ['acier', 'plastique'] },
  ergots: { type: 'checkbox' },
  striage: { type: 'checkbox' },
  percage: { type: 'checkbox' },
  // Tour livré sans girelle (le client monte la sienne, de 350 mm) : réduit le prix du montant
  // saisi dans les Réglages (`orders.wheelHeadDiscount`) et écarte les options de notre girelle.
  sansGirelle: { type: 'checkbox', discount: true, excludes: ['striage', 'ergots'] },
  dimensions: { type: 'text' },
} as const;

export type OptionId = keyof typeof orderOptions;
export const optionIds = Object.keys(orderOptions) as [OptionId, ...OptionId[]];

// Catégories de pièces, dans l'ordre d'affichage de la page Pièces détachées.
// Ajouter une catégorie = l'ajouter dans part-types.json, dans `finder.types` des
// traductions et dans public/admin/config.yml (`npm run check` vérifie les trois).
export const partTypes = partTypeIds as [string, ...string[]];
