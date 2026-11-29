// Options sélectionnables à la commande. Le propriétaire coche dans l'admin
// celles qui s'appliquent à chaque produit ; les libellés sont dans
// src/i18n/translations (clés `options.<id>.label` et `.help`).
// Ajouter une option = l'ajouter ici, dans les traductions et dans public/admin/config.yml.

export const orderOptions = {
  couleur: { type: 'text' },
  ergots: { type: 'checkbox' },
  striage: { type: 'checkbox' },
  percage: { type: 'checkbox' },
  dimensions: { type: 'text' },
} as const;

export type OptionId = keyof typeof orderOptions;
export const optionIds = Object.keys(orderOptions) as [OptionId, ...OptionId[]];
