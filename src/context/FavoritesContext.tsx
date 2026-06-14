import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FavoritesState {
  teamIds: string[];
  competitionIds: string[];
  sportIds: string[];
  playerIds: string[];
  highlightedMatchIds: string[];
}

interface FavoritesContextType extends FavoritesState {
  toggleTeam: (id: string) => void;
  toggleCompetition: (id: string) => void;
  toggleSport: (id: string) => void;
  togglePlayer: (id: string) => void;
  toggleHighlightMatch: (id: string) => void;
  isFavoriteTeam: (id: string) => boolean;
  isFavoriteCompetition: (id: string) => boolean;
  isFavoriteSport: (id: string) => boolean;
  isFavoritePlayer: (id: string) => boolean;
  isHighlightedMatch: (id: string) => boolean;
  hasAnyFavorite: boolean;
}

const KEY = '@scoreapp:favorites';
const INITIAL: FavoritesState = { teamIds: [], competitionIds: [], sportIds: [], playerIds: [], highlightedMatchIds: [] };

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FavoritesState>(INITIAL);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) setState(JSON.parse(raw));
    });
  }, []);

  const save = useCallback((next: FavoritesState) => {
    setState(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  function toggle(key: keyof FavoritesState, id: string) {
    const list = state[key] as string[];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    save({ ...state, [key]: next });
  }

  const value: FavoritesContextType = {
    ...state,
    toggleTeam:           (id) => toggle('teamIds', id),
    toggleCompetition:    (id) => toggle('competitionIds', id),
    toggleSport:          (id) => toggle('sportIds', id),
    togglePlayer:         (id) => toggle('playerIds', id),
    toggleHighlightMatch: (id) => toggle('highlightedMatchIds', id),
    isFavoriteTeam:           (id) => state.teamIds.includes(id),
    isFavoriteCompetition:    (id) => state.competitionIds.includes(id),
    isFavoriteSport:          (id) => state.sportIds.includes(id),
    isFavoritePlayer:         (id) => state.playerIds.includes(id),
    isHighlightedMatch:       (id) => state.highlightedMatchIds.includes(id),
    hasAnyFavorite:
      state.teamIds.length > 0 ||
      state.competitionIds.length > 0 ||
      state.sportIds.length > 0 ||
      state.playerIds.length > 0,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
