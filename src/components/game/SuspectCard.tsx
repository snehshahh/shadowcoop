import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';

interface SuspectCardProps {
  id: string;
  name: string;
  emoji: string;
  description: string;
  player1Choice: string | null;
  player2Choice: string | null;
  mySlot: 'player1' | 'player2';
  onSelect: () => void;
  lockoutActive: boolean;
}

export function SuspectCard({
  id,
  name,
  emoji,
  description,
  player1Choice,
  player2Choice,
  mySlot,
  onSelect,
  lockoutActive,
}: SuspectCardProps) {
  const p1Selected = player1Choice === id;
  const p2Selected = player2Choice === id;
  const isMeSelected = mySlot === 'player1' ? p1Selected : p2Selected;

  return (
    <View
      style={[
        styles.card,
        isMeSelected && styles.cardSelected,
        p1Selected && p2Selected && styles.cardBothSelected,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.subText}>Suspect Profile</Text>
        </View>
      </View>

      <Text style={styles.description}>{description}</Text>

      <View style={styles.indicatorRow}>
        <View style={[styles.indicator, p1Selected ? styles.indicatorRemy : styles.indicatorEmpty]}>
          <Text style={styles.indicatorText}>{p1Selected ? 'Remy (Analyst)' : 'Remy ready'}</Text>
        </View>
        <View style={[styles.indicator, p2Selected ? styles.indicatorLuna : styles.indicatorEmpty]}>
          <Text style={styles.indicatorText}>{p2Selected ? 'Luna (Agent)' : 'Luna ready'}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          isMeSelected && styles.buttonSelected,
          lockoutActive && styles.buttonDisabled,
        ]}
        disabled={lockoutActive}
        onPress={onSelect}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, isMeSelected && styles.buttonTextSelected]}>
          {isMeSelected ? 'ACCUSATION LOCKED' : 'ACCUSE SUSPECT'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  cardSelected: {
    borderColor: THEME_COLORS.primary,
    shadowColor: THEME_COLORS.primary,
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  cardBothSelected: {
    borderColor: THEME_COLORS.success,
    shadowColor: THEME_COLORS.success,
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 28,
    marginRight: 12,
  },
  nameContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
  },
  subText: {
    fontSize: 10,
    color: THEME_COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  description: {
    fontSize: 12,
    color: THEME_COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 14,
  },
  indicatorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  indicator: {
    flex: 1,
    paddingVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
  },
  indicatorRemy: {
    backgroundColor: 'rgba(0, 243, 255, 0.12)',
    borderColor: THEME_COLORS.primary,
  },
  indicatorLuna: {
    backgroundColor: 'rgba(255, 0, 85, 0.12)',
    borderColor: THEME_COLORS.secondary,
  },
  indicatorEmpty: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  indicatorText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
  },
  button: {
    backgroundColor: '#1E2230',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonSelected: {
    backgroundColor: THEME_COLORS.primary,
    borderColor: THEME_COLORS.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
  },
  buttonTextSelected: {
    color: THEME_COLORS.darkBg,
  },
});
