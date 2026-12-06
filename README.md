# Le petit Marius — site officiel indépendant

Site vitrine statique, en français, conçu pour présenter le petit mas indépendant situé près de Fayence et orienter les visiteurs vers l'annonce Airbnb officielle.

## Contenu du projet

```text
petit-marius/
├── index.html
├── styles.css
├── script.js
├── sitemap.xml
├── robots.txt
├── README.md
├── REMPLACER-LES-PHOTOS.md
└── images/
    └── manifest.json
```

Les fichiers `hero.jpg`, `exterieur.jpg`, `interieur.jpg`, `cuisine.jpg`, `espace-nuit.jpg`, `salle-de-bain.jpg` et `galerie-01.jpg` à `galerie-04.jpg` sont les emplacements attendus. Les photographies ne sont pas incluses à ce stade : le site affiche à leur place des cadres graphiques explicitement signalés comme temporaires. Il n'y a donc aucune photo générique ou image IA présentée comme une vue du logement.

## Prévisualiser le site

Le site utilise `fetch()` pour lire `images/manifest.json`. Il doit être ouvert depuis un serveur HTTP, pas directement en double-cliquant sur `index.html` (certains navigateurs bloquent la lecture du fichier JSON en `file://`).

Avec Python installé :

```bash
cd petit-marius
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000` dans le navigateur.

Une autre possibilité consiste à utiliser l'aperçu d'un hébergeur statique ou de VS Code avec une extension de serveur local.

## Mise en ligne

Le projet ne nécessite ni base de données, ni serveur applicatif, ni compilation, ni dépendance externe. Il peut être déployé sur GitHub Pages, Netlify, Cloudflare Pages ou un hébergement web statique classique.

1. Envoyer **tout le contenu** du dossier à la racine du site, en conservant le dossier `images/`.
2. Remplacer `www.votre-domaine.fr` par le domaine réel dans `sitemap.xml` et `robots.txt`.
3. Après avoir choisi le domaine, ajouter dans `<head>` de `index.html` une URL canonique absolue (`<link rel="canonical" href="https://DOMAINE-REEL/">`) et une image Open Graph absolue (`og:image`) pointant vers une vraie photographie du logement.
4. Vérifier le site en HTTPS, sur mobile et sur ordinateur.
5. Déclarer le domaine dans Google Search Console, puis envoyer `https://DOMAINE-REEL/sitemap.xml`.

**Important :** l'adresse exacte du logement n'étant pas publiée, elle n'est pas ajoutée au site ni aux données structurées. Le balisage localise l'hébergement à Fayence, sans dévoiler d'adresse privée.

## Photographies

Le registre central se trouve dans `images/manifest.json`. Les fichiers sont chargés à partir de ce registre. Pour remplacer une photo, il suffit d'envoyer le nouveau fichier dans `images/` avec exactement le même nom. Aucun changement de HTML, CSS ou JavaScript n'est nécessaire.

Consulter `REMPLACER-LES-PHOTOS.md` pour les formats conseillés, les noms de fichiers, la galerie et les détails de cache.

## Architecture et interactions

- Site éditorial en une page, avec navigation par ancres : maison, esprit du lieu, alentours, carnet de séjour et réservation.
- Navigation mobile repliable et bouton Airbnb permanent sur petit écran.
- Galerie construite depuis `images/manifest.json`, avec ouverture en grand format, boutons précédent/suivant et navigation clavier (flèches, Échap).
- Cadres temporaires automatiques lorsqu'une photographie attendue n'est pas encore présente.
- Effets d'apparition discrets, désactivés pour les utilisateurs ayant demandé une réduction des animations.
- FAQ native avec éléments `<details>`.
- Aucun formulaire de réservation, calendrier inventé, compte, panier ou collecte de données.
- Les boutons de réservation renvoient tous à l'annonce officielle : https://www.airbnb.fr/rooms/1191285205798971214

## Référencement : étude préliminaire

### Intention de recherche et mots-clés

| Priorité | Expression cible | Intention | Traitement dans le site |
|---|---|---|---|
| Principale | location de vacances à Fayence | Transactionnelle locale | Title, description, introduction et destination |
| Haute | location pour 2 personnes à Fayence | Transactionnelle / couple | H1 éditorial, capacité et réservation |
| Haute | mas provençal dans le Var | Découverte commerciale | Présentation du type de logement et de sa localisation |
| Moyenne | séjour nature en Provence | Inspiration / destination | Section Pays de Fayence et nature |
| Moyenne | hébergement Pays de Fayence | Commerciale géographique | Section villages et guide local |
| Longue traîne | petit mas indépendant près de Fayence | Recherche ciblée | Description unique du logement |

Ces expressions sont une hiérarchie éditoriale qualitative basée sur la pertinence pour le logement et les résultats de recherche examinés. **Aucun volume mensuel, coût par clic ou niveau de difficulté n'est revendiqué** : ils devront être vérifiés dans Google Keyword Planner, Search Console après indexation ou un outil SEO sous licence.

### Concurrence observée

Les résultats examinés le 6 décembre 2026 font apparaître plusieurs types d'acteurs :

