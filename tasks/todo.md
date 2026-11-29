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

## Phase 5 — Mise en ligne (en attente du retour du propriétaire sur l'aperçu local)
- [ ] Compléter `[À COMPLÉTER]` : capital social, médiateur de la consommation (Réglages de l'admin)
- [ ] Vérifier RCS « Montauban » et n° de TVA (calculé depuis le SIREN) dans les Réglages
- [ ] Relecture des CGV ; décider de l'exception de rétractation pour les tours personnalisés
- [ ] Compatibilité du bac (aujourd'hui « à vérifier ») ; dimensions du tour Rosa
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
