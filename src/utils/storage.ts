import AsyncStorage from '@react-native-async-storage/async-storage';
import { Match } from '../types';

const KEY = '@scoreapp:matches';

export async function getMatches(): Promise<Match[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function upsertMatch(match: Match): Promise<void> {
  const matches = await getMatches();
  const i = matches.findIndex((m) => m.id === match.id);
  if (i >= 0) {
    matches[i] = match;
  } else {
    matches.unshift(match);
  }
  await AsyncStorage.setItem(KEY, JSON.stringify(matches));
}

export async function deleteMatch(id: string): Promise<void> {
  const matches = await getMatches();
  await AsyncStorage.setItem(KEY, JSON.stringify(matches.filter((m) => m.id !== id)));
}
