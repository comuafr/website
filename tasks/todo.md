# Refonte comua.fr — tours de potier et pièces détachées

Plan validé le 29/11/2026. Branche de travail : `refonte`. Les phases précédentes du site
(multi-activités, Snipcart, 5 langues) sont dans l'historique git.

## Phase 0 — Préparation
- [x] `git pull --ff-only` (la copie locale avait 14 commits de retard sur `origin/main`)
- [x] Build de référence (82 pages) ; branche `refonte`
- [x] Routage à gabarit unique `src/pages/[...locale]/` validé (build et serveur de dev)
- [x] Identité légale récupérée dans l'annuaire officiel des entreprises (Pappers refuse les robots)

## Phase 1 — Recentrage
- [x] Suppression usinage / soudure / ingénierie, langues de/es/it, Snipcart
- [x] Modèle de contenu : `wheels`, `parts`, `pages`, `site/home.json`, `site/settings.json`
- [x] Prix, photos, disponibilité, compatibilité saisis une seule fois (fichier français)
- [x] Nouvelles adresses + `public/_redirects` (63 redirections)

## Phase 2 — Administration
- [x] Sveltia CMS 5.0.6 épinglé avec empreinte, `public/admin/config.yml`
- [x] Cohérence champs de l'admin ↔ fichiers de contenu vérifiée par script
- [ ] Aller-retour réel dans l'admin (changer un prix, envoyer une photo) — à faire par le propriétaire :
      demande un navigateur récent, le Chrome de cette machine (v136) est trop ancien

## Phase 3 — Design et pages
- [x] Charte « clair et technique » (jetons, Inter + IBM Plex Mono auto-hébergées)
- [x] Accueil, Tours + comparatif, fiche tour, Pièces détachées, fiche pièce, Commande, Contact,
      L'atelier, FAQ, CGV, Mentions légales, Retours, 404
- [x] Images AVIF/WebP par astro:assets

## Phase 4 — Pièces et commande
- [x] Filtres par tour et par type, recherche sans accents, état dans l'adresse
- [x] Panier, options (couleur, ergots, striage, perçage, diamètre), bon de commande
- [x] Envoi Formspree en AJAX, confirmation sur place, repli par e-mail en cas d'échec

## Retours du propriétaire sur l'aperçu (30/11/2026)
- [x] Pièces détachées : filtres et recherche masqués (réglage `catalog.partsFilters` pour les
      réafficher), liste rangée par catégorie
- [x] Catégories prêtes pour les prochaines pièces : moto-réducteurs, variateurs, boutonnerie,
      axes et paliers ; les catégories encore vides sont annoncées « sur demande »
- [x] Fiche tour : champ « Couleur souhaitée » supprimé, remplacé par une note « personnalisation
      par téléphone » (modifiable dans l'admin) ; téléphone obligatoire pour commander un tour
- [x] Shimpo : retiré de l'accueil, des fiches tour, de L'atelier et des titres ; gardé seulement
      sur les fiches des pièces compatibles et dans une réponse de la FAQ
- [x] Place pour les photos : galerie sur les fiches produit, page L'atelier en rubriques
      illustrées (rubrique « L'atelier en images » de l'admin), bande de photos sur l'accueil
- [x] Typographie française : espaces insécables avant « : ; ! ? » posées à l'affichage
- [x] Vérification : `npm run check`, 55 contrôles dans Chrome (site réel + copie d'essai avec
      photos factices et filtres activés), captures d'écran
- [x] Garantie 5 ans des tours affichée (fiche, comparatif, accueil, FAQ, CGV) ; encadré légal
      obligatoire ajouté aux CGV (texte du décret n° 2022-946, repris mot pour mot)
- [ ] Recevoir les photos du propriétaire (atelier, usinage, montage, pièces) et les placer
- [ ] Ajouter les moto-réducteurs, variateurs et la boutonnerie quand prix et photos sont connus

## Phase 5 — Mise en ligne (en attente de l'accord du propriétaire pour pousser)

Décisions du propriétaire (30/11/2026), toutes intégrées :
- [x] Capital 10 000 € ; RCS Montauban ; TVA facturée (prix TTC) — n° de TVA et capital recoupés
      avec l'annuaire officiel des entreprises
- [x] Médiateur de la consommation : mention retirée à sa demande, il ne souhaite pas adhérer.
      L'adhésion reste une obligation légale pour la vente aux particuliers (art. L. 612-1 du Code
      de la consommation) : à rouvrir s'il change d'avis (champ et ligne des CGV à rétablir)
