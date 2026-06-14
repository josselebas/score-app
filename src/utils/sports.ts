import { Category } from '../types';

export interface Sport {
  id: string;
  name: string;
  category: Category;
  emoji: string;
}

export const SPORTS: Sport[] = [
  { id: 'football', name: 'Football', category: 'sport', emoji: '⚽' },
  { id: 'basketball', name: 'Basketball', category: 'sport', emoji: '🏀' },
  { id: 'tennis', name: 'Tennis', category: 'sport', emoji: '🎾' },
  { id: 'volleyball', name: 'Volleyball', category: 'sport', emoji: '🏐' },
  { id: 'handball', name: 'Handball', category: 'sport', emoji: '🤾' },
  { id: 'rugby', name: 'Rugby', category: 'sport', emoji: '🏉' },
  { id: 'hockey', name: 'Hockey sur glace', category: 'sport', emoji: '🏒' },
  { id: 'ping-pong', name: 'Ping-pong', category: 'sport', emoji: '🏓' },
  { id: 'badminton', name: 'Badminton', category: 'sport', emoji: '🏸' },
  { id: 'lol', name: 'League of Legends', category: 'esport', emoji: '⚔️' },
  { id: 'cs2', name: 'CS2', category: 'esport', emoji: '🎯' },
  { id: 'valorant', name: 'Valorant', category: 'esport', emoji: '🔫' },
  { id: 'rocket-league', name: 'Rocket League', category: 'esport', emoji: '🚀' },
  { id: 'overwatch', name: 'Overwatch 2', category: 'esport', emoji: '🦸' },
  { id: 'ea-fc', name: 'EA FC', category: 'esport', emoji: '🎮' },
  { id: 'dota2', name: 'Dota 2', category: 'esport', emoji: '🧙' },
  { id: 'fortnite', name: 'Fortnite', category: 'esport', emoji: '🏆' },
];
