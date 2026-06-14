import React, { useRef, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Match, RootStackParamList } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { ColorScheme } from '../screens/colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function formatDay(iso: string) {
  const d = new Date(iso);
  const today    = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString())    return "Aujourd'hui";
  if (d.toDateString() === tomorrow.toDateString()) return 'Demain';
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function LiveDot() {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1,   duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);
  return <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF4757' }, { opacity }]} />;
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    card: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
      borderLeftWidth: 3,
      borderWidth: 1,
      borderColor: c.cardBorder,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
    compBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 5 },
    compBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
    liveRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    liveInfo: { fontSize: 12, color: '#FF4757', fontWeight: '700' },
    upcomingTime: { fontSize: 12, color: c.upcoming, fontWeight: '600' },
    finishedLabel: { fontSize: 12, color: c.finished, fontWeight: '600' },
    scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    teamBlock: { flex: 1 },
    teamBlockRight: { alignItems: 'flex-end' },
    teamName: { fontSize: 14, color: c.textSec, fontWeight: '500' },
    teamNameRight: { textAlign: 'right' },
    winnerText: { color: c.text, fontWeight: '700' },
    scoreBlock: { paddingHorizontal: 12, alignItems: 'center' },
    scoreText: { fontSize: 22, fontWeight: '800', color: c.text },
    scoreSep: { color: c.textMuted, fontWeight: '400' },
    winnerScore: { color: c.primary },
    vsText: { fontSize: 13, color: c.textMuted, fontWeight: '700' },
    venue: { fontSize: 11, color: c.textMuted, marginTop: 8 },
    compactCard: {
      backgroundColor: c.card,
      borderRadius: 12,
      padding: 14,
      width: 170,
      marginRight: 12,
      borderTopWidth: 3,
      borderWidth: 1,
      borderColor: c.cardBorder,
    },
    compactHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    compactTeams: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    compactTeam: { flex: 1, gap: 4 },
    compactTeamRight: { alignItems: 'flex-end' },
    compactTeamName: { fontSize: 13, color: c.textSec, fontWeight: '600' },
    compactScore: { fontSize: 24, fontWeight: '800', color: c.text },
    compactVs: { fontSize: 13, color: c.textMuted, fontWeight: '700', paddingHorizontal: 6 },
  });
}

interface Props {
  match: Match;
  compact?: boolean;
}

export default function MatchCard({ match, compact = false }: Props) {
  const navigation = useNavigation<Nav>();
  const { isHighlightedMatch, toggleHighlightMatch } = useFavorites();
  const { colors, sportColors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const sportColor = sportColors[match.sportId];

  const highlighted = isHighlightedMatch(match.id);
  const isLive      = match.status === 'live';
  const isUpcoming  = match.status === 'upcoming';
  const isFinished  = match.status === 'finished';

  const winner =
    isFinished && match.team1.score != null && match.team2.score != null
      ? match.team1.score > match.team2.score ? 1
      : match.team2.score > match.team1.score ? 2 : 0
      : null;

  function handlePress() {
    navigation.navigate('MatchDetail', { matchId: match.id });
  }

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactCard, { borderTopColor: sportColor }]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View style={styles.compactHeader}>
          <View style={[styles.compBadge, { backgroundColor: match.competitionColor + '25' }]}>
            <Text style={[styles.compBadgeText, { color: match.competitionColor }]}>
              {match.competitionShort}
            </Text>
          </View>
          {isLive && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <LiveDot />
              <Text style={styles.liveInfo}>{match.liveInfo}</Text>
            </View>
          )}
        </View>
        <View style={styles.compactTeams}>
          <View style={styles.compactTeam}>
            <Text style={[styles.compactTeamName, winner === 1 && styles.winnerText]} numberOfLines={1}>
              {match.team1.shortName}
            </Text>
            {(isLive || isFinished) && (
              <Text style={[styles.compactScore, winner === 1 && { color: colors.primary }]}>
                {match.team1.score}
              </Text>
            )}
          </View>
          <Text style={styles.compactVs}>{isUpcoming ? formatTime(match.startTime) : '–'}</Text>
          <View style={[styles.compactTeam, styles.compactTeamRight]}>
            <Text style={[styles.compactTeamName, winner === 2 && styles.winnerText]} numberOfLines={1}>
              {match.team2.shortName}
            </Text>
            {(isLive || isFinished) && (
              <Text style={[styles.compactScore, winner === 2 && { color: colors.primary }]}>
                {match.team2.score}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: sportColor }]}
      onPress={handlePress}
      activeOpacity={0.82}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.compBadge, { backgroundColor: match.competitionColor + '25' }]}>
            <Text style={[styles.compBadgeText, { color: match.competitionColor }]}>
              {match.competitionShort}
            </Text>
          </View>
          {isLive && (
            <View style={styles.liveRow}>
              <LiveDot />
              <Text style={styles.liveInfo}>{match.liveInfo}</Text>
            </View>
          )}
          {isUpcoming && (
            <Text style={styles.upcomingTime}>
              {formatDay(match.startTime)} · {formatTime(match.startTime)}
            </Text>
          )}
          {isFinished && <Text style={styles.finishedLabel}>Terminé</Text>}
        </View>

        {/* Bookmark — ajoute au calendrier */}
        <TouchableOpacity
          onPress={() => toggleHighlightMatch(match.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={highlighted ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={highlighted ? colors.primary : colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.scoreRow}>
        <View style={styles.teamBlock}>
          <Text style={[styles.teamName, winner === 1 && styles.winnerText]} numberOfLines={1}>
            {match.team1.name}
          </Text>
        </View>
        <View style={styles.scoreBlock}>
          {(isLive || isFinished) ? (
            <Text style={styles.scoreText}>
              <Text style={winner === 1 ? styles.winnerScore : undefined}>{match.team1.score}</Text>
              <Text style={styles.scoreSep}> – </Text>
              <Text style={winner === 2 ? styles.winnerScore : undefined}>{match.team2.score}</Text>
            </Text>
          ) : (
            <Text style={styles.vsText}>VS</Text>
          )}
        </View>
        <View style={[styles.teamBlock, styles.teamBlockRight]}>
          <Text style={[styles.teamName, styles.teamNameRight, winner === 2 && styles.winnerText]} numberOfLines={1}>
            {match.team2.name}
          </Text>
        </View>
      </View>

      {match.venue && <Text style={styles.venue} numberOfLines={1}>{match.venue}</Text>}
    </TouchableOpacity>
  );
}
