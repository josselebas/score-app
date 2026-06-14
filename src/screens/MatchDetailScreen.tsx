import React, { useMemo, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Platform, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { MATCHES } from '../data/mockData';
import { RootStackParamList } from '../types';
import { useColors } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { ColorScheme } from '../screens/colors';

type Route = RouteProp<RootStackParamList, 'MatchDetail'>;

// Génère des stats déterministes basées sur l'ID du match
function seededRng(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  return () => {
    h = (Math.imul(h ^ (h >>> 16), 0x45d9f3b)) | 0;
    h = (Math.imul(h ^ (h >>> 16), 0x45d9f3b)) | 0;
    return ((h >>> 0) / 0xffffffff);
  };
}

function generateStats(matchId: string, sportId: string, t1Score?: number, t2Score?: number) {
  const r = seededRng(matchId);
  switch (sportId) {
    case 'football': {
      const p1 = Math.round(42 + r() * 16);
      return { type: 'football', items: [
        { label: 'Possession',        v1: `${p1}%`,           v2: `${100 - p1}%`, bar: p1 / 100 },
        { label: 'Tirs',              v1: `${Math.round(5 + r() * 10)}`,  v2: `${Math.round(3 + r() * 9)}`,  bar: 0.5 + (r() - 0.5) * 0.4 },
        { label: 'Tirs cadrés',       v1: `${Math.round(2 + r() * 6)}`,   v2: `${Math.round(1 + r() * 4)}`,  bar: 0.5 + (r() - 0.5) * 0.4 },
        { label: 'Corners',           v1: `${Math.round(r() * 8)}`,       v2: `${Math.round(r() * 6)}`,      bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Fautes',            v1: `${Math.round(8 + r() * 8)}`,   v2: `${Math.round(7 + r() * 8)}`,  bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Cartons jaunes',    v1: `${Math.round(r() * 3)}`,       v2: `${Math.round(r() * 3)}`,      bar: 0.5 },
      ]};
    }
    case 'basketball': {
      const q = Array.from({ length: 4 }, () => [Math.round(20 + r() * 12), Math.round(18 + r() * 12)]);
      return { type: 'basketball', quarters: q, items: [
        { label: '% Tirs',       v1: `${Math.round(42 + r() * 12)}%`,  v2: `${Math.round(38 + r() * 14)}%`, bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: '% 3 pts',      v1: `${Math.round(30 + r() * 15)}%`,  v2: `${Math.round(28 + r() * 15)}%`, bar: 0.5 + (r() - 0.5) * 0.2 },
        { label: 'Rebonds',      v1: `${Math.round(35 + r() * 12)}`,   v2: `${Math.round(32 + r() * 12)}`,  bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Passes D.',    v1: `${Math.round(18 + r() * 12)}`,   v2: `${Math.round(15 + r() * 12)}`,  bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Interceptions',v1: `${Math.round(5 + r() * 8)}`,     v2: `${Math.round(4 + r() * 8)}`,    bar: 0.5 + (r() - 0.5) * 0.3 },
      ]};
    }
    case 'lol': {
      const k1 = (t1Score ?? 1) * 4 + Math.round(r() * 5);
      const k2 = (t2Score ?? 0) * 4 + Math.round(r() * 4);
      return { type: 'lol', items: [
        { label: 'Kills totaux',  v1: `${k1}`,                               v2: `${k2}`,                               bar: k1 / (k1 + k2 + 1) },
        { label: 'Or (k)',        v1: `${(45 + r() * 20).toFixed(1)}k`,       v2: `${(40 + r() * 15).toFixed(1)}k`,       bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Tours',         v1: `${Math.round(5 + r() * 6)}`,           v2: `${Math.round(1 + r() * 4)}`,           bar: 0.5 + (r() - 0.5) * 0.4 },
        { label: 'Dragons',       v1: `${Math.round(2 + r() * 4)}`,           v2: `${Math.round(1 + r() * 3)}`,           bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Barons',        v1: `${Math.round(r() * 3)}`,               v2: `${Math.round(r() * 2)}`,               bar: 0.5 + (r() - 0.5) * 0.3 },
      ]};
    }
    case 'cs2':
    case 'valorant': {
      const hs1 = Math.round(45 + r() * 20);
      const hs2 = Math.round(40 + r() * 20);
      return { type: 'cs', items: [
        { label: 'Rating',         v1: `${(1.1 + r() * 0.3).toFixed(2)}`,    v2: `${(0.9 + r() * 0.3).toFixed(2)}`,    bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Headshots',      v1: `${hs1}%`,                             v2: `${hs2}%`,                             bar: hs1 / (hs1 + hs2) },
        { label: 'Clutchs',        v1: `${Math.round(r() * 5)}`,              v2: `${Math.round(r() * 4)}`,              bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Bombs plantées', v1: `${Math.round(5 + r() * 8)}`,          v2: `${Math.round(3 + r() * 7)}`,          bar: 0.5 + (r() - 0.5) * 0.3 },
      ]};
    }
    case 'tennis': {
      return { type: 'tennis', items: [
        { label: 'Aces',           v1: `${Math.round(5 + r() * 10)}`,   v2: `${Math.round(3 + r() * 8)}`,   bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: '1er service',    v1: `${Math.round(55 + r() * 20)}%`, v2: `${Math.round(50 + r() * 20)}%`,bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Double fautes',  v1: `${Math.round(r() * 5)}`,        v2: `${Math.round(r() * 5)}`,        bar: 0.5 },
        { label: 'Winners',        v1: `${Math.round(20 + r() * 15)}`,  v2: `${Math.round(15 + r() * 15)}`,  bar: 0.5 + (r() - 0.5) * 0.3 },
        { label: 'Fautes directes',v1: `${Math.round(15 + r() * 15)}`,  v2: `${Math.round(12 + r() * 15)}`,  bar: 0.5 + (r() - 0.5) * 0.3 },
      ]};
    }
    default:
      return { type: 'generic', items: [] };
  }
}

function StatBar({ label, v1, v2, bar, color1, color2, c }: {
  label: string; v1: string; v2: string; bar: number;
  color1: string; color2: string; c: ColorScheme;
}) {
  const barWidth = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(barWidth, { toValue: 1, duration: 600, delay: 200, useNativeDriver: false }).start();
  }, [barWidth]);

  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
        <Text style={{ color: color1, fontWeight: '700', fontSize: 13 }}>{v1}</Text>
        <Text style={{ color: c.textMuted, fontSize: 11, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: color2, fontWeight: '700', fontSize: 13 }}>{v2}</Text>
      </View>
      <View style={{ height: 5, backgroundColor: color2 + '60', borderRadius: 3, overflow: 'hidden' }}>
        <Animated.View
          style={{
            height: '100%',
            borderRadius: 3,
            backgroundColor: color1,
            width: barWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', `${Math.round(bar * 100)}%`] }),
          }}
        />
      </View>
    </View>
  );
}

function LiveDot({ color }: { color: string }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);
  return <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, opacity }} />;
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row', alignItems: 'center', gap: 12,
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 12,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    backBtn: {
      width: 36, height: 36, borderRadius: 10,
      backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: c.border,
    },
    compBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 7 },
    compBadgeText: { fontSize: 12, fontWeight: '800' },
    liveChip: {
      flexDirection: 'row', alignItems: 'center', gap: 5,
      backgroundColor: '#FF475720', paddingHorizontal: 10, paddingVertical: 5,
      borderRadius: 8, borderWidth: 1, borderColor: '#FF4757',
    },
    liveChipText: { color: '#FF4757', fontWeight: '800', fontSize: 12 },
    scoreboard: {
      backgroundColor: c.surface, padding: 20,
      borderBottomWidth: 1, borderBottomColor: c.border,
    },
    scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    teamCol: { flex: 1, alignItems: 'center', gap: 6 },
    teamEmoji: { fontSize: 36 },
    teamName: { fontSize: 13, fontWeight: '700', color: c.text, textAlign: 'center' },
    scoreNum: { fontSize: 52, fontWeight: '900', color: c.text },
    winnerScore: { color: c.primary },
    scoreDash: { fontSize: 28, color: c.textMuted, fontWeight: '300' },
    upcomingTime: { textAlign: 'center', color: c.upcoming, fontSize: 20, fontWeight: '800' },
    upcomingDate: { textAlign: 'center', color: c.textSec, fontSize: 13, marginTop: 4 },
    venueLine: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: 5, marginTop: 10,
    },
    venueText: { fontSize: 12, color: c.textSec },
    statsSection: { padding: 16 },
    statsCard: {
      backgroundColor: c.card, borderRadius: 14, padding: 16,
      borderWidth: 1, borderColor: c.cardBorder, marginBottom: 14,
    },
    statsTitle: { fontSize: 13, fontWeight: '700', color: c.textMuted, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 },
    quartersGrid: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    quarterBox: {
      flex: 1, backgroundColor: c.surface, borderRadius: 8,
      padding: 8, alignItems: 'center', borderWidth: 1, borderColor: c.border,
    },
    quarterLabel: { fontSize: 10, color: c.textMuted, fontWeight: '700', marginBottom: 4 },
    quarterScore: { fontSize: 15, fontWeight: '800', color: c.text },
    noStatsText: { color: c.textSec, fontSize: 14, textAlign: 'center', paddingVertical: 20 },
    bookmarkRow: {
      flexDirection: 'row', gap: 12, margin: 16, marginTop: 4,
    },
    bookmarkBtn: {
      flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: 8, padding: 14, borderRadius: 12,
      borderWidth: 1,
    },
    bookmarkBtnText: { fontWeight: '700', fontSize: 14 },
  });
}

