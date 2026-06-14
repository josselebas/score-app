# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important

**Expo API has changed significantly.** Always read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any Expo or React Native code. Do not rely on training data for Expo/RN APIs.

## Commands

```bash
# Start dev server (scan QR code with Expo Go on phone)
npx expo start

# Target a specific platform
npx expo start --android
npx expo start --ios
npx expo start --web

# Install a new package (always use expo install, not npm install, for native modules)
npx expo install <package-name>

# Type-check without emitting
npx tsc --noEmit
```

There are no tests or a linter configured in this project.

## Architecture

### Provider hierarchy (`App.tsx`)
```
ThemeProvider  →  FavoritesProvider  →  AppNavigator
```
Both contexts persist their state to AsyncStorage and rehydrate on mount.

### Navigation (`src/navigation/AppNavigator.tsx`)
A **Root Stack** wraps a **Bottom Tab** navigator:

```
RootStack (NativeStack)
  ├── MainTabs (BottomTab)
  │     ├── Home
  │     ├── Favorites
  │     ├── Search
  │     └── Calendar
  ├── Settings         (modal, slide_from_bottom)
  ├── ManageFavorites  (modal, slide_from_bottom)
  ├── MatchDetail      (slide_from_right)
  └── EntityDetail     (slide_from_right — placeholder, currently renders HomeScreen)
```
Navigation types are in `src/types/index.ts` (`RootStackParamList`, `RootTabParamList`).

### Theme system (`src/context/ThemeContext.tsx`)
- `DARK_COLORS` / `LIGHT_COLORS` are defined in `src/screens/colors.ts` (same shape, `ColorScheme` type).
- `useColors()` returns the active color scheme. `useTheme()` also exposes `sportColors` (per-sport color overrides) and `setSportColor`.
- **Every screen/component that uses colors** must follow the `makeStyles(c: ColorScheme)` + `useMemo(() => makeStyles(colors), [colors])` pattern — never import `COLORS` directly.
- `sportColors` is a `Record<string, string>` mapping `sportId → hex`. It is persisted in AsyncStorage under `@scoreapp:theme` alongside `isDark`. Default values come from `SPORTS[i].color`; user overrides are set via `SPORT_COLOR_PRESETS` in the settings screen.
- **Sport color consistency rule**: any component that displays a sport-specific accent (border, dot, chip) must read the color from `sportColors[sportId]`, never from `sport.color` or hardcoded values. This ensures settings changes propagate everywhere.

### Favorites (`src/context/FavoritesContext.tsx`)
Stores five lists: `teamIds`, `competitionIds`, `sportIds`, `playerIds`, `highlightedMatchIds` (calendar bookmarks). All persisted under `@scoreapp:favorites`. Use `useFavorites()` to read/toggle any list. `hasAnyFavorite` is a convenience boolean (true if any of the four entity lists is non-empty).

### Data layer (`src/data/mockData.ts`)
All data is static mock data — `SPORTS`, `COMPETITIONS`, `TEAMS`, `PLAYERS`, `MATCHES`. There is no network layer. When adding a real API, replace the exports from this file; all screens import directly from it.

`Match.status` is `'live' | 'upcoming' | 'finished'`. Live matches carry a `liveInfo` string (e.g. `"45'"`, `"Q3 4:12"`, `"Jeu 2"`). Scores are `undefined` for upcoming matches.

### Shared components

**`MatchCard`** (`src/components/MatchCard.tsx`)
- Renders a match in `compact` (horizontal scroll) or full (list) mode.
- Pressing navigates to `MatchDetail`. Bookmark icon toggles `highlightedMatchIds`.
- Uses `useTheme()` (not `useColors()`) to access both `colors` and `sportColors`.
- Left border (full mode) and top border (compact mode) use `sportColors[match.sportId]` so they always reflect the user's sport color settings. The competition badge keeps its own `match.competitionColor`.
- Must always be rendered inside the Navigator (uses `useNavigation` internally).

**`FilterChips`** (`src/components/FilterChips.tsx`)
- Horizontal scroll of filter pills with a **fixed height of 54px** (`style={{ height: 54, flexShrink: 0, flexGrow: 0 }}`). This prevents the row from expanding or collapsing based on surrounding content.
- The `color` prop on each chip sets the active background.
- Both selected and unselected text use `fontWeight: '700'` to prevent layout shift on selection.

### Per-screen notes

