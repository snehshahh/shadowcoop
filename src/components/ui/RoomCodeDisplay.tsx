import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';

interface RoomCodeDisplayProps {
  code: string;
}

export function RoomCodeDisplay({ code }: RoomCodeDisplayProps) {
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join my Shadow City: Echoes in the Dark lobby! Room code: ${code}`,
      });
    } catch (error) {
      console.error('Error sharing code:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>ROOM CODE</Text>
      <TouchableOpacity style={styles.codeContainer} onPress={handleShare} activeOpacity={0.8}>
        <Text style={styles.codeText}>{code}</Text>
      </TouchableOpacity>
      <Text style={styles.subtext}>Tap to share code with Player 2</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 20,
  },
  label: {
    fontSize: 12,
    color: THEME_COLORS.textMuted,
    letterSpacing: 2,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  codeContainer: {
    backgroundColor: THEME_COLORS.cardBg,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: THEME_COLORS.primary,
    shadowColor: THEME_COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
  codeText: {
    fontSize: 32,
    fontWeight: '900',
    color: THEME_COLORS.primary,
    letterSpacing: 6,
  },
  subtext: {
    fontSize: 11,
    color: THEME_COLORS.textMuted,
    marginTop: 8,
    fontStyle: 'italic',
  },
});
