import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  StyleSheet, Platform, PanResponder, Dimensions, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MATCHES, SPORTS } from '../data/mockData';
import MatchCard from '../components/MatchCard';
import FilterChips, { Chip } from '../components/FilterChips';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { ColorScheme } from '../screens/colors';

const { width: SCREEN_W } = Dimensions.get('window');
const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

type ViewMode = 'month' | 'week' | 'day';

// Returns rows of 7 (Date | null) — fix: use rows instead of flexWrap + %width
function getMonthDays(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);
  const flat: (Date | null)[] = [];
  const startPad = (firstDay.getDay() + 6) % 7;
  for (let i = 0; i < startPad; i++) flat.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) flat.push(new Date(year, month, d));
  while (flat.length % 7 !== 0) flat.push(null);
  const rows: (Date | null)[][] = [];
  for (let i = 0; i < flat.length; i += 7) rows.push(flat.slice(i, i + 7));
  return rows;
}

function getWeekDays(pivot: Date): Date[] {
  const start = new Date(pivot);
  const dow = (pivot.getDay() + 6) % 7;
  start.setDate(pivot.getDate() - dow);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

type DotsProps = {
  dateStr: string;
  matchDots: Record<string, string[]>;
  dotsRowStyle: object;
  dotStyle: object;
};
function DayDots({ dateStr, matchDots, dotsRowStyle, dotStyle }: DotsProps) {
  const dots = matchDots[dateStr] ?? [];
  if (dots.length === 0) return <View style={{ height: 6 }} />;
  return (
    <View style={dotsRowStyle}>
      {dots.slice(0, 3).map((color, i) => (
        <View key={i} style={[dotStyle, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container:        { flex: 1, backgroundColor: c.bg },
    header: {
      paddingHorizontal: 20,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 12,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    headerRow:        { flexDirection: 'row', alignItems: 'center' },
    title:            { fontSize: 24, fontWeight: '800', color: c.text, flex: 1 },
    viewToggle: {
      flexDirection: 'row', backgroundColor: c.surface,
      borderRadius: 10, borderWidth: 1, borderColor: c.border, padding: 2,
    },
    viewBtn:          { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    viewBtnActive:    { backgroundColor: c.primary },
    viewBtnText:      { fontSize: 12, fontWeight: '700', color: c.textSec },
    viewBtnTextActive:{ color: '#fff' },
    monthNav: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 20, paddingVertical: 8,
    },
    navBtn: {
      width: 34, height: 34, borderRadius: 9,
      backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: c.border,
    },
    periodLabel: { fontSize: 16, fontWeight: '800', color: c.text, textTransform: 'capitalize' },
    // Unique ligne de labels (L M M J V S D) — partagée par les 3 modes
    dayLabelsRow:     { flexDirection: 'row', paddingHorizontal: 8, marginBottom: 2 },
    dayLabel:         { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: c.textMuted },
    // Grille mois — lignes de 7 avec flex: 1 pour éviter l'overflow %width
    monthRow:         { flexDirection: 'row', paddingHorizontal: 8 },
    dayCell:          { flex: 1, height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
    // Grille semaine
    weekRow:          { flexDirection: 'row', paddingHorizontal: 8 },
    weekDayCell:      { flex: 1, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
    todayCell:        { backgroundColor: c.primaryDim },
    selectedCell:     { backgroundColor: c.primary },
    dayNum:           { fontSize: 14, fontWeight: '600', color: c.textSec },
    todayNum:         { color: c.primary, fontWeight: '800' },
    selectedNum:      { color: '#fff', fontWeight: '800' },
    dotsRow:          { flexDirection: 'row', gap: 2, marginTop: 2, height: 6, alignItems: 'center' },
    dot:              { width: 5, height: 5, borderRadius: 3 },
    separator:        { height: 1, backgroundColor: c.border, marginHorizontal: 16, marginVertical: 4 },
    matchesSection:   { flex: 1, overflow: 'hidden' },
    matchesSectionHeader: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 16, paddingVertical: 8,
    },
    matchesSectionTitle: { fontSize: 15, fontWeight: '700', color: c.text, textTransform: 'capitalize', flex: 1 },
    matchesCount:     { fontSize: 13, color: c.textSec },
    noMatch:          { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 28 },
    noMatchText:      { color: c.textSec, fontSize: 15, textAlign: 'center', lineHeight: 22 },
    noMatchHint:      { color: c.textMuted, fontSize: 12, marginTop: 10, textAlign: 'center', lineHeight: 18 },
  });
}

export default function CalendarScreen() {
  const { colors, sportColors } = useTheme();
  const { highlightedMatchIds } = useFavorites();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const today = new Date();
  const [year, setYear]               = useState(today.getFullYear());
  const [month, setMonth]             = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<Date>(today);
  const [viewMode, setViewMode]       = useState<ViewMode>('month');
  const [sportFilter, setSportFilter] = useState('all');

  // En mode jour/semaine, la grille suit le jour sélectionné
  useEffect(() => {
    if (viewMode !== 'month') {
      setMonth(selectedDay.getMonth());
      setYear(selectedDay.getFullYear());
    }
  }, [selectedDay, viewMode]);

  const sportChips = useMemo<Chip[]>(() => [
    { id: 'all', label: 'Tous' },
    ...SPORTS.map((s) => ({ id: s.id, label: `${s.emoji} ${s.name}`, color: sportColors[s.id] ?? s.color })),
  ], [sportColors]);

  // ── Animation de glissement ──────────────────────────────────────
  const translateX = useRef(new Animated.Value(0)).current;

  // Ref toujours à jour pour éviter les closures périmées dans PanResponder
  const changeDayRef = useRef<(delta: number) => void>(() => {});
  function changeDay(delta: number) {
    setSelectedDay((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + delta);
      return next;
    });
  }
  useEffect(() => { changeDayRef.current = changeDay; });

  function animateDayChange(delta: number) {
    const exitX = -delta * SCREEN_W;
    Animated.timing(translateX, { toValue: exitX, duration: 180, useNativeDriver: true }).start(() => {
      changeDayRef.current(delta);
      translateX.setValue(-exitX);
      Animated.timing(translateX, { toValue: 0, duration: 180, useNativeDriver: true }).start();
    });
  }

  // ── Navigation de période ────────────────────────────────────────
  function prevPeriod() {
    if (viewMode === 'day')  { animateDayChange(-1); return; }
    if (viewMode === 'week') {
      setSelectedDay((prev) => { const d = new Date(prev); d.setDate(d.getDate() - 7); return d; });
      return;
    }
    if (month === 0) { setYear((y) => y - 1); setMonth(11); }
    else setMonth((m) => m - 1);
  }

  function nextPeriod() {
    if (viewMode === 'day')  { animateDayChange(1); return; }
    if (viewMode === 'week') {
      setSelectedDay((prev) => { const d = new Date(prev); d.setDate(d.getDate() + 7); return d; });
      return;
    }
    if (month === 11) { setYear((y) => y + 1); setMonth(0); }
    else setMonth((m) => m + 1);
  }

  // ── PanResponder (closures stables via refs) ─────────────────────
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > Math.abs(gs.dy) && Math.abs(gs.dx) > 20,
      onPanResponderMove: (_, gs) => {
        translateX.setValue(gs.dx * 0.4);
      },
      onPanResponderRelease: (_, gs) => {
        if (gs.dx < -60)     animateDayChange(1);
        else if (gs.dx > 60) animateDayChange(-1);
        else Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      },
    })
  ).current;

  // ── Données ──────────────────────────────────────────────────────
  const monthRows = useMemo(() => getMonthDays(year, month), [year, month]);
  const weekDays  = useMemo(() => getWeekDays(selectedDay), [selectedDay]);

  // Seulement les matchs mis en favoris calendrier (signet 🔖)
  const bookmarkedMatches = useMemo(() =>
    MATCHES.filter((m) => highlightedMatchIds.includes(m.id)),
    [highlightedMatchIds]
  );

  // Dots colorés — seulement sur les matchs bookmarkés
  const matchDots = useMemo(() => {
    const map: Record<string, string[]> = {};
    bookmarkedMatches.forEach((m) => {
      const key = new Date(m.startTime).toDateString();
      if (!map[key]) map[key] = [];
      const sp = SPORTS.find((s) => s.id === m.sportId);
      const color = sp ? (sportColors[sp.id] ?? sp.color) : null;
      if (color && !map[key].includes(color)) map[key].push(color);
    });
    return map;
  }, [bookmarkedMatches, sportColors]);

  const visibleMatches = useMemo(() => {
    return bookmarkedMatches
      .filter((m) => {
        if (sportFilter !== 'all' && m.sportId !== sportFilter) return false;
        const d = new Date(m.startTime);
        if (viewMode === 'week') return weekDays.some((wd) => sameDay(d, wd));
        return sameDay(d, selectedDay);
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [bookmarkedMatches, selectedDay, viewMode, weekDays, sportFilter]);

  const periodLabel = useMemo(() => {
    if (viewMode === 'day') {
      if (sameDay(selectedDay, today)) return "Aujourd'hui";
      return selectedDay.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    }
    if (viewMode === 'week') {
      const first = weekDays[0];
      const last  = weekDays[6];
      return `${first.getDate()} – ${last.getDate()} ${MONTH_NAMES[last.getMonth()]} ${last.getFullYear()}`;
    }
    return `${MONTH_NAMES[month]} ${year}`;
  }, [viewMode, selectedDay, weekDays, month, year]);

  const matchListTitle = viewMode === 'week'
    ? `Semaine du ${weekDays[0].getDate()} ${MONTH_NAMES[weekDays[0].getMonth()]}`
    : selectedDay.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={styles.container}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Calendrier</Text>
          <View style={styles.viewToggle}>
            {(['day', 'week', 'month'] as ViewMode[]).map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.viewBtn, viewMode === m && styles.viewBtnActive]}
                onPress={() => setViewMode(m)}
              >
                <Text style={[styles.viewBtnText, viewMode === m && styles.viewBtnTextActive]}>
                  {m === 'day' ? 'J' : m === 'week' ? 'S' : 'M'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* ── Filtre sport ───────────────────────────────────────── */}
      <FilterChips chips={sportChips} selected={sportFilter} onSelect={setSportFilter} />

      {/* ── Navigation de période ──────────────────────────────── */}
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevPeriod} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.periodLabel}>{periodLabel}</Text>
        <TouchableOpacity onPress={nextPeriod} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={18} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* ── Labels des jours (unique, partagée) ────────────────── */}
      <View style={styles.dayLabelsRow}>
        {DAY_LABELS.map((l, i) => <Text key={i} style={styles.dayLabel}>{l}</Text>)}
      </View>

      {/* ── Grille MOIS ────────────────────────────────────────── */}
      {viewMode === 'month' && (
        <View>
          {monthRows.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.monthRow}>
              {row.map((day, colIdx) => {
                if (!day) return <View key={`pad-${colIdx}`} style={styles.dayCell} />;
                const isToday_    = sameDay(day, today);
                const isSelected_ = sameDay(day, selectedDay);
                return (
                  <TouchableOpacity
                    key={colIdx}
                    style={[
                      styles.dayCell,
                      isToday_ && !isSelected_ && styles.todayCell,
                      isSelected_ && styles.selectedCell,
                    ]}
                    onPress={() => setSelectedDay(new Date(day))}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.dayNum,
                      isToday_ && !isSelected_ && styles.todayNum,
                      isSelected_ && styles.selectedNum,
                    ]}>
                      {day.getDate()}
                    </Text>
                    <DayDots
                      dateStr={day.toDateString()}
                      matchDots={matchDots}
                      dotsRowStyle={styles.dotsRow}
                      dotStyle={styles.dot}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      )}

      {/* ── Grille SEMAINE (sans labels répétés — déjà dans dayLabelsRow) ── */}
      {viewMode === 'week' && (
        <View style={styles.weekRow}>
          {weekDays.map((day, i) => {
            const isToday_    = sameDay(day, today);
            const isSelected_ = sameDay(day, selectedDay);
            return (
              <TouchableOpacity
                key={i}
                style={[
                  styles.weekDayCell,
                  isToday_ && !isSelected_ && styles.todayCell,
                  isSelected_ && styles.selectedCell,
                ]}
                onPress={() => setSelectedDay(new Date(day))}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.dayNum,
                  isToday_ && !isSelected_ && styles.todayNum,
                  isSelected_ && styles.selectedNum,
                ]}>
                  {day.getDate()}
                </Text>
                <DayDots
                  dateStr={day.toDateString()}
                  matchDots={matchDots}
                  dotsRowStyle={styles.dotsRow}
                  dotStyle={styles.dot}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <View style={styles.separator} />

      {/* ── Liste des matchs (animée au swipe) ─────────────────── */}
      <View style={styles.matchesSection}>
        <View style={styles.matchesSectionHeader}>
          <Text style={styles.matchesSectionTitle} numberOfLines={1}>
            {matchListTitle}
          </Text>
          {visibleMatches.length > 0 && (
            <Text style={styles.matchesCount}>
              {visibleMatches.length} match{visibleMatches.length !== 1 ? 's' : ''}
            </Text>
          )}
        </View>

        <Animated.View
          style={{ flex: 1, transform: [{ translateX }] }}
          {...panResponder.panHandlers}
        >
          <FlatList
            data={visibleMatches}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => <MatchCard match={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
            ListEmptyComponent={
              <View style={styles.noMatch}>
                {highlightedMatchIds.length === 0 ? (
                  <>
                    <Text style={styles.noMatchText}>Aucun match dans votre calendrier</Text>
                    <Text style={styles.noMatchHint}>
                      Appuyez sur le signet 🔖 d'un match pour l'ajouter à votre calendrier
                    </Text>
                  </>
                ) : (
                  <Text style={styles.noMatchText}>Aucun match pour cette période</Text>
                )}
              </View>
            }
          />
        </Animated.View>
      </View>
    </View>
  );
}
