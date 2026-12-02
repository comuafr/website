# comua.fr

Site de COMUA — tours de potier fabriqués en France et pièces détachées.
Français et anglais, statique, sans paiement en ligne : les clients envoient un **bon de commande**.

- **Astro 6** (site statique) + **Tailwind CSS 4**
- **Sveltia CMS** sur `/admin` pour modifier prix, photos et textes sans toucher au code
- **Netlify** pour l'hébergement (reconstruction automatique à chaque modification)
- **Formspree** pour recevoir les demandes de commande et les messages de contact
- **Umami** pour la mesure d'audience (sans cookie)

## Commandes

```bash
npm install
npm run dev        # serveur local sur http://localhost:4321
npm run build      # site de production dans dist/
npm run check      # types + build + liens, redirections, traductions, prix en double
```

`npm run check` doit passer avant toute mise en ligne. Avec `node scripts/check-site.mjs --strict`,
les marqueurs `[À COMPLÉTER]` restants deviennent bloquants.

## Modifier le contenu : l'admin

Ouvrir `https://comua.fr/admin/` (en local : `http://localhost:4321/admin/index.html`).

- **Connexion** : « Sign In Using Access Token », avec un jeton GitHub *fine-grained* limité à ce
  dépôt, permission *Contents : Read and write*. Sur téléphone : menu du compte → « Sign In with Mobile ».
- **Enregistrer** garde la modification sans la mettre en ligne ; **Enregistrer et publier**
  (flèche à côté du bouton) déclenche la reconstruction : en ligne en 1 à 2 minutes.
- **En local**, « Work with Local Repository » écrit directement dans ce dossier (navigateur Chromium récent).
- Navigateur récent requis (Chrome/Edge 140+, Firefox 133+, Safari 18.2+).

| Rubrique | Fichiers | Ce qu'on y change |
|---|---|---|
| Tours | `src/content/wheels/` | prix, photos, délai, garantie, notice, options, fiche technique, description |
| Pièces détachées | `src/content/parts/` | idem + catégorie, compatibilité, référence, plan coté |
| Avis clients | `src/content/reviews/` | avis reçus, nom affiché, produit concerné, dates, photo du client |
| Guides | `src/content/guides/` | articles en français : titre, résumé, dates, produits liés, questions en fin d'article |
| Pages | `src/content/pages/` | L'atelier, FAQ, CGV, mentions légales, retours |
| Accueil et textes communs | `src/content/site/home.json` | textes et photos d'accueil, notes de livraison et de personnalisation |
| L'atelier en images | `src/content/site/atelier.json` | rubriques illustrées de la page L'atelier (titre, texte, photos) |
| Réglages | `src/content/site/settings.json` | coordonnées, identité légale, adresse Formspree, filtres des pièces |

Le champ « Notice à télécharger » d'un tour ou d'une pièce accepte un PDF (rangé dans
`public/notices/`) ou l'adresse d'une notice en ligne ; la notice des tours pointe vers le PDF du
dépôt `comuafr/Louise`, pour suivre ses mises à jour.

**Avis clients** (`/avis/`) : chaque avis est recopié tel qu'il a été écrit, sans les formules de
politesse ; la « phrase mise en avant » est reprise sur l'accueil et sur la fiche du produit
concerné. Ne publier un avis, et le nom affiché, qu'avec l'accord de son auteur. La loi demande
d'indiquer la date de publication et celle de l'achat à côté de chaque avis, et la note en bas de
page (`reviews.note` dans les traductions) doit rester vraie : pas de vérification par un tiers,
pas de contrepartie, classement du plus récent au plus ancien.

**Guides** (`/guides/`) : articles en français seulement, sans page anglaise (la mise en page ne leur
annonce donc aucune autre langue). Un guide ne recopie pas de prix : les produits liés affichent le
leur, et dans le texte ou un tableau on écrit un repère, `{prix:wheels/louise}` ou
`{prix:parts/girelle}`, remplacé à l'affichage par le prix du catalogue. Les chiffres d'autres marques
sont ceux publiés par le fabricant ou le vendeur, avec la date du relevé et la page en source. Aucune autre marque dans le titre ni le résumé (ils sont repris sur les fiches produit) ; le
texte peut en citer, factuellement. Les tableaux se saisissent en Markdown.

