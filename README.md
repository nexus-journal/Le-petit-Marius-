# Le petit Marius — site vitrine

Site statique éditorial pour présenter la petite maison indépendante Le petit Marius, située à la campagne près de Fayence (Var), et orienter les visiteurs vers l’annonce Airbnb officielle.

## Contenu

- `index.html` : contenu, sections, SEO et données structurées limitées aux informations publiées.
- `styles.css` : design responsive, galerie, carte et interactions visuelles.
- `script.js` : menu mobile, galerie photo, carte interactive, filtres, sélections locales et suggestions d’escapades.
- Les trois vraies photos (`hero.jpg`, `exterieur.jpg`, `interieur.jpg`) et `manifest.json` sont à la racine du site.
- `sitemap.xml` et `robots.txt` : configurés pour le déploiement GitHub Pages.

## Photos intégrées

- `images/hero.jpg` : terrasse, jardin et collines.
- `images/exterieur.jpg` : petit mas en pierre et jardin.
- `images/interieur.jpg` : studio avec cuisine, coin repas, canapé et lit.

Pour remplacer une photo, remplacer son fichier dans `images/` en conservant exactement le même nom. Voir `REMPLACER-LES-PHOTOS.md`.

## Carte interactive

La carte utilise Leaflet et les tuiles OpenStreetMap. Elle propose une liste de lieux documentés par l’Office de tourisme du Pays de Fayence : villages, lac de Saint-Cassien, Pont des Tuves et Gorges du Blavet. Les filtres, la recherche, les itinéraires vers Google Maps et les favoris fonctionnent côté navigateur. Les favoris sont conservés localement sur l’appareil avec `localStorage` ; aucune donnée de sélection n’est envoyée au site.

La carte ne montre pas la position exacte du logement. L’annonce Airbnb indique que l’adresse exacte est communiquée après réservation. Les marqueurs représentent des centres de villages, points d’accueil ou départs de sentiers publics, pas des distances mesurées depuis la maison.

La carte a besoin d’une connexion internet pour charger Leaflet et les fonds de carte OpenStreetMap. Si elle ne charge pas, la liste des lieux et les liens vers leurs fiches et itinéraires restent accessibles.

## Réservation

Tous les boutons de réservation renvoient vers l’annonce officielle :
https://www.airbnb.fr/rooms/1191285205798971214

Les tarifs, disponibilités et conditions du séjour ne sont pas simulés sur le site.

## Déploiement GitHub Pages

Le site est préparé pour cette URL :
https://nexus-journal.github.io/Le-petit-Marius-/

Dans GitHub : **Settings → Pages → Deploy from a branch → `main` → `/ (root)`**. Le contenu de ce dossier doit être placé à la racine du dépôt (le fichier `index.html` doit donc être au premier niveau, pas dans un sous-dossier).

Le sitemap et `robots.txt` utilisent cette URL publique. Après déploiement, ajouter l’adresse dans Google Search Console et envoyer `/sitemap.xml` pour demander l’exploration du site. La demande d’indexation ne garantit pas une position donnée dans les résultats.

## Référencement

- Title et meta description orientés sur le nom du logement, Fayence et la location pour deux.
- URL canonique et balises Open Graph/Twitter sur l’URL GitHub Pages.
- Sitemap XML et `robots.txt` configurés.
- Données structurées `LodgingBusiness` sans adresse privée, coordonnées GPS de la maison, tarif ou avis inventés.
- Aucun balisage `VacationRental` riche non éligible ni fausse disponibilité.

## Sources utiles pour le guide local

- Office de tourisme du Pays de Fayence : https://www.paysdefayence.com/
- Lac de Saint-Cassien : https://www.paysdefayence.com/le-pays-de-fayence/tous-nos-incontournables/lac-de-saint-cassien/
- Villages perchés : https://www.paysdefayence.com/profiter-sur-place/circuit-des-villages-perches/
- Marché de Fayence : https://www.paysdefayence.com/evenements/marche-de-fayence/
- Promenade du Pont des Tuves : https://www.paysdefayence.com/itineraires/randonnee-le-pont-des-tuves/
- Gorges du Blavet : https://www.paysdefayence.com/itineraires/randonnee-les-gorges-du-blavet/

## Vérifications avant publication

- Les photos sont présentes et le manifeste JSON est valide.
- Les fichiers du site sont servis à la racine du dépôt.
- La carte a besoin de l’accès internet aux domaines `unpkg.com` et `tile.openstreetmap.org`.
- Les ouvertures, activités saisonnières et conditions des sentiers doivent être vérifiées sur les liens officiels avant le départ.
