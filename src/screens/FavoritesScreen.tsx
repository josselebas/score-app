import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, SectionList,
  StyleSheet, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFavorites } from '../context/FavoritesContext';
import { MATCHES } from '../data/mockData';
import { Match, RootStackParamList } from '../types';
import MatchCard from '../components/MatchCard';
import FilterChips, { Chip } from '../components/FilterChips';
import { useColors } from '../context/ThemeContext';
import { ColorScheme } from '../screens/colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type StatusFilter = 'all' | 'live' | 'upcoming' | 'finished';

function groupByDate(matches: Match[]): { title: string; data: Match[] }[] {
  const sorted = [...matches].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );
  const map: Record<string, Match[]> = {};
  sorted.forEach((m) => {
    const key = new Date(m.startTime).toDateString();
    (map[key] = map[key] ?? []).push(m);
  });

  const today    = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  return Object.entries(map).map(([key, data]) => {
    const d = new Date(key);
    let title: string;
    if (d.toDateString() === today.toDateString())         title = "Aujourd'hui";
    else if (d.toDateString() === tomorrow.toDateString()) title = 'Demain';
    else title = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    return { title: title.charAt(0).toUpperCase() + title.slice(1), data };
  });
}

const STATUS_CHIPS: Chip[] = [
  { id: 'all',      label: 'Tout' },
  { id: 'live',     label: '⚡ En direct' },
  { id: 'upcoming', label: '🕐 À venir' },
  { id: 'finished', label: '✓ Résultats' },
];

function buildSummary(teamCount: number, compCount: number, sportCount: number, playerCount: number): string {
  const parts: string[] = [];
  if (teamCount)   parts.push(`${teamCount} équipe${teamCount > 1 ? 's' : ''}`);
  if (compCount)   parts.push(`${compCount} compétition${compCount > 1 ? 's' : ''}`);
  if (sportCount)  parts.push(`${sportCount} sport${sportCount > 1 ? 's' : ''}`);
  if (playerCount) parts.push(`${playerCount} joueur${playerCount > 1 ? 's' : ''}`);
  return parts.join(' · ');
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: {
      paddingHorizontal: 20,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 12,
      borderBottomWidth: 1, borderBottomColor: c.border,
      flexDirection: 'row', alignItems: 'center',
    },
    title: { fontSize: 24, fontWeight: '800', color: c.text, flex: 1 },
    modifyBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    modifyBtnText: { fontSize: 14, color: c.primary, fontWeight: '600' },
    summaryRow: {
      flexDirection: 'row', alignItems: 'center', gap: 7,
      paddingHorizontal: 20, paddingVertical: 10,
      backgroundColor: c.surface,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    summaryText: { fontSize: 13, color: c.textSec },
    sectionHeader: {
      paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6,
    },
    sectionHeaderText: {
      fontSize: 12, fontWeight: '700', color: c.textMuted,
      textTransform: 'uppercase', letterSpacing: 1,
    },
    list: { paddingHorizontal: 16, paddingVertical: 8, paddingBottom: 0 },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
    emptyEmoji: { fontSize: 56, marginBottom: 16 },
    emptyTitle: { fontSize: 20, fontWeight: '800', color: c.text, marginBottom: 10 },
    emptyDesc: { fontSize: 15, color: c.textSec, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
    addButton: { paddingHorizontal: 28, paddingVertical: 13, borderRadius: 12 },
    addButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    noMatchBox: { alignItems: 'center', padding: 32 },
    noMatchText: { color: c.textSec, fontSize: 15 },
  });
}

export default function FavoritesScreen() {
  const fav = useFavorites();
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const navigation = useNavigation<Nav>();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const relevantMatches = useMemo(() => {
    return MATCHES.filter((m) =>
      fav.teamIds.includes(m.team1.id) || fav.teamIds.includes(m.team2.id) ||
      fav.competitionIds.includes(m.competitionId) || fav.sportIds.includes(m.sportId)
    ).filter((m) => statusFilter === 'all' || m.status === statusFilter);
  }, [fav.teamIds, fav.competitionIds, fav.sportIds, statusFilter]);

  const sections = useMemo(() => groupByDate(relevantMatches), [relevantMatches]);

  function openManage() {
    navigation.navigate('ManageFavorites');
  }

  if (!fav.hasAnyFavorite) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Mes Favoris</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>⭐</Text>
          <Text style={styles.emptyTitle}>Aucun favori</Text>
          <Text style={styles.emptyDesc}>
            Ajoutez des équipes, compétitions, sports ou joueurs pour suivre leurs matchs ici.
          </Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={openManage}
            activeOpacity={0.85}
          >
            <Text style={styles.addButtonText}>Gérer mes favoris</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const summary = buildSummary(
    fav.teamIds.length,
    fav.competitionIds.length,
    fav.sportIds.length,
    fav.playerIds.length,
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Favoris</Text>
        <TouchableOpacity style={styles.modifyBtn} onPress={openManage} activeOpacity={0.7}>
          <Text style={styles.modifyBtnText}>Modifier</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <Ionicons name="star" size={13} color={colors.primary} />
        <Text style={styles.summaryText}>{summary}</Text>
      </View>

      <FilterChips
        chips={STATUS_CHIPS}
        selected={statusFilter}
        onSelect={(id) => setStatusFilter(id as StatusFilter)}
      />

      {sections.length === 0 ? (
        <View style={styles.noMatchBox}>
          <Text style={styles.noMatchText}>
            {statusFilter !== 'all' ? 'Aucun match pour ce filtre' : 'Aucun match trouvé'}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionHeaderText}>{title}</Text>
            </View>
          )}
          renderItem={({ item }) => <MatchCard match={item} />}
          stickySectionHeadersEnabled={false}
        />
      )}
    </View>
  );
}