**Frais d'envoi des pièces** : grille par poids dans Réglages → Frais d'envoi des pièces ; elle est
affichée sur chaque fiche pièce et dans `llms.txt`. Les notes de livraison des tours et des pièces
sont dans « Accueil et textes communs ».

**IndexNow et dates du plan du site** : à chaque mise en ligne de production, une extension Netlify
(`plugins/indexnow/`, déclarée dans `netlify.toml`) repère les pages qui ont réellement changé. Elle
inscrit dans le plan du site la date de dernière modification de chaque page, que Google utilise
pour décider quoi revisiter, puis signale à Bing et aux autres moteurs participants les pages
ajoutées, modifiées ou supprimées. Pour cela, chaque mise en ligne publie `indexnow-pages.json`
(empreinte et date par page) et la suivante le compare au sien. En local, le plan du site n'a pas
de dates : c'est normal. La clé est publique par conception : c'est le
nom du fichier `public/<clé>.txt`. Un échec du signalement ne bloque jamais une mise en ligne ; le
résultat se lit dans le journal du déploiement Netlify et dans Bing Webmaster Tools → IndexNow.

**Une seule saisie pour les deux langues** : prix, photos, disponibilité, poids, compatibilité ne
sont que dans le fichier français (`fr/`). Le fichier anglais (`en/`) ne contient que des textes ;
un texte anglais manquant est remplacé par le français.

**Un prix n'est écrit qu'à un endroit** : la fiche du produit. Le comparatif, le « dès … € » de
l'accueil, les données structurées et `llms.txt` le lisent ; ne jamais recopier un prix dans un texte
(`npm run check` le signale).

**Photos** : envoyées dans `src/assets/uploads/` (converties en WebP par l'admin), puis déclinées en
AVIF/WebP aux bonnes tailles au build. Elles ont trois places :

- **fiche d'un tour ou d'une pièce** — champ Photos : la première est la photo principale, les
  suivantes forment une galerie à vignettes ;
- **page L'atelier** — rubrique « L'atelier en images » : chaque rubrique (usinage, montage…) affiche
  son texte et ses photos ; sans photo, elle reste un simple texte ;
- **accueil** — la première photo de chaque rubrique de l'atelier y est reprise (quatre au plus).

En aperçu local (`npm run dev`), un cadre en pointillés signale chaque emplacement encore vide ; il
n'apparaît jamais sur le site en ligne.

**Pièces détachées** : la page range les pièces par catégorie. Les catégories encore vides sont
annoncées « sur demande » en bas de page. Les filtres et la recherche sont masqués tant que le
catalogue est court : case « Afficher les filtres » dans Réglages → Catalogue.

**Tours** : la couleur et la personnalisation se règlent par téléphone (note modifiable dans
« Accueil et textes communs »). Le téléphone est donc obligatoire pour commander un tour.
Un tour personnalisé n'ouvre pas de droit de rétractation (art. L. 221-28, 3° du Code de la
consommation) : la fiche le rappelle en bas de page et le bon de commande le fait
reconnaître par une case à cocher, reprise dans l'e-mail reçu par l'atelier.
La durée de garantie (champ « Garantie (années) » du tour) s'affiche près du prix, dans la fiche
technique et le comparatif.

**Contrat de garantie commerciale** (`/garantie/`, rubrique Pages) : ses conditions se modifient
dans l'admin. L'encadré légal sur les garanties (annexe à l'article D. 211-2 du Code de la
consommation) est dans `src/components/GuaranteeNotice.astro`, hors de l'admin : il ne doit pas être
reformulé. Il s'affiche à la fin des CGV et du contrat.

**Après une commande** : la facture, son envoi et la liste des clients se gèrent dans Qonto (devis
puis facture) ; le site ne stocke aucune donnée de client. Livraison en France uniquement, pays
frontaliers sur demande : le bon de commande fixe le pays à « France ».

Pour établir le contrat d'un client : ouvrir `/garantie/#remplir` (à garder en favori), saisir le
client, le tour, le n° de facture et la date de livraison, puis « Imprimer ou enregistrer en PDF ».
Rien n'est enregistré ni transmis.

**Sécurité, à savoir :**

- L'e-mail d'une commande est rédigé par le navigateur de l'expéditeur : chiffrer la facture depuis
  le catalogue, jamais depuis l'e-mail, et ne pas suivre un lien reçu dans une commande.
- L'admin partage le domaine du site : son jeton GitHub est lisible par tout script qui s'y
  exécute. C'est pourquoi aucun script tiers n'est chargé sur les pages publiques.
