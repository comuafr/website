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
- [x] Capital 10 000 € ; RCS Montauban ; TVA facturée (prix TTC)
- [x] Médiateur de la consommation : mention retirée (décision du propriétaire)
- [x] Garantie 5 ans : France ; moto-réducteur et variateur couverts ; transport à la charge du
      client hors garantie légale. Contrat en page `/garantie/` (`#remplir` pour le compléter)
- [x] Rétractation : pas sur les tours (personnalisés, art. L. 221-28, 3°), 14 jours sur les pièces
- [x] Livraison : France uniquement, pays frontaliers sur demande
- [x] Bac vendu en pièce détachée : bac de dépannage, non compatible avec Louise et Rosa
      (j'avais mal compris « le bac est le même » : corrigé le 30/11/2026)
- [x] Factures, envoi et liste des clients : dans Qonto. Rien à construire sur le site
- [x] Options gratuites de girelle (striée, à ergots) ; mention de reprise en bas de fiche
- [x] Bac en acier ou en plastique (type RK3E), à choisir à l'achat d'un tour : choix obligatoire
      sur la fiche, repris sur le bon de commande et dans la fiche technique

Audits du 30/11/2026 (deux agents en lecture seule, constats revérifiés avant correction) :
- [x] Sécurité : aucun script tiers sur les pages publiques (mesure d'audience hébergée sur le
      site), politique de sécurité resserrée, plus de donnée de client dans une adresse, contenu de
      l'admin échappé dans les données structurées, panier borné, dépendances mises à jour
      (Astro 6.4), prestataires nommés dans les mentions légales
- [x] SEO/GEO : « électrique » et « tour de potier » dans les titres, titre de recherche par
      produit, bloc ateliers/écoles, faits « en bref », trois questions de FAQ, `llms.txt` enrichi,
      coordonnées en clair, données structurées conformes à la liste de Google, coordonnées GPS et
      date de création issues de l'annuaire officiel
- [ ] Passer la politique de sécurité de `/admin/` d'observation à application (netlify.toml)
      après un vrai aller-retour dans l'admin
- [ ] Migration vers Astro 7 (avis de sécurité restants, sans effet sur un site statique)

Reste à faire, côté propriétaire :
- [x] Dépôt public et `tasks/` suivis tels quels (décision du propriétaire, 30/11/2026)
- [x] Titre de l'accueil : « Fabriqué en France, avec des composants aussi locaux que possible »
- [x] Admin sur un sous-domaine : non retenu
- [ ] Relecture juridique : contrat de garantie, page Retours, CGV
- [ ] Remettre à chaque acheteur de tour son contrat de garantie ; rappeler l'absence de
      rétractation sur le devis
- [x] Photos reçues (44) : 20 sur la page L'atelier (légendes FR/EN), 3 sur la girelle, 3 sur la
      pédale, 1 sur chaque tour ; la bande de l'accueil reprend la première de chaque rubrique
- [x] Nouvelles pièces en ligne (prix du propriétaire) : moto-réducteur 550 W, variateur IMO SD1,
      six pièces de boutonnerie à l'unité
- [x] Boutonnerie à 2,50 € pièce (prix revu par le propriétaire)
- [x] Anciennes adresses : les 192 adresses relevées sur le site en ligne (81 pages du sitemap,
      liens internes, images) sont servies ou redirigées ; 21 images de `/images/products/`
      rétablies ; contrôle permanent dans `npm run check` (`scripts/anciennes-adresses.txt`)
- [x] Notices à télécharger : bouton sur Louise et Rosa (PDF du dépôt `comuafr/Louise`) et sur le
      variateur IMO SD1 (lien vers la notice officielle chez IMO) ; champ « Notice » dans l'admin
- [x] Moto-réducteur : présenté partout comme un composant d'importation, certification CE
      industrielle (BER-MAR), fourni par IMO Jeambrun
- [ ] Faits à fournir pour les fiches : capacité de centrage, niveau sonore, dimensions du rondeau
- [ ] Avant la bascule : export Search Console (pages et requêtes), fiche Google de l'atelier,
      déclaration du site dans Bing Webmaster Tools
- [ ] Chrome à mettre à jour sur ce poste pour essayer l'admin

Mise en ligne :
- [x] Push de la branche et aperçu Netlify (demande de fusion n° 1) : les 192 anciennes adresses
      testées en conditions réelles, pages, bon de commande et en-têtes vérifiés
- [x] Premier enregistrement réel dans l'admin (prix de la girelle : 120 €), en mode dépôt local
- [x] Fusion sur `main` le 30/11/2026 (demande de fusion n° 1) : nouveau site en ligne sur comua.fr.
      Contrôlé en production : 192 anciennes adresses (39 directes, 153 par une redirection 301,
      toutes sur la page prévue), pages, bon de commande sans envoi, en-têtes, mesure d'audience
- [ ] Envoyer une vraie commande d'essai depuis le site pour confirmer la réception de l'e-mail
- [x] Devise de l'atelier rétablie : bandeau sur l'accueil, exergue de la page L'atelier, pied de
      page de toutes les pages ; modifiable dans l'admin (« Accueil et textes communs »)
- [x] `/sitemap.xml` sert le plan du site (l'adresse réelle reste `/sitemap-index.xml`)
- [x] Devise et plan du site poussés sur `main` et vérifiés en production le 30/11/2026
- [ ] Créer le jeton GitHub de l'admin (voir README) ; `backend.branch` reste `main`
- [ ] Fermer le compte Snipcart ; resoumettre le sitemap dans Search Console

## Avis clients (1er décembre 2026)
- [x] Page `/avis/` (en : `/en/reviews/`) avec les trois premiers avis reçus et la photo d'un client ;
      rubrique « Avis clients » dans l'admin ; trois phrases reprises sur l'accueil ; avis repris
      sur les fiches girelle et pédale ; lien dans le menu et le pied de page
- [x] Parcours de test rangé dans le dépôt (`npm run parcours`, 55 contrôles)
- [x] Aucune contrepartie offerte en échange d'un avis (confirmé par le propriétaire)
- [x] Girelle, option perçage : entraxe 250 mm et têtes de vis de 10 mm par défaut, autre
      configuration sur demande (précision sous la case à cocher et dans la description)
- [x] Pédale : Vevor ajouté aux marques compatibles, avec un lien vers l'avis du client
- [x] Mois de l'achat affiché sur chaque avis (dates fournies par le propriétaire)
- [x] Accord de publication des trois auteurs confirmé par le propriétaire ; noms affichés :
      prénom et initiale ; premier avis rattaché au tour Louise
- [x] Poussé sur `main` le 01/12/2026 avec l'accord du propriétaire ; contrôlé en production
      (page d'avis en français et en anglais, accueil, fiches girelle, pédale et Louise,
      plan du site, `llms.txt` : 17 contrôles réussis, aucune erreur dans la console)

## Visibilité sur Google et dans les assistants IA (plan validé le 01/12/2026)

Point de départ, questions test et relevés mensuels : `tasks/visibilite.md`.
Décisions du propriétaire : priorité aux particuliers, aux ateliers/écoles/associations et aux pièces
pour toutes marques ; pas de publicité avant le bilan à trois mois ; autres marques citées
factuellement dans les guides ; grille de frais de port publiée ; une vidéo par mois ; garantie de
10 ans maintenue pour les tours de la campagne Kickstarter.

Lot 1 — corrections
- [x] Données produit : marque et origine par pièce (plus de « COMUA, France » sur les pièces d'un
      autre fabricant), photos allégées, politique de retour des tours
- [x] Fil d'Ariane dans les données de toutes les pages, construit à partir de celui affiché
- [x] Titres et descriptions trop longs raccourcis ; contrôle de longueur dans `npm run check`
- [x] Garantie de 10 ans des tours de la campagne Kickstarter : FAQ et contrat de garantie
- [x] Profils en ligne modifiables dans l'admin ; deux défauts de `llms.txt` corrigés
- [x] Frais de livraison affichés (fiches, FAQ, CGV, bon de commande, `llms.txt`) : pièces au tarif
      Mondial Relay ; tours par transporteur, environ 150 € dont la moitié prise en charge par COMUA,
      la totalité à partir de deux tours
- [x] Marque et origine de chaque pièce, confirmées par le propriétaire : girelle et rondeau
      fabriqués à l'atelier ; variateur et boutonnerie IMO ; pédale, bac de dépannage et moteur
      importés (rien n'est affirmé sur leur fiche)
- [x] Vitesse du moteur corrigée d'après sa plaque (1395 tr/min) ; pédale : boîtier aluminium
      étanche, branchement à trois fils ; perçage de 254 mm possible sur demande
- Écarté : balisage des avis sur les fiches (sans note, Google le signalerait en erreur) ; liens
  dans les réponses de la FAQ (la page en porte déjà)

Lot 5 — mesure
- [x] Événement `visite-assistant` : nom de l'assistant seulement ; phrase dans les mentions légales

Lot 2 — guides
- [x] Rubrique Guides (français) : page `/guides/`, articles datés, produits liés avec le prix du
      catalogue, guides repris sur les fiches produit, rubrique dans l'admin, plan du site, `llms.txt`
- [x] Premier guide rédigé : pédale (pannes, contrôle au multimètre, compatibilité) ; relu par le
      propriétaire le 01/12/2026 (potentiomètre mort : on remplace le potentiomètre seul)
- [x] Grille des frais d'envoi Mondial Relay sur chaque fiche pièce (Réglages de l'admin) ; colonnes
      point relais / domicile confirmées par le propriétaire
- [ ] Livraison des tours : le propriétaire étudie un envoi en deux colis de 25 kg par Mondial
      Relay ; ne rien changer au texte actuel d'ici là
- [x] Deuxième guide : girelle, ergots et rondeaux (montage et vis de blocage, démontage, trous
      taraudés M6, entraxe 250 ou 254 mm), relu et complété par le propriétaire ; fiches girelle et
      rondeau complétées ; entrée « Guides » dans le menu. En ligne et contrôlé en production le
      01/12/2026
- [x] Texte alternatif sur les photos de produit (avertissement de Bing Webmaster Tools)
- [x] Troisième guide rédigé : « Quel tour de potier professionnel choisir ? » — neuf tours,
      chiffres publiés par les fabricants et vendeurs (relevés le 01/12/2026, sources en fin
      d'article), couple mesuré par l'atelier, prix des pièces, garantie, panne ; prix COMUA lus
      dans le catalogue (`{prix:…}`) ; relu par le propriétaire le 01/12/2026 (méthode de mesure
      confirmée, mention du RK3D retirée, réparation par le client ou tout électricien ou mécanicien) ;
      complété à sa demande d'après les critères du guide du Bol : vitesse, poids, dimensions,
      hauteur, girelle et ergots, bac, siège, personnalisation et délai (chiffres recontrôlés sur
      les pages d'origine)
- [x] Fiches Louise et Rosa : couple mesuré (environ 20 N·m) et niveau sonore (52 dB)
- [x] Option « Tour livré sans girelle » sur Louise et Rosa : 100 € de moins (montant dans les
      Réglages), pour monter une girelle de 350 mm achetée séparément ; elle écarte les options de
      girelle ; prix ajusté sur le bon de commande ; mentionnée dans les guides
- [x] Comparatif, mesures sur les fiches tour et option « sans girelle » poussés sur `main` le
      01/12/2026 avec l'accord du propriétaire ; contrôlés en production (15 contrôles, dont le
      bon de commande à 1 349 € sans envoi)
- [x] IndexNow (lot 6, demandé par le propriétaire au vu de la faible visibilité sur Bing) :
      extension Netlify qui signale les pages modifiées après chaque mise en ligne ; essayée en
      local avec un réseau simulé (11 cas) ; empreintes stables entre deux constructions identiques ;
      la même extension inscrit dans le plan du site la vraie date de modification de chaque page
      (pour Google, qui n'a pas d'équivalent à IndexNow)
- [x] IndexNow et dates du plan du site en production le 01/12/2026, après un premier push dont la
      construction a échoué chez Netlify (exports du fichier principal, corrigé) : clé publiée,
      relevé de 54 pages, 54 adresses datées dans le plan du site. L'acceptation de l'envoi par
      Bing se lit dans Bing Webmaster Tools → IndexNow (à constater par le propriétaire)
- [x] Vitesse de chargement (rapport PageSpeed du propriétaire, 02/12/2026) : styles écrits dans la
      page (plus de fichier bloquant), police du texte préchargée, un script partagé en moins, photo
      d'en-tête des guides prioritaire. Mesuré en local sur connexion lente simulée
      (`npm run vitesse`) : premier affichage de l'accueil 784 → 492 ms, plus grand élément du
      comparatif 1 376 → 760 ms
- [ ] Guides suivants : pannes, prix, moteur et variateur
- [ ] À confirmer par le propriétaire : dimensions du tour Rosa ; chaîne YouTube à ajouter ou non
      aux profils en ligne

- [x] Lots 1, 2 (rubrique et premier guide) et 5 poussés sur `main` le 01/12/2026 avec l'accord du
      propriétaire ; contrôlés en production (21 contrôles : données produit, livraison, guide,
      grille d'envoi, mesure des assistants sans enregistrement, plan du site, `llms.txt`)

À suivre
- [ ] Demander l'indexation du guide dans la Search Console et dans Bing (propriétaire)
- [ ] Lot 4 : bloc « Ils en parlent » ; lot 3 : page ateliers, écoles et associations
- [ ] Chantier A (propriétaire) : Search Console, Bing, fiche Google — liste dans `tasks/visibilite.md`
- [ ] Chantier C (propriétaire, textes préparés) : avis Google, comparatifs, annuaires, presse, vidéos
- [ ] Bilan à trois mois (début mars 2027) et décision sur la publicité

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
