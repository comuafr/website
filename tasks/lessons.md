# Leçons

Règles tirées des corrections et des surprises rencontrées sur ce projet. À relire en début de session.

## Avant de planifier
- **Comparer la copie locale au dépôt distant** (`git ls-remote origin` vs `git rev-parse HEAD`).
  Le 29/11/2026 la copie locale avait 14 commits de retard : l'exploration décrivait un site qui
  n'était plus celui en ligne (en-tête CSP « introuvable », pages À propos et FAQ absentes).
- **Vérifier ce qui tourne vraiment** (`curl -I https://comua.fr`) plutôt que croire le README :
  il annonçait un VPS OVH alors que le site est sur Netlify.

## Avec le propriétaire
- **Avant de supprimer un bloc, inventorier ce qu'il disait.** Correction du 30/11/2026 : la devise
  de l'atelier (« Les deux sources d'où jaillit toute richesse sont la terre et le travailleur »),
  à laquelle le propriétaire tient beaucoup, ouvrait l'ancienne page d'accueil. Elle a disparu avec
  les composants `Hero` et `QuoteSection`, sans que je le signale. Dans une refonte, lister les
  textes portés par chaque élément retiré et demander lesquels garder.
- **Chercher les informations publiques avant de les demander.** Correction reçue le 29/11/2026 :
  les informations légales se trouvent en cherchant « comua » sur pappers.fr. Pappers renvoie 403 aux
  robots ; l'API officielle `recherche-entreprises.api.gouv.fr/search?q=…` donne les mêmes données
  (SIREN, SIRET, forme juridique, dirigeant) — mais ni le capital ni le greffe.
- Ne jamais pousser sans accord explicite (CLAUDE.md).
- **Présenter une décision par sa conséquence concrète, chiffrée.** Une question posée en termes
  juridiques (« exception de rétractation ? ») a reçu une réponse que le propriétaire a revue dès
  qu'il en a vu le coût réel. Formuler d'emblée ce que la décision change pour lui.
- **Une mention légale s'écrit sobrement, loin du bouton d'achat.** Correction du 30/11/2026 :
  l'encadré « pas de rétractation » placé au-dessus de « Commander ce tour » « fait peur ». La preuve
  de l'information est la case du bon de commande ; sur la fiche, une ligne discrète en bas suffit.
- **Une option ne doit pas laisser croire que la pièce elle-même est facultative.** Une case seule
  « Girelle à ergots (gratuit) » se lisait comme « girelle en option » alors qu'elle est toujours
  livrée : regrouper les variantes sous un titre « Options gratuites ».
- **Dimensionner l'interface au contenu réel.** Correction du 30/11/2026 : filtres par tour, par type
  et recherche pour quatre pièces, c'était trop. Ranger par catégorie d'abord ; garder les filtres
  derrière un réglage pour le jour où le catalogue les justifie.
- **Ne pas mettre en avant une marque concurrente.** Ne la nommer que là où c'est une information
  de compatibilité pour une pièce précise.
- **La personnalisation se règle de vive voix.** Correction du 30/11/2026 : pas de champ libre
  « couleur » sur la fiche tour ; le propriétaire convient de la couleur par téléphone. Avant
  d'ajouter un champ de saisie, se demander comment il traite vraiment ce point avec ses clients.

## Technique
- **Astro hisse `getStaticPaths` hors du composant** : l'écrire en `export function`, et n'y
  référencer aucune constante du frontmatter (ni `Astro.props`).
- **`<Picture>` garde le format source en repli** : une photo enregistrée en PNG donne un repli de
  1 Mo. Forcer `fallbackFormat="jpg"` pour les photos.
- **Sveltia CMS 5 exige un navigateur récent** (conversion Base64 de `Uint8Array`, Chrome 140+).
  Tester l'admin avec le navigateur réellement installé avant de l'annoncer comme utilisable.
