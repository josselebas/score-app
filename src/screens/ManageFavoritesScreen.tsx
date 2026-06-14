import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, SectionList, TextInput,
  StyleSheet, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { SPORTS, COMPETITIONS, TEAMS, PLAYERS } from '../data/mockData';
import { useFavorites } from '../context/FavoritesContext';
import { useColors } from '../context/ThemeContext';
import { Sport, Competition, Team, Player } from '../types';
import { ColorScheme } from './colors';

type SportItem       = Sport       & { kind: 'sport' };
type CompetitionItem = Competition & { kind: 'competition' };
type TeamItem        = Team        & { kind: 'team' };
type PlayerItem      = Player      & { kind: 'player' };
type ManagedItem     = SportItem | CompetitionItem | TeamItem | PlayerItem;

type Section = {
  title: string;
  kind: 'sport' | 'competition' | 'team' | 'player';
  data: ManagedItem[];
};

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row', alignItems: 'center', gap: 12,
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 14,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: c.text },
    searchBox: {
      flexDirection: 'row', alignItems: 'center', gap: 10,
      marginHorizontal: 16, marginTop: 12, marginBottom: 4,
      backgroundColor: c.surface, borderRadius: 12,
      paddingHorizontal: 12, paddingVertical: 10,
      borderWidth: 1, borderColor: c.border,
    },
    searchInput: { flex: 1, fontSize: 15, color: c.text },
    sectionHeader: {
      paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8,
      backgroundColor: c.bg,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    sectionTitle: {
      fontSize: 11, fontWeight: '700', color: c.textMuted,
      textTransform: 'uppercase', letterSpacing: 1.2,
    },
    sectionCount: { color: c.primary },
    row: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 13,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    rowActive: { backgroundColor: c.primary + '0C' },
    rowEmoji: { fontSize: 20, width: 32, textAlign: 'center' },
    rowContent: { flex: 1, marginLeft: 12 },
    rowName: { fontSize: 15, color: c.text, fontWeight: '500' },
    rowNameActive: { color: c.primary, fontWeight: '700' },
    rowSub: { fontSize: 12, color: c.textMuted, marginTop: 2 },
    empty: { alignItems: 'center', justifyContent: 'center', padding: 48 },
    emptyText: { fontSize: 15, color: c.textMuted },
  });
}

function getEmoji(item: ManagedItem): string {
  switch (item.kind) {
    case 'sport': return item.emoji;
    case 'team':  return item.emoji;
    case 'competition':
    case 'player': return item.countryFlag;
  }
}

function getSub(item: ManagedItem): string {
  switch (item.kind) {
    case 'sport':
      return item.category === 'esport' ? 'Esport' : 'Sport';
    case 'competition': {
      const sport = SPORTS.find((s) => s.id === item.sportId);
      return sport ? `${sport.emoji} ${sport.name} · ${item.country}` : item.country;
    }
    case 'team': {
      const sport = SPORTS.find((s) => s.id === item.sportId);
      return `${item.countryFlag} ${item.country}${sport ? ` · ${sport.emoji} ${sport.name}` : ''}`;
    }
    case 'player': {
      const team = TEAMS.find((t) => t.id === item.teamId);
      const parts = [`${item.countryFlag} ${item.country}`];
      if (team) parts.push(`${team.emoji} ${team.name}`);
      if (item.role) parts.push(item.role);
      return parts.join(' · ');
    }
  }
}

export default function ManageFavoritesScreen() {
  const navigation = useNavigation();
  const fav = useFavorites();
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [query, setQuery] = useState('');

  const q = query.toLowerCase().trim();

  function normalize(s: string): string {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  const sections = useMemo((): Section[] => {
    const nq = normalize(q);
    const match = (...terms: string[]) => !nq || terms.some((t) => normalize(t).includes(nq));

    const sports  = SPORTS.filter((s) => match(s.name)).map((s) => ({ ...s, kind: 'sport'        as const }));
    const comps   = COMPETITIONS.filter((c) => match(c.name, c.shortName)).map((c) => ({ ...c, kind: 'competition' as const }));
    const teams   = TEAMS.filter((t) => match(t.name, t.shortName)).map((t) => ({ ...t, kind: 'team'        as const }));
    const players = PLAYERS.filter((p) => match(p.name)).map((p) => ({ ...p, kind: 'player'     as const }));

    const result: Section[] = [];
    if (sports.length)  result.push({ title: 'Sports & Esport', kind: 'sport',       data: sports });
    if (comps.length)   result.push({ title: 'Compétitions',    kind: 'competition', data: comps });
    if (teams.length)   result.push({ title: 'Équipes',         kind: 'team',        data: teams });
    if (players.length) result.push({ title: 'Joueurs',         kind: 'player',      data: players });
    return result;
  }, [q]);

  function isActive(item: ManagedItem): boolean {
    switch (item.kind) {
      case 'sport':       return fav.isFavoriteSport(item.id);
      case 'competition': return fav.isFavoriteCompetition(item.id);
      case 'team':        return fav.isFavoriteTeam(item.id);
      case 'player':      return fav.isFavoritePlayer(item.id);
    }
  }

  function toggleItem(item: ManagedItem): void {
    switch (item.kind) {
      case 'sport':       fav.toggleSport(item.id);       break;
      case 'competition': fav.toggleCompetition(item.id); break;
      case 'team':        fav.toggleTeam(item.id);        break;
      case 'player':      fav.togglePlayer(item.id);      break;
    }
  }

  function getFavCount(kind: Section['kind']): number {
    switch (kind) {
      case 'sport':       return fav.sportIds.length;
      case 'competition': return fav.competitionIds.length;
      case 'team':        return fav.teamIds.length;
      case 'player':      return fav.playerIds.length;
    }
  }

  const hasResults = sections.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gérer mes favoris</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={16} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <TouchableOpacity
            onPress={() => setQuery('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {!hasResults ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Aucun résultat pour « {query} »</Text>
        </View>
      ) : (
        <SectionList<ManagedItem, Section>
          sections={sections}
          keyExtractor={(item) => `${item.kind}-${item.id}`}
          stickySectionHeadersEnabled
          contentContainerStyle={{ paddingBottom: 40 }}
          renderSectionHeader={({ section }) => {
            const count = getFavCount(section.kind);
            return (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  {section.title}
                  {count > 0 && (
                    <Text style={styles.sectionCount}>
                      {' '}· {count} sélectionné{count > 1 ? 's' : ''}
                    </Text>
                  )}
                </Text>
              </View>
            );
          }}
          renderItem={({ item }) => {
            const active = isActive(item);
            const sub    = getSub(item);
            return (
              <TouchableOpacity
                style={[styles.row, active && styles.rowActive]}
                onPress={() => toggleItem(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.rowEmoji}>{getEmoji(item)}</Text>
                <View style={styles.rowContent}>
                  <Text style={[styles.rowName, active && styles.rowNameActive]}>
                    {item.name}
                  </Text>
                  {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
                </View>
                <Ionicons
                  name={active ? 'star' : 'star-outline'}
                  size={20}
                  color={active ? colors.primary : colors.textMuted}
                />
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}
