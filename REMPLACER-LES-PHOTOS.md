# Remplacer les photographies — Le petit Marius

Le site a été prévu pour que les photographies puissent être remplacées **sans modifier `index.html`, `styles.css` ou `script.js`**.

## 1. Le principe

Toutes les références d'images sont centralisées dans un seul fichier :

`images/manifest.json`

Chaque emplacement du site pointe vers un nom de fichier fixe dans `images/`. Lorsque la photographie correspondante est absente, le site affiche un cadre graphique temporaire portant la mention « photo à ajouter ». Il ne s'agit pas d'une photo de la propriété.

Pour remplacer un emplacement :

1. Préparer la nouvelle photo.
2. La nommer exactement comme le fichier attendu dans le tableau ci-dessous.
3. La déposer dans le dossier `images/`.
4. Envoyer le fichier sur l'hébergement en remplaçant l'ancien, le cas échéant.
5. Actualiser le site. Si l'ancienne image reste affichée, effectuer un rechargement forcé ou purger le cache de l'hébergeur/CDN.

Aucun changement de code n'est requis.

## 2. Les dix emplacements prévus

| Nom de fichier | Où apparaît la photo ? | Cadrage conseillé |
|---|---|---|
| `hero.jpg` | Grande image du premier écran | Paysage, sujet lisible au centre ou à droite, haute définition |
| `exterieur.jpg` | Présentation de la maison et des extérieurs | Paysage ou portrait large, vue d'ensemble |
| `interieur.jpg` | Présentation de l'intérieur | Paysage |
| `cuisine.jpg` | Détail de la cuisine | Paysage ou carré |
| `espace-nuit.jpg` | Espace nuit et couchage | Portrait ou paysage |
| `salle-de-bain.jpg` | Bandeau salle de bain | Paysage |
| `galerie-01.jpg` | Première photo de la galerie | Portrait ou carré de préférence |
| `galerie-02.jpg` | Deuxième photo de la galerie | Portrait ou carré de préférence |
| `galerie-03.jpg` | Troisième photo de la galerie | Portrait ou carré de préférence |
| `galerie-04.jpg` | Quatrième photo de la galerie | Portrait ou carré de préférence |

Les photos sont recadrées automatiquement selon le cadre. Pour éviter qu'un sujet important soit coupé sur mobile, privilégier une composition avec un peu d'espace autour du sujet.

## 3. Formats et qualité recommandés

- Format : JPEG (`.jpg`) pour les photographies.
- Profil colorimétrique : sRGB.
- Hero : largeur conseillée de 1 800 à 2 400 pixels ; viser un fichier optimisé d'environ 300 à 600 Ko.
- Autres photos : largeur conseillée de 1 200 à 1 800 pixels ; viser environ 150 à 350 Ko par photo.
- Éviter les fichiers originaux de plusieurs dizaines de mégaoctets.
- Ne pas renommer un fichier en `.jpg` si son contenu est en réalité un PNG ou un autre format : exporter réellement la photo en JPEG.

Ces tailles sont des objectifs de préparation, pas des limites techniques strictes.

## 4. Ajouter des photos supplémentaires à la galerie

La galerie est extensible depuis le même registre.

1. Ajouter le fichier dans `images/`, par exemple `galerie-05.jpg`.
2. Dans `images/manifest.json`, ajouter une entrée dans `slots` :

```json
"galerie-05": {
  "src": "images/galerie-05.jpg",
  "alt": "Photographie du petit Marius — vue 5",
  "title": "Le jardin au fil de la journée",
  "placeholder": "Ajouter une cinquième photographie à la galerie"
}
```

3. Ajouter la clé à la fin de la liste `gallery` :

```json
"gallery": ["galerie-01", "galerie-02", "galerie-03", "galerie-04", "galerie-05"]
```

Les deux opérations s'effectuent dans `manifest.json` uniquement. Il ne faut pas oublier la virgule entre les éléments JSON. Le champ `alt` doit décrire ce que montre vraiment la photo, sans inventer d'équipement ou de prestation.

## 5. Bien choisir les photos

Pour préserver l'identité visuelle du site :

- utiliser des photos réelles du logement, prises avec l'accord du propriétaire ;
- conserver une lumière naturelle et des couleurs fidèles ;
- montrer les espaces tels qu'ils sont réellement ;
- éviter les filtres très saturés, les retouches qui changent l'apparence du lieu ou les perspectives artificiellement élargies ;
- ne pas utiliser une photo d'un autre hébergement pour illustrer le petit Marius.

Les illustrations graphiques du guide touristique sont volontairement distinctes des photographies du mas.

## 6. Cache après remplacement

Un hébergeur ou le navigateur peut conserver temporairement l'ancienne image, même si le fichier a été remplacé par le nouveau. Dans ce cas :

- recharger la page en vidant le cache du navigateur ;
- vérifier que le fichier envoyé porte exactement le nom attendu ;
- si le site utilise un CDN, purger le cache du fichier image ou définir une politique de cache adaptée aux photos.

Il n'est pas nécessaire de modifier le code du site pour résoudre un simple problème de cache.