- **Recherche côté client** : normaliser accents ET tirets (« 0–10 » doit se trouver avec « 0-10 »).
- **Relire ses captures d'écran jusqu'au détail** : un « : » seul en début de ligne a révélé que le
  site n'avait aucune espace insécable. Corrigé à l'affichage (`src/lib/typography.js`), pas dans
  les contenus, pour que l'admin reste simple à saisir.
- **Vérifier sur le serveur d'aperçu, pas seulement sur `dist/`.** Le 30/11/2026, un champ ajouté au
  schéma (`warrantyYears`) apparaissait dans le build mais pas sur `localhost:4321` : le cache de
  contenu du serveur de dev avait gardé les fiches lues avec l'ancien schéma. Après un changement
  de `src/content.config.ts`, relancer avec `npx astro dev --force`. Constaté aussi le 01/12/2026
  après la modification de deux fiches suivie d'un `npm run check` pendant que l'aperçu tournait :
  l'aperçu servait encore l'ancien texte. Contrôler l'aperçu après chaque changement de contenu.
- **Ce qui ne peut pas être essayé en local n'est pas vérifié.** Le 01/12/2026, l'extension Netlify
  passait mes essais simulés mais a fait échouer la construction chez Netlify : son fichier
  principal exportait des fonctions utilitaires, ce que Netlify refuse. Mes essais appelaient les
  fonctions, pas le chargeur de Netlify. Avant de pousser un composant exécuté par une plateforme,
  lire sa règle de chargement dans la documentation, et le dire clairement quand un point reste
  non vérifié — en prévoyant comment constater l'échec et revenir en arrière.
- **Ne pas résumer un fait technique au point de le fausser.** Le 01/12/2026, « clé de 13 fournie »
  (pour la girelle) était devenu « le tour se démonte avec une clé de 13 » ; il faut aussi un
  tournevis Torx pour le carter. Reprendre l'outil et la pièce tels que le propriétaire les donne,
  et corriger le fait partout où il figure (fiches, FAQ, guides).
- **Ne pas sortir une remarque du propriétaire de son contexte.** Le 01/12/2026, j'avais écrit dans
  un comparatif « le RK3D n'est presque plus vendu en Europe », d'après une phrase qu'il avait
  dite à propos d'un bac en plastique ; il a demandé de nuancer. Une affirmation sur un concurrent
  ou sur le marché se vérifie ou se fait confirmer avant d'être écrite, même si elle vient de lui.
- **Une nouvelle rubrique a sa place dans le menu.** Le 01/12/2026, j'avais mis les guides en pied
  de page seulement, pour ne pas charger l'en-tête ; le propriétaire ne les a pas trouvés. Ce qu'il
  ne voit pas dans le menu, ses visiteurs ne le verront pas non plus : vérifier la place disponible
  et faire entrer la rubrique, plutôt que la cacher.
- **Dans un guide de dépannage, proposer d'abord la plus petite réparation.** Le 01/12/2026,
  j'avais écrit « remplacer la pédale » pour un potentiomètre mort ; le propriétaire a corrigé :
  on remplace le potentiomètre seul. C'est l'esprit de l'atelier (réparable, pièce par pièce) : ne
  conseiller le remplacement de l'ensemble que lorsque la pièce ne se répare pas.
- **Un test qui lit le texte d'une page doit ignorer les données destinées aux moteurs.** Le
  01/12/2026, déplacer un bloc de données de l'en-tête vers le corps de la page a fait compter deux
  fois un mot : le parcours lit maintenant le texte visible (`mainText`).
- **Mesurer avant d'affirmer où le site se classe.** Le 01/12/2026, un moteur généraliste plaçait le
  site en tête sur « fabriqué en France » ; l'export Search Console a montré qu'il en est absent
  sur Google. Les positions se lisent dans la Search Console, pas dans un autre index.
- **Une restriction décidée par le propriétaire doit suivre la promesse partout.** Garantie limitée
  à la France (30/11/2026) : la mention « Garantie 5 ans » a dû être précisée sur l'accueil, la FAQ et
  les pages anglaises, car une publicité plus large que le contrat engage le garant (art. L. 217-21).