- [x] Garantie 5 ans : France ; moto-réducteur et variateur couverts ; transport à la charge du
      client hors garantie légale. Contrat en page `/garantie/`, prérempli depuis l'e-mail de commande
- [x] Rétractation : pas de droit de rétractation sur les tours (personnalisés, art. L. 221-28, 3°),
      annoncé en bas de la fiche (ligne discrète), sur le bon de commande (case à cocher), dans les
      CGV, la page Retours et la FAQ ;
      14 jours maintenus sur les pièces, retour à la charge du client. Décision revue le 30/11/2026 :
      le propriétaire avait d'abord choisi « 14 jours sur tout », avant de mesurer qu'il rembourserait
      aussi les frais d'expédition d'un tour
- [x] Livraison : France uniquement, pays frontaliers sur demande (CGV, FAQ, fiches, bon de commande)
- [x] Bac : le même sur Louise et Rosa. Dimensions du tour Rosa : non nécessaires
- [x] Factures, envoi et liste des clients : dans Qonto (sa banque, plateforme agréée pour la
      facturation électronique). Rien à construire sur le site

Reste à faire :
- [ ] Faire relire le contrat de garantie et la page Retours par un juriste ou la CCI. Deux points :
      la « garantie commerciale de durabilité » (art. L. 217-23) pour un fabricant qui garantit plus
      de 2 ans ; l'exclusion du droit de rétractation pour les tours, qui repose sur leur
      personnalisation réelle (couleur, options) et que les tribunaux apprécient au cas par cas
- [ ] Remettre à chaque acheteur de tour son contrat de garantie, au plus tard à la livraison
- [ ] Rappeler l'absence de droit de rétractation sur le devis Qonto de chaque tour
- [ ] Recevoir les photos (atelier, usinage, montage, pièces) ; ajouter moto-réducteurs, variateurs
      et boutonnerie quand prix et photos sont connus
- [ ] Aller-retour réel dans l'admin (Chrome à mettre à jour sur ce poste)
- [ ] Push de la branche → aperçu Netlify → test des redirections 301 en conditions réelles
- [ ] `backend.branch` reste `main` ; créer le jeton GitHub de l'admin
- [ ] Fusion sur `main` ; fermer le compte Snipcart ; resoumettre le sitemap

## Bilan (29/11/2026)

- 33 pages (82 avant) ; 2 langues ; 0 erreur `astro check` ; `npm run check` passe
  (1 261 liens internes, 63 redirections, 178 clés de traduction, aucun prix en double).
- 56 contrôles de bout en bout dans Chrome (parcours de commande complet avec Formspree simulé,
  repli e-mail, filtres, contact, anglais, mobile 390 px, sans JavaScript) : tous passent.
- Changer un prix : 1 fichier (10 auparavant pour 2 prix).
- Non vérifiable en local : redirections Netlify, envoi réel Formspree, connexion GitHub de l'admin.

## Bilan des retours (30/11/2026)

- Vérifié : `npm run check` (0 erreur, 33 pages, 1 257 liens, catégories cohérentes entre schéma,
  traductions et admin) ; 55 contrôles dans Chrome, tous réussis.
- Les mosaïques de l'atelier, la galerie et la bande de l'accueil ont été vérifiées avec les six
  photos existantes dans une copie d'essai : à revoir avec les vraies photos (cadrage carré des
  vignettes, photos en portrait).
- Choix faits sans consigne explicite, à confirmer : option « girelle à ergots » conservée sur la
  fiche tour ; téléphone obligatoire pour un tour ; Shimpo encore cité sur les fiches girelle,
  pédale et rondeau, et une fois dans la FAQ.
