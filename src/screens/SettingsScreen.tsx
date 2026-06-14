import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme, SPORT_COLOR_PRESETS } from '../context/ThemeContext';
import { SPORTS } from '../data/mockData';
import { ColorScheme } from '../screens/colors';

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingTop: Platform.OS === 'android' ? 48 : 16,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    backBtn: {
      width: 36, height: 36, borderRadius: 10,
      backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: c.border,
    },
    title: { fontSize: 20, fontWeight: '800', color: c.text },
    content: { padding: 16, paddingBottom: 48 },
    profileCard: {
      flexDirection: 'row', alignItems: 'center', gap: 14,
      backgroundColor: c.card, borderRadius: 16, padding: 16,
      borderWidth: 1, borderColor: c.cardBorder, marginBottom: 24,
    },
    avatar: {
      width: 52, height: 52, borderRadius: 26,
      backgroundColor: c.primaryDim, alignItems: 'center', justifyContent: 'center',
      borderWidth: 2, borderColor: c.primary,
    },
    avatarText: { fontSize: 24 },
    profileName: { fontSize: 16, fontWeight: '800', color: c.text },
    profileSub: { fontSize: 13, color: c.textSec, marginTop: 2 },
    sectionLabel: {
      fontSize: 11, fontWeight: '700', color: c.textMuted,
      textTransform: 'uppercase', letterSpacing: 1.2,
      marginBottom: 10, marginTop: 8,
    },
    card: {
      backgroundColor: c.card, borderRadius: 14,
      borderWidth: 1, borderColor: c.cardBorder,
      marginBottom: 16, overflow: 'hidden',
    },
    row: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 14,
      gap: 12,
    },
    rowBorder: { borderBottomWidth: 1, borderBottomColor: c.border },
    rowIcon: {
      width: 34, height: 34, borderRadius: 9,
      alignItems: 'center', justifyContent: 'center',
    },
    rowLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: c.text },
    rowSub: { fontSize: 12, color: c.textSec, marginTop: 2 },
    rowValue: { fontSize: 14, color: c.textSec },
    sportRow: { paddingHorizontal: 16, paddingVertical: 12 },
    sportRowBorder: { borderBottomWidth: 1, borderBottomColor: c.border },
    sportHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    sportEmoji: { fontSize: 18 },
    sportName: { fontSize: 14, fontWeight: '700', color: c.text, flex: 1 },
    colorDot: { width: 26, height: 26, borderRadius: 13 },
    presetRow: { flexDirection: 'row', gap: 8 },
    colorDotOuter: {
      width: 30, height: 30, borderRadius: 15,
      alignItems: 'center', justifyContent: 'center',
    },
    comingSoonBadge: {
      backgroundColor: c.primaryDim, paddingHorizontal: 8, paddingVertical: 3,
      borderRadius: 6,
    },
    comingSoonText: { fontSize: 11, color: c.primary, fontWeight: '700' },
    disabledRow: { opacity: 0.45 },
    versionText: { textAlign: 'center', color: c.textMuted, fontSize: 13, marginTop: 24 },
  });
}

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { isDark, toggleTheme, colors, sportColors, setSportColor } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Paramètres</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Profil */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
          <View>
            <Text style={styles.profileName}>Utilisateur</Text>
            <Text style={styles.profileSub}>Score App · Version 1.0.0</Text>
          </View>
        </View>

        {/* Apparence */}
        <Text style={styles.sectionLabel}>Apparence</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={[styles.rowIcon, { backgroundColor: isDark ? '#1A1A2E' : '#FFF9C4' }]}>
              <Text style={{ fontSize: 18 }}>{isDark ? '🌙' : '☀️'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Thème</Text>
              <Text style={styles.rowSub}>{isDark ? 'Sombre' : 'Clair'}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Couleurs par sport */}
        <Text style={styles.sectionLabel}>Couleurs par sport</Text>
        <View style={styles.card}>
          {SPORTS.map((sport, idx) => {
            const presets = SPORT_COLOR_PRESETS[sport.id] ?? [];
            const currentColor = sportColors[sport.id] ?? sport.color;
            const isLast = idx === SPORTS.length - 1;
            return (
              <View key={sport.id} style={[styles.sportRow, !isLast && styles.sportRowBorder]}>
                <View style={styles.sportHeader}>
                  <Text style={styles.sportEmoji}>{sport.emoji}</Text>
                  <Text style={styles.sportName}>{sport.name}</Text>
                  <View style={[styles.colorDot, { backgroundColor: currentColor }]} />
                </View>
                <View style={styles.presetRow}>
                  {presets.map((preset) => {
                    const isActive = preset === currentColor;
                    return (
                      <TouchableOpacity
                        key={preset}
                        style={[
                          styles.colorDotOuter,
                          isActive && { borderWidth: 2, borderColor: colors.text },
                        ]}
                        onPress={() => setSportColor(sport.id, preset)}
                        activeOpacity={0.75}
                      >
                        <View style={[styles.colorDot, { backgroundColor: preset }]} />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        {/* Notifications */}
        <Text style={styles.sectionLabel}>Notifications</Text>
        <View style={[styles.card, styles.disabledRow]}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={[styles.rowIcon, { backgroundColor: '#FF457520' }]}>
              <Text style={{ fontSize: 18 }}>🔔</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Alertes matchs</Text>
              <Text style={styles.rowSub}>Avant le coup d'envoi</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>À venir</Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: '#FFA72620' }]}>
              <Text style={{ fontSize: 18 }}>⏰</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Rappels personnalisés</Text>
              <Text style={styles.rowSub}>15 min, 1h, 1 jour avant</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>À venir</Text>
            </View>
          </View>
        </View>

        {/* Statistiques & Jeux */}
        <Text style={styles.sectionLabel}>Statistiques & Plus</Text>
        <View style={[styles.card, styles.disabledRow]}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={[styles.rowIcon, { backgroundColor: '#FFD70020' }]}>
              <Text style={{ fontSize: 18 }}>🏆</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Mes trophées</Text>
              <Text style={styles.rowSub}>Succès et records personnels</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>À venir</Text>
            </View>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={[styles.rowIcon, { backgroundColor: '#00C89620' }]}>
              <Text style={{ fontSize: 18 }}>📊</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Statistiques avancées</Text>
              <Text style={styles.rowSub}>Analyse de vos équipes favorites</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>À venir</Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: '#9B59F520' }]}>
              <Text style={{ fontSize: 18 }}>🎰</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Paris sportifs</Text>
              <Text style={styles.rowSub}>Pronostics et prédictions</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>À venir</Text>
            </View>
          </View>
        </View>

        {/* À propos */}
        <Text style={styles.sectionLabel}>À propos</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={[styles.rowIcon, { backgroundColor: colors.primaryDim }]}>
              <Text style={{ fontSize: 18 }}>🏆</Text>
            </View>
            <Text style={styles.rowLabel}>Score App</Text>
            <Text style={styles.rowValue}>v1.0.0</Text>
          </View>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: colors.sportDim }]}>
              <Text style={{ fontSize: 18 }}>⚡</Text>
            </View>
            <Text style={styles.rowLabel}>Sports & Esport</Text>
          </View>
        </View>

        <Text style={styles.versionText}>Score App · 2026 · Tous droits réservés</Text>
      </ScrollView>
    </View>
  );
}