- **Données personnelles dans une adresse : utiliser le fragment (`#…`)**, jamais la requête (`?…`)
  qui part dans les journaux du serveur et la mesure d'audience ; nettoyer l'adresse après lecture.
- **Un script de retouches qui échoue en route laisse un état partiel** : enchaîner le commit avec
  `&&`, et relire `git status` avant de committer.
- **Un texte légal obligatoire se copie depuis la source officielle** (Journal officiel), jamais de
  mémoire : l'encadré des CGV sur les garanties légales vient du décret n° 2022-946.
- **Ce dépôt est public : `tasks/` aussi.** Ne rien y écrire qu'on ne publierait pas (motifs d'une
  décision, points de droit fragiles, détails d'une faille). Les notes restent factuelles et neutres.
- **Un audit délégué se revérifie.** Les constats des agents ont été recoupés (script d'audience lu,
  site en ligne interrogé, données de l'annuaire) avant correction ; un contrôle de non-régression a
  été écrit pour chacun.
- **Ne pas faire transiter de donnée de client par un lien envoyé par e-mail.** Le lien prérempli du
  contrat de garantie cumulait trois défauts (lien forgeable, historique du navigateur, mesure
  d'audience) pour un gain de trois champs à saisir.
- **Tester en textContent ce qui peut être replié** (`<details>`), et normaliser les espaces
  insécables avant de comparer un texte.
- **Avant d'héberger le document d'un tiers, lire sa page de garde.** La notice du variateur
  réservait toute reproduction : la signaler, puis préférer un lien vers la source officielle.
- **Une migration se vérifie adresse par adresse, images comprises.** Les pages avaient toutes leur
  redirection, mais 19 adresses d'images auraient fini en 404. Relever tout ce que l'ancien site
  référence, pas seulement son sitemap, et garder la liste comme contrôle permanent.
- **Une réponse courte et ambiguë se reformule avant d'agir.** « Oui le bac est le même » ne voulait
  pas dire « le bac en pièce détachée va sur Louise et Rosa » : il a été affiché compatible à tort
  pendant plusieurs heures. Quand une réponse peut se lire de deux façons, écrire ce que j'en ai
  compris en tête du compte rendu, pas dans une liste.
- **L'origine d'un composant ne se recopie pas d'un ancien texte.** Le site disait le moteur
  « fabricant français » ; la plaque photographiée disait autre chose. Toute mention d'origine
  (France, local, marque) se vérifie auprès du propriétaire.
- **Une légende décrit ce qu'on voit, pas ce qu'on suppose.** Correction du 30/11/2026 : j'avais
  légendé « Axe usiné » une pièce faite pour une autre application, et « Contrôle d'une girelle »
  le banc de métrologie. Quand l'usage d'une pièce ou d'un poste n'est pas lisible sur l'image,
  demander au propriétaire avant d'écrire.
- **Regarder les photos avant de les classer, et lire ce qu'elles montrent.** Planches-contact
  numérotées, puis agrandissement de celles dont la légende dépend d'un détail (marque d'une
  machine, plaque d'un composant). Une photo peut contredire un texte du site : le signaler au
  propriétaire plutôt que publier l'une ou corriger l'autre de son propre chef.
- **Une capture prise avant le décodage des images montre des cadres vides** : attendre
  `img.decode()` avant de conclure à un défaut.
- **Le dossier temporaire de la session peut être vidé** (redémarrage). Je l'avais noté, et j'y ai
  quand même laissé le parcours de test complet : il a été perdu le 01/12/2026. Ce qui doit
  resservir va dans le dépôt (`scripts/parcours.mjs`, `npm run parcours`), pas dans un dossier jetable.
- **Un test qui échoue n'est pas forcément un défaut du site** : distinguer l'artefact du test
  (requêtes bloquées, fins de ligne CRLF) du vrai problème avant de corriger.
