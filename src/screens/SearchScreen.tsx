import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, Platform, LayoutAnimation, UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../context/FavoritesContext';
import { SPORTS, COMPETITIONS, TEAMS, PLAYERS } from '../data/mockData';
import FilterChips, { Chip } from '../components/FilterChips';
import { useColors } from '../context/ThemeContext';
import { ColorScheme } from '../screens/colors';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Category = 'all' | 'teams' | 'competitions' | 'sports' | 'players';

const CAT_CHIPS: Chip[] = [
  { id: 'all',          label: 'Tout' },
  { id: 'teams',        label: '🛡 Équipes' },
  { id: 'competitions', label: '🏆 Compétitions' },
  { id: 'sports',       label: '⚽ Sports' },
  { id: 'players',      label: '👤 Joueurs' },
];

function ResultRow({
  emoji, title, subtitle, isFav, onToggle, c,
}: { emoji: string; title: string; subtitle: string; isFav: boolean; onToggle: () => void; c: ColorScheme }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border }}>
      <View style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', marginRight: 12, borderWidth: 1, borderColor: c.border }}>
        <Text style={{ fontSize: 20 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }} numberOfLines={1}>{title}</Text>
        <Text style={{ fontSize: 12, color: c.textSec, marginTop: 2 }} numberOfLines={1}>{subtitle}</Text>
      </View>
      <TouchableOpacity onPress={onToggle} style={{ padding: 6 }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name={isFav ? 'star' : 'star-outline'} size={20} color={isFav ? '#FFD700' : c.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

function CollapsibleSection({
  title, count, children, c,
}: { title: string; count: number; children: React.ReactNode; c: ColorScheme }) {
  const [open, setOpen] = useState(true);

  function toggle() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((v) => !v);
  }

  return (
    <View>
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 8, gap: 8 }}
        onPress={toggle}
        activeOpacity={0.7}
      >
        <Text style={{ fontSize: 12, fontWeight: '700', color: c.textMuted, textTransform: 'uppercase', letterSpacing: 1, flex: 1 }}>
          {title}
        </Text>
        <View style={{ backgroundColor: c.surface, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: c.border }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: c.textSec }}>{count}</Text>
        </View>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={c.textMuted} />
      </TouchableOpacity>
      {open && children}
    </View>
  );
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: {
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 12,
    },
    title: { fontSize: 24, fontWeight: '800', color: c.text, marginBottom: 12 },
    searchBar: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: c.surface, borderRadius: 12,
      borderWidth: 1, borderColor: c.border,
      paddingHorizontal: 12, height: 46,
    },
    searchInput: { flex: 1, color: c.text, fontSize: 15 },
    emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
    emptyEmoji: { fontSize: 48, marginBottom: 12 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: c.text, marginBottom: 8 },
    emptyDesc: { fontSize: 14, color: c.textSec, textAlign: 'center', lineHeight: 20 },
    popularHint: {
      paddingHorizontal: 16, paddingTop: 20, paddingBottom: 8,
    },
    popularHintText: { fontSize: 12, fontWeight: '700', color: c.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  });
}

export default function SearchScreen() {
  const fav = useFavorites();
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('all');

  const q = query.toLowerCase().trim();

  const filteredTeams = useMemo(() =>
    (category === 'all' || category === 'teams')
      ? TEAMS.filter((t) => !q || t.name.toLowerCase().includes(q) || t.shortName.toLowerCase().includes(q))
      : [],
    [q, category]
  );
  const filteredComps = useMemo(() =>
    (category === 'all' || category === 'competitions')
      ? COMPETITIONS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.shortName.toLowerCase().includes(q))
      : [],
    [q, category]
  );
  const filteredSports = useMemo(() =>
    (category === 'all' || category === 'sports')
      ? SPORTS.filter((s) => !q || s.name.toLowerCase().includes(q))
      : [],
    [q, category]
  );
  const filteredPlayers = useMemo(() =>
    (category === 'all' || category === 'players')
      ? PLAYERS.filter((p) => !q || p.name.toLowerCase().includes(q))
      : [],
    [q, category]
  );

  const sport = (id: string) => SPORTS.find((s) => s.id === id);
  const team  = (id: string) => TEAMS.find((t) => t.id === id);

  const hasResults = filteredTeams.length > 0 || filteredComps.length > 0 || filteredSports.length > 0 || filteredPlayers.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recherche</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Équipe, compétition, joueur..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FilterChips chips={CAT_CHIPS} selected={category} onSelect={(id) => setCategory(id as Category)} />

      <FlatList
        data={[]}
        renderItem={null}
        keyExtractor={() => ''}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <>
            {!hasResults ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyTitle}>{q ? 'Aucun résultat' : 'Rechercher'}</Text>
                {!q && (
                  <Text style={styles.emptyDesc}>Tapez le nom d'une équipe, d'un joueur ou d'une compétition</Text>
                )}
              </View>
            ) : (
              <>
                {filteredSports.length > 0 && (
                  <CollapsibleSection title="Sports & Esport" count={filteredSports.length} c={colors}>
                    {filteredSports.map((s) => (
                      <ResultRow
                        key={s.id} emoji={s.emoji}
                        title={s.name}
                        subtitle={s.category === 'esport' ? 'Esport' : 'Sport'}
                        isFav={fav.isFavoriteSport(s.id)}
                        onToggle={() => fav.toggleSport(s.id)}
                        c={colors}
                      />
                    ))}
                  </CollapsibleSection>
                )}
                {filteredComps.length > 0 && (
                  <CollapsibleSection title="Compétitions" count={filteredComps.length} c={colors}>
                    {filteredComps.map((c) => (
                      <ResultRow
                        key={c.id} emoji={c.countryFlag}
                        title={c.name}
                        subtitle={`${c.country} · ${sport(c.sportId)?.name ?? ''}`}
                        isFav={fav.isFavoriteCompetition(c.id)}
                        onToggle={() => fav.toggleCompetition(c.id)}
                        c={colors}
                      />
                    ))}
                  </CollapsibleSection>
                )}
                {filteredTeams.length > 0 && (
                  <CollapsibleSection title="Équipes" count={filteredTeams.length} c={colors}>
                    {filteredTeams.map((t) => (
                      <ResultRow
                        key={t.id} emoji={t.emoji}
                        title={t.name}
                        subtitle={`${t.countryFlag} ${t.country} · ${sport(t.sportId)?.name ?? ''}`}
                        isFav={fav.isFavoriteTeam(t.id)}
                        onToggle={() => fav.toggleTeam(t.id)}
                        c={colors}
                      />
                    ))}
                  </CollapsibleSection>
                )}
                {filteredPlayers.length > 0 && (
                  <CollapsibleSection title="Joueurs" count={filteredPlayers.length} c={colors}>
                    {filteredPlayers.map((p) => (
                      <ResultRow
                        key={p.id} emoji={p.countryFlag}
                        title={p.name}
                        subtitle={`${team(p.teamId)?.name ?? ''} · ${p.role ?? ''}`}
                        isFav={fav.isFavoritePlayer(p.id)}
                        onToggle={() => fav.togglePlayer(p.id)}
                        c={colors}
                      />
                    ))}
                  </CollapsibleSection>
                )}
              </>
            )}
          </>
        }
      />
    </View>
  );
}
