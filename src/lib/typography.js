/**
 * Typographie française : espace insécable avant « : ; ! ? » et à l'intérieur des guillemets,
 * pour qu'un signe de ponctuation ne se retrouve jamais seul en début de ligne.
 * Appliquée à l'affichage (textes d'interface, contenus de l'admin, Markdown) : les fichiers
 * de contenu gardent des espaces ordinaires, plus simples à saisir.
 * @param {string} text
 */
export function frenchSpacing(text) {
  return text.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ');
}
