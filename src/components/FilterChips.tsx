import React, { useMemo } from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useColors } from '../context/ThemeContext';
import { ColorScheme } from '../screens/colors';

export interface Chip {
  id: string;
  label: string;
  color?: string;
}

interface Props {
  chips: Chip[];
  selected: string;
  onSelect: (id: string) => void;
}

function makeStyles(c: ColorScheme) {
  return StyleSheet.create({
    scroll: { height: 54, flexShrink: 0, flexGrow: 0 },
    row: { paddingHorizontal: 16, paddingVertical: 10, gap: 8, alignItems: 'center' },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Fixed: même fontWeight pour éviter le changement de taille au clic
    chipText: {
      fontSize: 13,
      color: c.textSec,
      fontWeight: '700',
      includeFontPadding: false,
    },
    chipTextSelected: { color: '#fff' },
  });
}

export default function FilterChips({ chips, selected, onSelect }: Props) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
      {chips.map((chip) => {
        const isSelected = chip.id === selected;
        const accentColor = chip.color ?? colors.primary;
        return (
          <TouchableOpacity
            key={chip.id}
            style={[
              styles.chip,
              isSelected && { backgroundColor: accentColor, borderColor: accentColor },
            ]}
            onPress={() => onSelect(chip.id)}
            activeOpacity={0.75}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {chip.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