**HomeScreen** (`src/screens/HomeScreen.tsx`)
- Two modes toggled via a pill selector: "Pour vous" and "Découverte".
- **Filter chips are mode-specific**: in "Découverte" they show all sports (with `sportColors`); in "Pour vous" they are built dynamically from the user's favorites:
  - Sports deduced from ALL favorite types (a favorited team/player/competition implies its sport).
  - Favorited competitions, teams, and players each get their own chip.
  - Chip IDs are prefixed: `sport:football`, `comp:ucl`, `team:psg`, `player:mbappe`.
  - If a favorite is removed, its chip disappears and the filter resets to `'all'`.
- **"Pour vous" layout**: a `FlatList` with flat items (section headers interleaved with match cards). `getItemLayout` is pre-computed (`HEADER_H = 42`, `CARD_H = 102`) so `scrollToIndex` works reliably. On entering "Pour vous" mode, the list scrolls to today's section header.
- **"Pour vous" match scope**: includes matches linked to favorited teams, competitions, sports, AND player team memberships (a favorited player brings their team's matches).
- **"Découverte" layout**: standard `ScrollView` with sections (En direct → À ne pas rater → Résultats récents).

**FavoritesScreen** (`src/screens/FavoritesScreen.tsx`)
- Collapsible `FavGroup` panels per entity type (Équipes / Compétitions / Sports & Esport / Joueurs) at the top.
- Below: `SectionList` with matches grouped by date via `groupByDate()`, filtered by status chip.
- Match scope: teams, competitions, and sports from favorites (player team membership is NOT currently used here).

**SearchScreen** (`src/screens/SearchScreen.tsx`)
- `CollapsibleSection` components with `LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)`.
- `UIManager.setLayoutAnimationEnabledExperimental(true)` is called at module level for Android.
- Star icon on each result toggles the corresponding favorite directly.

**CalendarScreen** (`src/screens/CalendarScreen.tsx`)
- **Only shows bookmarked matches** (`highlightedMatchIds`). Calendar dots and the match list both reflect only matches the user has bookmarked with the 🔖 icon.
- View modes: Day (J) / Week (S) / Month (M). The shared `dayLabelsRow` (L M M J V S D) renders once above both the month grid and the week row — week cells do NOT repeat the day labels inside them.
- **Month grid**: built as rows of 7 with `flex: 1` per cell (not `flexWrap + %width`, which caused the Sunday column to overflow on some screen sizes).
- **Week/Day navigation**: `PanResponder` + `Animated.Value` for smooth slide transition. On swipe release (|dx| > 60), the list animates out (180ms), the day updates, then the new list animates in from the opposite side. A `changeDayRef` keeps the state-update function fresh to avoid stale closures inside the `useRef`-created PanResponder.
- **Month/Year sync**: a `useEffect([selectedDay, viewMode])` keeps `month`/`year` state in sync with `selectedDay` in day and week modes. In month mode, the calendar navigates independently.
- Sport filter chips use `sportColors` via `useTheme()`.

**MatchDetailScreen** (`src/screens/MatchDetailScreen.tsx`)
- Stats are generated deterministically from the match ID using `seededRng()`, so the same match always shows the same fake stats.
- Stats are sport-specific: football (possession/shots/corners), basketball (quarters + FG%/rebounds), lol (kills/gold/towers), cs2/valorant (rating/headshots), tennis (aces/service%).
- "Ajouter au calendrier" button calls `toggleHighlightMatch`.

**SettingsScreen** (`src/screens/SettingsScreen.tsx`)
- Dark/Light theme toggle (persisted via `ThemeContext`).
- Per-sport color picker: 6 preset hex colors per sport (`SPORT_COLOR_PRESETS` in `ThemeContext`). Selecting a preset calls `setSportColor(sportId, color)` which persists immediately.
- "À venir" sections (Notifications, Trophées, Stats, Paris) are all disabled placeholders.

**ManageFavoritesScreen** (`src/screens/ManageFavoritesScreen.tsx`)
- Full-screen modal ("Gérer mes favoris") opened from FavoritesScreen.
- `SectionList` across all four entity types (Sports, Compétitions, Équipes, Joueurs) with live search that normalizes accents via NFD decomposition.
- Tapping a row immediately calls the matching `toggle*` from `useFavorites()`. Section headers show how many items are currently favorited in that category.

### Unused utility files
- `src/utils/sports.ts` — a standalone `SPORTS` array with 17 sports (superset of `mockData.ts`'s 6). Not imported anywhere; likely scaffolding for an expanded data model.
- `src/utils/storage.ts` — AsyncStorage CRUD (`getMatches`, `upsertMatch`, `deleteMatch`) keyed at `@scoreapp:matches`. Not imported anywhere; likely scaffolding for a future real or user-created match layer.
