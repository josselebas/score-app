import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_COLORS, LIGHT_COLORS, ColorScheme } from '../screens/colors';
import { SPORTS } from '../data/mockData';

const DEFAULT_SPORT_COLORS: Record<string, string> = Object.fromEntries(
  SPORTS.map((s) => [s.id, s.color])
);

export const SPORT_COLOR_PRESETS: Record<string, string[]> = {
  football:   ['#00C896', '#3B82F6', '#EF4444', '#F59E0B', '#8B5CF6', '#EC4899'],
  basketball: ['#FF8C42', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#6366F1'],
  tennis:     ['#FFD93D', '#84CC16', '#06B6D4', '#F97316', '#A78BFA', '#FB7185'],
  lol:        ['#C89B3C', '#3B82F6', '#EF4444', '#10B981', '#8B5CF6', '#EC4899'],
  cs2:        ['#F4A35A', '#60A5FA', '#34D399', '#F87171', '#A78BFA', '#FBBF24'],
  valorant:   ['#FF4655', '#F59E0B', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899'],
};

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  colors: ColorScheme;
  sportColors: Record<string, string>;
  setSportColor: (sportId: string, color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);
const STORAGE_KEY = '@scoreapp:theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);
  const [sportColors, setSportColorsState] = useState<Record<string, string>>(DEFAULT_SPORT_COLORS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const stored = JSON.parse(raw);
        if (typeof stored.isDark === 'boolean') setIsDark(stored.isDark);
        if (stored.sportColors) setSportColorsState({ ...DEFAULT_SPORT_COLORS, ...stored.sportColors });
      } catch {}
    });
  }, []);

  function persist(dark: boolean, sc: Record<string, string>) {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ isDark: dark, sportColors: sc }));
  }

  function toggleTheme() {
    setIsDark((d) => {
      persist(!d, sportColors);
      return !d;
    });
  }

  function setSportColor(sportId: string, color: string) {
    setSportColorsState((prev) => {
      const next = { ...prev, [sportId]: color };
      persist(isDark, next);
      return next;
    });
  }

  const colors = useMemo(() => (isDark ? DARK_COLORS : LIGHT_COLORS), [isDark]);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors, sportColors, setSportColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function useColors(): ColorScheme {
  return useTheme().colors;
}
