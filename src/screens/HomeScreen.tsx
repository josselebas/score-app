import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar, Platform, FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MATCHES, SPORTS, COMPETITIONS, TEAMS, PLAYERS } from '../data/mockData';
import { Match, RootStackParamList } from '../types';
import MatchCard from '../components/MatchCard';
import FilterChips, { Chip } from '../components/FilterChips';
import { useTheme, useColors } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { ColorScheme } from '../screens/colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type HomeMode = 'for-you' | 'discover';

// Hauteurs estimées pour getItemLayout (FlatList scroll fiable vers "aujourd'hui")
const HEADER_H = 42;
const CARD_H   = 102;

type FlatItem =
  | { type: 'header'; title: string; hasLive: boolean }
  | { type: 'match';  match: Match };

// Extrait le nom court d'un joueur (gère les pseudos entre guillemets et les "Jr.")
function shortName(name: string): string {
  const quoted = name.match(/"([^"]+)"/);
  if (quoted) return quoted[1];
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2 && (parts[parts.length - 1] === 'Jr.' || parts[parts.length - 1] === 'Sr.'))
    return parts.slice(0, -1).join(' ');
  return parts.length >= 2 ? parts[parts.length - 1] : name;
}

function sectionTitle(dateStr: string): string {
  const d = new Date(dateStr);
  const today_    = new Date();
  const tomorrow_ = new Date(today_); tomorrow_.setDate(today_.getDate() + 1);
  const yesterday_= new Date(today_); yesterday_.setDate(today_.getDate() - 1);
  let t: string;
  if (d.toDateString() === today_.toDateString())     t = "Aujourd'hui";
  else if (d.toDateString() === tomorrow_.toDateString()) t = 'Demain';
  else if (d.toDateString() === yesterday_.toDateString()) t = 'Hier';
  else t = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function SectionTitle({ title, count }: { title: string; count?: number }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 8 }}>
      <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{title}</Text>
      {count !== undefined && (
        <View style={{ backgroundColor: colors.live, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#fff' }}>{count}</Text>
        </View>
      )}
    </View>
  );
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container:     { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 12,
    },
    greeting:      { fontSize: 22, fontWeight: '800', color: c.text },
    date:          { fontSize: 13, color: c.textSec, marginTop: 2, textTransform: 'capitalize' },
    settingsBtn: {
      width: 42, height: 42, borderRadius: 12,
      backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: c.border,
    },
    modeToggle: {
      flexDirection: 'row', marginHorizontal: 16, marginBottom: 2,
      backgroundColor: c.surface, borderRadius: 12,
      borderWidth: 1, borderColor: c.border, padding: 3,
    },
    modeBtn:         { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
    modeBtnActive:   { backgroundColor: c.primary },
    modeBtnText:     { fontSize: 13, fontWeight: '700', color: c.textSec },
    modeBtnTextActive: { color: '#fff' },
    content:         { paddingBottom: 32 },
    section:         { paddingHorizontal: 16, marginBottom: 4 },
    hScroll:         { paddingRight: 16 },
    // Section headers pour le FlatList "Pour vous"
    forYouSectionHeader: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4,
    },
    forYouSectionText: {
      fontSize: 12, fontWeight: '700', color: c.textMuted,
      textTransform: 'uppercase', letterSpacing: 1,
    },
    liveDot:         { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FF4757' },
    // États vides
    forYouEmpty: {
      backgroundColor: c.surface, borderRadius: 16, padding: 28,
      margin: 16, alignItems: 'center', gap: 10, borderWidth: 1, borderColor: c.border,
    },
    forYouEmptyText: { fontSize: 15, fontWeight: '600', color: c.textSec, textAlign: 'center', lineHeight: 22 },
    searchHint: {
      backgroundColor: c.primary, paddingHorizontal: 18, paddingVertical: 10,
      borderRadius: 10, marginTop: 4,
    },
    searchHintText:  { color: '#fff', fontWeight: '700', fontSize: 14 },
    emptyState:      { alignItems: 'center', paddingTop: 80 },
    emptyEmoji:      { fontSize: 48, marginBottom: 12 },
    emptyText:       { fontSize: 16, color: c.textSec },
  });
}

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, sportColors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const fav = useFavorites();

  const [mode, setMode]                 = useState<HomeMode>('discover');
  const [discoverFilter, setDiscoverFilter] = useState('all');
  const [forYouFilter, setForYouFilter] = useState('all');

  const flatListRef = useRef<FlatList<FlatItem>>(null);

  const today = new Date();
  const greeting = today.getHours() < 12 ? 'Bonjour 👋'
    : today.getHours() < 18 ? 'Bon après-midi 👋' : 'Bonsoir 👋';
  const dateStr = today.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  // ── Chips "Découverte" (tous les sports) ──────────────────────────
  const discoverChips = useMemo<Chip[]>(() => [
    { id: 'all',  label: 'Tous' },
    { id: 'live', label: '⚡ En direct', color: colors.live },
    ...SPORTS.map(s => ({ id: s.id, label: `${s.emoji} ${s.name}`, color: sportColors[s.id] ?? s.color })),
  ], [sportColors, colors.live]);

  // ── Chips "Pour vous" (déduits des favoris) ───────────────────────
  const forYouChips = useMemo<Chip[]>(() => {
    // Sports déduits de TOUS les types de favoris
    const sportIdSet = new Set<string>(fav.sportIds);
    fav.competitionIds.forEach(id => {
      const c = COMPETITIONS.find(x => x.id === id);
      if (c) sportIdSet.add(c.sportId);
    });
    fav.teamIds.forEach(id => {
      const t = TEAMS.find(x => x.id === id);
      if (t) sportIdSet.add(t.sportId);
    });
    fav.playerIds.forEach(id => {
      const p = PLAYERS.find(x => x.id === id);
      if (p) sportIdSet.add(p.sportId);
    });

    const chips: Chip[] = [{ id: 'all', label: 'Tout' }];

    // 1. Sports (déduits, avec emoji)
    SPORTS.filter(s => sportIdSet.has(s.id)).forEach(s => {
      chips.push({ id: `sport:${s.id}`, label: `${s.emoji} ${s.name}`, color: sportColors[s.id] ?? s.color });
    });
    // 2. Compétitions favorites
    COMPETITIONS.filter(c => fav.competitionIds.includes(c.id)).forEach(c => {
      chips.push({ id: `comp:${c.id}`, label: `${c.countryFlag} ${c.shortName}`, color: sportColors[c.sportId] });
    });
    // 3. Équipes favorites
    TEAMS.filter(t => fav.teamIds.includes(t.id)).forEach(t => {
      chips.push({ id: `team:${t.id}`, label: `${t.emoji} ${t.shortName}`, color: sportColors[t.sportId] });
    });
    // 4. Joueurs favoris
    PLAYERS.filter(p => fav.playerIds.includes(p.id)).forEach(p => {
      chips.push({ id: `player:${p.id}`, label: `${p.countryFlag} ${shortName(p.name)}`, color: sportColors[p.sportId] });
    });

    return chips;
  }, [fav.sportIds, fav.competitionIds, fav.teamIds, fav.playerIds, sportColors]);

  // Réinitialise le filtre si le chip disparaît (retrait d'un favori)
  useEffect(() => {
    if (!forYouChips.some(c => c.id === forYouFilter)) setForYouFilter('all');
  }, [forYouChips]);

  // ── Matchs de base "Pour vous" (tous types de favoris inclus) ────
  const forYouBaseMatches = useMemo(() => {
    const playerTeamIds = fav.playerIds
      .map(id => PLAYERS.find(p => p.id === id)?.teamId)
      .filter(Boolean) as string[];

    return MATCHES.filter(m =>
      fav.teamIds.includes(m.team1.id) || fav.teamIds.includes(m.team2.id) ||
      fav.competitionIds.includes(m.competitionId) ||
      fav.sportIds.includes(m.sportId) ||
      playerTeamIds.some(tid => m.team1.id === tid || m.team2.id === tid)
    );
  }, [fav.teamIds, fav.competitionIds, fav.sportIds, fav.playerIds]);

  // ── Filtre par chip sélectionné ───────────────────────────────────
  function applyChip(matches: Match[]): Match[] {
    if (forYouFilter === 'all') return matches;
    const [type, id] = forYouFilter.split(':');
    switch (type) {
      case 'sport':  return matches.filter(m => m.sportId === id);
      case 'comp':   return matches.filter(m => m.competitionId === id);
      case 'team':   return matches.filter(m => m.team1.id === id || m.team2.id === id);
      case 'player': {
        const player = PLAYERS.find(p => p.id === id);
        return player ? matches.filter(m => m.team1.id === player.teamId || m.team2.id === player.teamId) : matches;
      }
      default: return matches;
    }
  }

  // ── FlatList data pour "Pour vous" : items plats avec headers ────
  const { flatData, itemLayouts, todayIndex } = useMemo(() => {
    const filtered = applyChip(forYouBaseMatches);

    // Tri chronologique
    const sorted = [...filtered].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );

    // Regroupement par date
    const groups = new Map<string, Match[]>();
    sorted.forEach(m => {
      const key = new Date(m.startTime).toDateString();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(m);
    });

    // Construction des items plats + pré-calcul des layouts
    const items: FlatItem[] = [];
    const layouts: { length: number; offset: number; index: number }[] = [];
    let offset = 0;
    const todayStr = new Date().toDateString();
    let todayIdx = -1;

    groups.forEach((matches, dateStr) => {
      const hasLive = matches.some(m => m.status === 'live');
      const headerIdx = items.length;
      if (dateStr === todayStr) todayIdx = headerIdx;

      items.push({ type: 'header', title: sectionTitle(dateStr), hasLive });
      layouts.push({ length: HEADER_H, offset, index: headerIdx });
      offset += HEADER_H;

      matches.forEach(match => {
        const idx = items.length;
        items.push({ type: 'match', match });
        layouts.push({ length: CARD_H, offset, index: idx });
        offset += CARD_H;
      });
    });

    return { flatData: items, itemLayouts: layouts, todayIndex: todayIdx };
  }, [forYouBaseMatches, forYouFilter]);

  // Scroll vers "aujourd'hui" quand on arrive sur "Pour vous"
  useEffect(() => {
    if (mode !== 'for-you' || todayIndex < 0 || flatData.length === 0) return;
    const timer = setTimeout(() => {
      flatListRef.current?.scrollToIndex({ index: todayIndex, animated: false, viewOffset: 0 });
    }, 120);
    return () => clearTimeout(timer);
  }, [mode, todayIndex, flatData.length]);

  // ── Découverte : filtres ──────────────────────────────────────────
  function applyDiscover(matches: Match[]) {
    if (discoverFilter === 'all')  return matches;
    if (discoverFilter === 'live') return matches.filter(m => m.status === 'live');
    return matches.filter(m => m.sportId === discoverFilter);
  }
  const liveMatches     = applyDiscover(MATCHES.filter(m => m.status === 'live'));
  const featuredMatches = applyDiscover(MATCHES.filter(m => m.isFeatured && m.status === 'upcoming'));
  const recentMatches   = applyDiscover(MATCHES.filter(m => m.status === 'finished')).slice(0, 6);

  // ── Rendu item du FlatList "Pour vous" ────────────────────────────
  function renderForYouItem({ item }: { item: FlatItem }) {
    if (item.type === 'header') {
      return (
        <View style={styles.forYouSectionHeader}>
          {item.hasLive && <View style={styles.liveDot} />}
          <Text style={styles.forYouSectionText}>{item.title}</Text>
        </View>
      );
    }
    return (
      <View style={{ paddingHorizontal: 16 }}>
        <MatchCard match={item.match} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* ── Header ─────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.date}>{dateStr}</Text>
        </View>
        <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('Settings')}>
          <Text style={{ fontSize: 20 }}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* ── Toggle de mode ─────────────────────────────────────── */}
      <View style={styles.modeToggle}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'for-you' && styles.modeBtnActive]}
          onPress={() => setMode('for-you')}
        >
          <Text style={[styles.modeBtnText, mode === 'for-you' && styles.modeBtnTextActive]}>⭐ Pour vous</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'discover' && styles.modeBtnActive]}
          onPress={() => setMode('discover')}
        >
          <Text style={[styles.modeBtnText, mode === 'discover' && styles.modeBtnTextActive]}>🔍 Découverte</Text>
        </TouchableOpacity>
      </View>

      {/* ── Chips de filtre (différents selon le mode) ─────────── */}
      <FilterChips
        chips={mode === 'for-you' ? forYouChips : discoverChips}
        selected={mode === 'for-you' ? forYouFilter : discoverFilter}
        onSelect={mode === 'for-you' ? setForYouFilter : setDiscoverFilter}
      />

      {/* ══ MODE POUR VOUS ══════════════════════════════════════ */}
      {mode === 'for-you' && (
        <>
          {/* Aucun favori */}
          {!fav.hasAnyFavorite && (
            <ScrollView contentContainerStyle={styles.content}>
              <View style={styles.forYouEmpty}>
                <Text style={{ fontSize: 40 }}>⭐</Text>
                <Text style={styles.forYouEmptyText}>
                  Ajoutez des équipes, compétitions ou sports favoris pour personnaliser votre feed
                </Text>
                <TouchableOpacity style={styles.searchHint} onPress={() => navigation.navigate('MainTabs')}>
                  <Text style={styles.searchHintText}>Rechercher des favoris →</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          {/* A des favoris mais aucun match pour ce filtre */}
          {fav.hasAnyFavorite && flatData.length === 0 && (
            <ScrollView contentContainerStyle={styles.content}>
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyText}>Aucun match pour ce filtre</Text>
              </View>
            </ScrollView>
          )}

          {/* Timeline chronologique, scrollée sur aujourd'hui */}
          {fav.hasAnyFavorite && flatData.length > 0 && (
            <FlatList<FlatItem>
              ref={flatListRef}
              data={flatData}
              keyExtractor={(item, index) =>
                item.type === 'header' ? `h-${item.title}-${index}` : item.match.id
              }
              renderItem={renderForYouItem}
              getItemLayout={(_, index) =>
                itemLayouts[index] ?? { length: CARD_H, offset: 0, index }
              }
              onScrollToIndexFailed={(info) => {
                flatListRef.current?.scrollToOffset({
                  offset: info.averageItemLength * info.index,
                  animated: false,
                });
              }}
              contentContainerStyle={{ paddingBottom: 32 }}
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
            />
          )}
        </>
      )}

      {/* ══ MODE DÉCOUVERTE ══════════════════════════════════════ */}
      {mode === 'discover' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {liveMatches.length > 0 && (
            <View style={styles.section}>
              <SectionTitle title="En direct" count={liveMatches.length} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                {liveMatches.map(m => <MatchCard key={m.id} match={m} compact />)}
              </ScrollView>
            </View>
          )}
          {featuredMatches.length > 0 && (
            <View style={styles.section}>
              <SectionTitle title="À ne pas rater" />
              {featuredMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </View>
          )}
          {recentMatches.length > 0 && (
            <View style={styles.section}>
              <SectionTitle title="Résultats récents" />
              {recentMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </View>
          )}
          {liveMatches.length === 0 && featuredMatches.length === 0 && recentMatches.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyText}>Aucun match pour ce filtre</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