- **Catalogues de locations** : Sunlocation affiche 24 hébergements à Fayence dans sa page de destination, avec des offres allant du studio de deux personnes aux maisons plus grandes.
- **Plateformes de réservation** : Airbnb et Booking présentent plusieurs catégories d'hébergements à l'échelle de Fayence et du Pays de Fayence.
- **Résidences touristiques** : le Domaine de Fayence constitue un exemple d'offre plus large, avec plusieurs types de logements et une logique de résidence de vacances.

La différence éditoriale à défendre est une présentation directe et cohérente d'une seule adresse : petit mas indépendant, capacité de deux voyageurs, jardin annoncé, cadre calme et découverte du Pays de Fayence. Les catalogues disposent d'un avantage de volume et les plateformes affichent les prix et les disponibilités ; le site indépendant doit surtout améliorer la confiance, la compréhension du lieu et l'envie de consulter l'annonce officielle. Il ne prétend pas disposer d'un prix inférieur, d'une meilleure disponibilité ou d'une prestation non confirmée.

Pages consultées pour cette première comparaison :

- https://www.sunlocation.com/location-vacances/fayence
- https://www.booking.com/hotel/fr/lagrange-prestige-la-bastide-des-claux.fr.html
- https://www.airbnb.fr/rooms/1191285205798971214

### Mise en œuvre SEO

- Un `<title>` et une meta description rédigés pour la page.
- Un seul H1, puis des H2 et H3 hiérarchisés.
- Sections sémantiques, liens internes, liens externes explicites et textes alternatifs dans le registre photo.
- Données structurées `LodgingBusiness` limitées aux informations disponibles et confirmées. Pas de note, de nombre d'avis, de tarifs ou d'adresse inventés.
- Le balisage enrichi Google `VacationRental` n'est volontairement pas déclaré : Google réserve cette fonctionnalité aux sites remplissant des conditions spécifiques, dont l'accès à Hotel Center, une adresse complète, des coordonnées GPS précises et au moins huit vraies photos du logement. L'adresse exacte et les photos définitives ne sont pas encore disponibles.
- Open Graph de base. Ajouter l'URL absolue d'une photo réelle lorsque le domaine et les photos définitives seront connus.
- `sitemap.xml` et `robots.txt` fournis avec un domaine de remplacement clairement signalé.
- Pas de balise canonical fictive : elle doit pointer vers le vrai domaine lors de la mise en ligne.
- Documentation Google sur le format `VacationRental` : https://developers.google.com/search/docs/appearance/structured-data/vacation-rental

### Suivi après publication

1. Déclarer et faire vérifier la propriété du domaine dans Google Search Console.
2. Envoyer le sitemap XML et contrôler l'indexation de l'URL d'accueil.
3. Mesurer les requêtes réellement génératrices d'impressions dans Search Console après une période suffisante.
4. Réviser title, description et textes selon les données réelles, sans répéter artificiellement les mots-clés.
5. Contrôler les Core Web Vitals sur les vrais appareils et après intégration des photographies définitives.

## Faits retenus et limites éditoriales

L'annonce Airbnb consultée indique : logement entier, deux voyageurs, studio, un lit queen size, une salle de bain, cuisine, stationnement gratuit sur place, télévision, borne de recharge électrique et climatisation centrale. Elle met également en avant un jardin privé avec assises, chaises longues et barbecue. La description situe le mas à la campagne près de Fayence et évoque environ 30 minutes en voiture des plages et 45 minutes de la montagne. Ces deux derniers temps sont repris comme estimations de l'annonce, pas comme garanties.

Le guide local utilise les informations de l'Office de tourisme intercommunal du Pays de Fayence :

- Lac de Saint-Cassien : https://www.paysdefayence.com/le-pays-de-fayence/tous-nos-incontournables/lac-de-saint-cassien/
- Villages perchés : https://www.paysdefayence.com/profiter-sur-place/circuit-des-villages-perches/
- Marché de Fayence : https://www.paysdefayence.com/evenements/marche-de-fayence/
- Randonnées du Pays de Fayence : https://www.paysdefayence.com/profiter-sur-place/en-randonnee/les-randonnees-en-pays-de-fayence/
- Circuit patrimoine de Fayence : https://provence-alpes-cotedazur.com/que-faire/itineraires-randonnee/circuit-patrimoine-de-fayence-fayence-fr-4346408/

Un repère de trajet vers le lac peut varier selon le point exact de départ et la rive choisie. Le chiffre d'environ 17 km de route vu dans un calculateur concerne un trajet depuis le centre de Fayence et ne doit pas être interprété comme une distance depuis la propriété.

## Contrôles effectués et contrôles à refaire

Avant livraison, les contrôles suivants ont été effectués : syntaxe JavaScript (`node --check`), parsing HTML, unicité des identifiants, cohérence des ancres, sécurité des liens externes ouverts dans un nouvel onglet, validité JSON du registre photo, validité XML du sitemap et présence des fichiers requis. Un test automatisé Chromium a également vérifié la page à 14 largeurs d'écran de 320 à 1 920 px, l'absence de débordement horizontal, le menu mobile et les commandes de galerie/visionneuse. Des images SVG synthétiques ont servi uniquement de fixtures de test navigateur ; elles ne sont pas incluses dans le site livré.

Un audit Lighthouse avec URL publique, les Core Web Vitals réels et une vérification finale du rendu après intégration des photographies définitives restent à effectuer après mise en ligne. Ces résultats dépendent notamment du poids des photos et de l'hébergement choisi.
