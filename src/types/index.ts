export type Category = 'sport' | 'esport';
export type MatchStatus = 'live' | 'upcoming' | 'finished';

export interface Sport {
  id: string;
  name: string;
  emoji: string;
  category: Category;
  color: string;
}

export interface Competition {
  id: string;
  name: string;
  shortName: string;
  sportId: string;
  country: string;
  countryFlag: string;
  color: string;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  sportId: string;
  competitionIds: string[];
  country: string;
  countryFlag: string;
  color: string;
  emoji: string;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  sportId: string;
  country: string;
  countryFlag: string;
  role?: string;
}

export interface MatchTeamInfo {
  id: string;
  name: string;
  shortName: string;
  score?: number;
  color: string;
}

export interface Match {
  id: string;
  sportId: string;
  competitionId: string;
  competitionName: string;
  competitionShort: string;
  competitionColor: string;
  team1: MatchTeamInfo;
  team2: MatchTeamInfo;
  status: MatchStatus;
  startTime: string;
  liveInfo?: string;
  isFeatured?: boolean;
  venue?: string;
}

export type EntityType = 'team' | 'competition' | 'sport' | 'player';

export type RootTabParamList = {
  Home: undefined;
  Favorites: undefined;
  Search: undefined;
  Calendar: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Settings: undefined;
  MatchDetail: { matchId: string };
  EntityDetail: { type: EntityType; id: string };
  ManageFavorites: undefined;
};