- Jeton de l'admin : *fine-grained*, limité à ce dépôt, *Contents : Read and write* uniquement,
  avec une date d'expiration ; « Sign Out » en fin de session. Ne pas utiliser « Sign In with
  GitHub » (accès à tous les dépôts).
- Mesure d'audience : `public/js/umami.js` est une copie du script d'Umami. Pour la mettre à jour,
  télécharger `https://cloud.umami.is/script.js`, le relire, remplacer le fichier.
- `netlify.toml` porte une politique de sécurité pour `/admin/` en mode observation ; la passer en
  application après un essai complet de l'admin.

## Organisation du code

```
public/admin/            interface d'administration (index.html + config.yml)
public/_redirects        redirections 301 des anciennes adresses
src/content.config.ts    schémas du contenu
src/lib/catalog.ts       fusion champs partagés + textes traduits → getWheels(), getParts()
src/lib/options.ts       options proposées à la commande (ergots, striage…) et catégories de pièces
src/lib/site.ts          réglages, textes d'accueil, rubriques de l'atelier
src/lib/typography.js    espaces insécables de la typographie française, posées à l'affichage
src/i18n/                adresses traduites (routes.json) et textes d'interface (translations/)
src/pages/[...locale]/   un gabarit par page, pour le français (sans préfixe) et l'anglais (/en)
src/scripts/basket.ts    panier du bon de commande (localStorage)
src/layouts/BaseLayout.astro   en-tête HTML, SEO, politique de sécurité (CSP)
scripts/check-site.mjs   contrôles après build
scripts/parcours.mjs     parcours du site construit dans Chrome (`npm run parcours`) : commande, pièces, avis…
src/lib/assistants.ts    assistants IA dont les arrivées sont comptées (événement `visite-assistant`)
tasks/visibilite.md      point de départ et relevés mensuels de la visibilité (Google, assistants)
scripts/vitesse.mjs      temps de chargement des pages construites, connexion mobile lente simulée (`npm run vitesse`)
scripts/anciennes-adresses.txt   adresses de l'ancien site : chacune doit rester servie ou redirigée
public/images/products/  anciennes adresses d'images, conservées pour le référencement (ne rien y ajouter)
```

### Ajouter…

- **une pièce** : dans l'admin, rubrique Pièces détachées → Nouveau. Rien à coder.
- **une catégorie de pièce** : `src/lib/part-types.json` (l'ordre est celui de la page),
  `public/admin/config.yml` et `finder.types` dans les deux fichiers de traduction
  (`npm run check` vérifie que les trois listes concordent).
- **une option de commande** : `src/lib/options.ts`, `public/admin/config.yml` et `options.*` dans
  les traductions. Trois formes : choix obligatoire (bac acier ou plastique), case à cocher
  (option gratuite), champ libre (diamètre). Une clé `options.<id>.help` ajoute une précision
  sous la case à cocher (perçage : entraxe et têtes de vis par défaut). Une case peut aussi réduire
  le prix (`discount`) et écarter d'autres options (`excludes`) : c'est le cas du tour livré sans
  girelle, dont la remise se règle dans Réglages → Commandes.
- **la marque et l'origine d'une pièce** : champs « Marque du fabricant » et « Fabriquée par COMUA à
  l'atelier » de la fiche. Sans l'un ni l'autre, la fiche n'affirme rien aux moteurs de recherche.
- **un profil en ligne** (LinkedIn, YouTube…) : Réglages → Coordonnées → Profils en ligne ; il
  apparaît en pied de page et dans les données lues par les moteurs.
- **une page ou une adresse** : `src/i18n/routes.json` ; si une adresse change, ajouter l'ancienne
  dans `public/_redirects`.

### Mettre à jour l'admin (Sveltia CMS)

La version est épinglée dans `public/admin/index.html` avec son empreinte, car ce script reçoit un
jeton capable d'écrire dans le dépôt. Pour passer à la version `X.Y.Z` :

```bash
curl -sL https://unpkg.com/@sveltia/cms@X.Y.Z/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A
```

puis remplacer le numéro de version et la valeur `integrity="sha384-…"`.

## Mise en ligne

Netlify construit la branche `main` (`netlify.toml`). Les en-têtes de sécurité y sont définis ; la
CSP du site est dans `BaseLayout.astro` pour ne pas s'appliquer à `/admin`.
