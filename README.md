# Score App

Application mobile de scores sportifs et esport construite avec **Expo** et **React Native** (TypeScript).

## Fonctionnalités

- **Accueil** — deux modes : *Découverte* (tous les sports) et *Pour vous* (filtré par favoris)
- **Favoris** — suivi des équipes, compétitions, sports et joueurs ; marque-pages de matchs pour le calendrier
- **Recherche** — recherche unifiée parmi tous les sports, compétitions, équipes et joueurs
- **Calendrier** — vues Jour / Semaine / Mois avec navigation par glissement ; n'affiche que les matchs bookmarkés
- **Détail match** — statistiques générées par sport (football, basketball, esport…)
- **Thème** — dark / light + couleur d'accent personnalisable par sport

## Captures d'écran

| Accueil — Découverte | Pour vous | Favoris | Gérer les favoris |
|---|---|---|---|
| ![](screenshots/01-home-decouverte.png) | ![](screenshots/09-home-pourvous-with-fav.png) | ![](screenshots/07-favorites-with-data.png) | ![](screenshots/05-manage-with-selections.png) |

| Recherche | Calendrier |
|---|---|
| ![](screenshots/10-search.png) | ![](screenshots/11-calendar.png) |

## Stack technique

| Couche | Technologie |
|---|---|
| Framework | Expo ~56 / React Native 0.85 |
| Langage | TypeScript ~6 |
| Navigation | React Navigation 7 (stack natif + onglets) |
| Persistance | AsyncStorage |
| Icônes | `@expo/vector-icons` (Ionicons) |

## Démarrage

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npx expo start

# Cibler une plateforme spécifique
npx expo start --android
npx expo start --ios
npx expo start --web
```

Scannez le QR code avec **Expo Go** (iOS / Android) pour tester sur votre appareil.

> **Note :** toujours utiliser `npx expo install` plutôt que `npm install` pour les modules natifs.

## Vérification des types

```bash
npx tsc --noEmit
```

## Structure du projet

```
src/
├── context/        # ThemeContext (dark/light + sportColors) · FavoritesContext
├── data/           # mockData.ts — source unique de vérité (SPORTS, COMPETITIONS, TEAMS, PLAYERS, MATCHES)
├── navigation/     # AppNavigator (RootStack + MainTabs)
├── screens/        # Un fichier par écran + colors.ts (palettes DARK/LIGHT)
├── components/     # MatchCard · FilterChips
├── types/          # index.ts — tous les types et paramètres de navigation
└── utils/          # sports.ts · storage.ts (scaffolding futur)
```

## Données

Toutes les données sont statiques (`src/data/mockData.ts`). Il n'y a pas de couche réseau. Pour brancher une vraie API, remplacer les exports de ce fichier — tous les écrans importent directement depuis lui.

## Licence

MIT
