import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';

interface StageTitleProps {
  id: number;
  name: string;
  location: string;
  time: string;
}

export function StageTitle({ id, name, location, time }: StageTitleProps) {
  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>CASE 0{id + 1}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.titleText}>{name}</Text>
        <Text style={styles.metaText}>
          📍 {location}  |  🕒 {time}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME_COLORS.cardBg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 10,
  },
  badge: {
    backgroundColor: THEME_COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 12,
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1.5,
  },
  info: {
    flex: 1,
  },
  titleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
    letterSpacing: 0.5,
  },
  metaText: {
    fontSize: 11,
    color: THEME_COLORS.textMuted,
    marginTop: 3,
  },
});