export default function MatchDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const colors = useColors();
  const { isHighlightedMatch, toggleHighlightMatch } = useFavorites();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const match = MATCHES.find((m) => m.id === route.params.matchId);
  if (!match) return null;

  const isLive     = match.status === 'live';
  const isUpcoming = match.status === 'upcoming';
  const isFinished = match.status === 'finished';
  const highlighted = isHighlightedMatch(match.id);

  const winner =
    (isLive || isFinished) && match.team1.score != null && match.team2.score != null
      ? match.team1.score > match.team2.score ? 1 : match.team2.score > match.team1.score ? 2 : 0
      : null;

  const stats = (isLive || isFinished)
    ? generateStats(match.id, match.sportId, match.team1.score, match.team2.score)
    : null;

  function formatDateTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={18} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.compBadge, { backgroundColor: match.competitionColor + '25' }]}>
          <Text style={[styles.compBadgeText, { color: match.competitionColor }]}>
            {match.competitionName}
          </Text>
        </View>
        {isLive && (
          <View style={styles.liveChip}>
            <LiveDot color={colors.live} />
            <Text style={styles.liveChipText}>EN DIRECT · {match.liveInfo}</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Scoreboard */}
        <View style={styles.scoreboard}>
          <View style={styles.scoreRow}>
            <View style={styles.teamCol}>
              <Text style={styles.teamEmoji}>{match.team1.color === '#001E62' ? '🔵' : '⚽'}</Text>
              <Text style={styles.teamName}>{match.team1.name}</Text>
            </View>

            <View style={{ alignItems: 'center', gap: 4, paddingHorizontal: 8 }}>
              {(isLive || isFinished) ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={[styles.scoreNum, winner === 1 && styles.winnerScore]}>
                    {match.team1.score}
                  </Text>
                  <Text style={styles.scoreDash}> – </Text>
                  <Text style={[styles.scoreNum, winner === 2 && styles.winnerScore]}>
                    {match.team2.score}
                  </Text>
                </View>
              ) : (
                <>
                  <Text style={styles.upcomingTime}>
                    {new Date(match.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <Text style={styles.upcomingDate}>
                    {new Date(match.startTime).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </Text>
                </>
              )}
            </View>

            <View style={[styles.teamCol, { alignItems: 'flex-end' }]}>
              <Text style={styles.teamEmoji}>{match.team2.color === '#EF0107' ? '🔴' : '⚽'}</Text>
              <Text style={[styles.teamName, { textAlign: 'right' }]}>{match.team2.name}</Text>
            </View>
          </View>

          {match.venue && (
            <View style={styles.venueLine}>
              <Ionicons name="location-outline" size={13} color={colors.textMuted} />
              <Text style={styles.venueText}>{match.venue}</Text>
            </View>
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.bookmarkRow}>
          <TouchableOpacity
            style={[
              styles.bookmarkBtn,
              {
                backgroundColor: highlighted ? colors.primary + '20' : colors.surface,
                borderColor: highlighted ? colors.primary : colors.border,
              },
            ]}
            onPress={() => toggleHighlightMatch(match.id)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={highlighted ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={highlighted ? colors.primary : colors.textSec}
            />
            <Text style={[styles.bookmarkBtnText, { color: highlighted ? colors.primary : colors.textSec }]}>
              {highlighted ? 'Dans le calendrier' : 'Ajouter au calendrier'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          {!stats ? (
            <View style={styles.statsCard}>
              <Text style={styles.noStatsText}>
                🕐 Stats disponibles au coup d'envoi
              </Text>
            </View>
          ) : (
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>Statistiques du match</Text>

              {/* Quarters (basketball) */}
              {stats.type === 'basketball' && (stats as any).quarters && (
                <>
                  <Text style={[styles.statsTitle, { marginBottom: 8 }]}>Par quart-temps</Text>
                  <View style={styles.quartersGrid}>
                    {(stats as any).quarters.map((q: number[], i: number) => (
                      <View key={i} style={styles.quarterBox}>
                        <Text style={styles.quarterLabel}>Q{i + 1}</Text>
                        <Text style={styles.quarterScore}>{q[0]}</Text>
                        <Text style={[styles.quarterLabel, { marginTop: 2 }]}>{q[1]}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {(stats as any).items?.map((item: any) => (
                <StatBar
                  key={item.label}
                  label={item.label}
                  v1={item.v1}
                  v2={item.v2}
                  bar={Math.min(0.9, Math.max(0.1, item.bar))}
                  color1={match.team1.color}
                  color2={match.team2.color}
                  c={colors}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
