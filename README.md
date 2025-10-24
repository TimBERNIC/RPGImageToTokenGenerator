# Générateur de Tokens JDR

Une application web moderne et optimisée pour créer des tokens circulaires personnalisés pour vos jeux de rôle (JDR). Transformez vos images en tokens de 200x200px avec des bordures colorées, des effets visuels et des icônes décoratives positionnables.

**Thème Donjon & Dragons** avec dé à 20 faces (d20) et palette de couleurs fantasy.

## Fonctionnalités

- **Upload d'images** : Glissez-déposez ou sélectionnez vos images
- **Galerie interactive** : Visualisez toutes vos images dans une galerie responsive
- **Création de tokens** : Transformez vos images en tokens circulaires
- **Recadrage interactif** :
  - Déplacez l'image à la souris pour ajuster le cadrage
  - Zoomez avec la molette de la souris (0.5x à 3x)
  - Bouton de réinitialisation pour revenir au cadrage par défaut
- **Personnalisation complète** :
  - 10 couleurs de bordure thème D&D (rouge sang, or, argent, émeraude, saphir, violet mystique, rouge dragon, noir, bronze, bleu nuit)
  - Sélecteur de couleur personnalisé
  - 3 épaisseurs de bordure (fine: 5px, moyenne: 10px, épaisse: 15px)
  - Effets visuels (ombre portée, effet lumineux)
  - 11 icônes décoratives Font Awesome (épée, bouclier, cœur, étoile, crâne, baguette, dragon, feu, éclair, couronne, gemme)
  - **Positionnement libre des icônes** : glissez-déposez l'icône n'importe où dans le token
- **Prévisualisation en temps réel** : Voyez toutes les modifications instantanément
- **Export PNG** : Téléchargez vos tokens au format PNG 200x200px avec fond transparent

## Technologies utilisées

- **Vite** : Build tool moderne et rapide
- **Vanilla JavaScript (ES6+)** : Architecture modulaire orientée objet sans dépendances
- **Canvas API** : Manipulation d'images avec optimisations de performance
- **Font Awesome 6** : Icônes décoratives de qualité professionnelle
- **CSS3** : Animations fluides et effets visuels modernes

## Optimisations de performance

L'application a été entièrement refactorisée pour offrir des performances maximales :

- **Event Delegation** : Utilisation d'event delegation pour réduire le nombre d'event listeners
- **requestAnimationFrame** : Rendu optimisé du canvas avec throttling à 60fps
- **Cache des éléments DOM** : Tous les éléments DOM sont mis en cache pour éviter les recherches répétées
- **Mise en cache des icônes** : Les icônes Font Awesome sont pré-rendues en canvas et mises en cache
- **DocumentFragment** : Utilisation de fragments pour optimiser les mises à jour du DOM
- **Lazy Loading** : Chargement paresseux des images de la galerie
- **Gestion de la mémoire** : Nettoyage automatique des event listeners et ressources
- **Promise.all** : Chargement parallèle des images pour améliorer la réactivité
- **Context 2D optimisé** : Configuration du contexte canvas pour de meilleures performances

## Installation

```bash
# Cloner le projet
cd token-generator

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## Utilisation

1. **Ajouter des images** :
   - Glissez-déposez vos images dans la zone prévue
   - Ou cliquez sur la zone pour sélectionner des fichiers

2. **Créer un token** :
   - Cliquez sur n'importe quelle image de la galerie
   - Une fenêtre modale s'ouvre avec l'aperçu du token

3. **Recadrer et ajuster** :
   - Glissez l'image avec la souris pour la repositionner
   - Utilisez la molette pour zoomer/dézoomer (0.5x à 3x)
   - Cliquez sur "Réinitialiser" pour revenir au cadrage par défaut

4. **Personnaliser** :
   - Choisissez une couleur de bordure parmi les 10 couleurs D&D ou utilisez le sélecteur personnalisé
   - Sélectionnez l'épaisseur de bordure (fine, moyenne, épaisse)
   - Activez/désactivez les effets (ombre portée, effet lumineux)
   - Ajoutez une icône décorative (optionnel)
   - **Déplacez l'icône** : une fois l'icône ajoutée, glissez-la à la position souhaitée dans le token

5. **Télécharger** :
   - Cliquez sur "Télécharger Token"
   - Le fichier PNG est automatiquement téléchargé

## Structure du projet

```
token-generator/
├── index.html           # Structure HTML principale
├── src/
│   ├── main.js         # Logique de l'application
│   ├── style.css       # Styles CSS
│   └── tokenGenerator.js  # Module de génération de tokens
├── package.json
└── README.md
```

## Build pour la production

```bash
npm run build
```

Les fichiers optimisés seront générés dans le dossier `dist/`.

## Déploiement

Pour déployer l'application :

```bash
npm run preview
```

Ou déployez le contenu du dossier `dist/` sur votre hébergeur préféré (Netlify, Vercel, GitHub Pages, etc.).

## Architecture du code

L'application suit une architecture orientée objet moderne et maintenable :

### TokenGenerator (src/tokenGenerator.js)
Classe responsable de la génération et manipulation des tokens :
- Gestion du canvas avec optimisations de performance
- Système de drag & drop pour l'image et les icônes
- Rendu optimisé avec requestAnimationFrame
- Cache des icônes pour éviter les re-rendus
- Méthodes de nettoyage pour éviter les fuites mémoire

### TokenGeneratorApp (src/main.js)
Classe principale de l'application :
- Gestion de l'état global
- Event delegation pour tous les contrôles
- Cache des éléments DOM
- Gestion du cycle de vie des composants
- Validation et sécurité (XSS protection)

## Fonctionnalités futures possibles

- Sauvegarde des tokens dans le localStorage
- Export en masse de plusieurs tokens
- Templates de décoration prédéfinis
- Ajout de texte personnalisé sur les tokens
- Plus d'effets visuels (dégradés, motifs, textures)
- Historique des modifications (undo/redo)
- Partage de tokens via URL

## Licence

Libre d'utilisation pour vos projets personnels et commerciaux.
