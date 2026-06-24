import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { PING_TYPES, sendPing, PingType } from '../../hooks/usePings';
import { THEME_COLORS } from '../../lib/constants';

interface PingBarProps {
  roomCode: string;
  mySlot: 'player1' | 'player2';
}

export function PingBar({ roomCode, mySlot }: PingBarProps) {
  const handlePingPress = async (type: PingType) => {
    try {
      await sendPing(roomCode, mySlot, type);
    } catch (e) {
      console.error('Error sending ping:', e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>QUICK PING</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {Object.entries(PING_TYPES).map(([key, label]) => {
          return (
            <TouchableOpacity
              key={key}
              style={styles.pingBtn}
              onPress={() => handlePingPress(key as PingType)}
              activeOpacity={0.7}
            >
              <Text style={styles.pingText}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(10, 11, 14, 0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 10,
  },
  title: {
    fontSize: 9,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 6,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pingBtn: {
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pingText: {
    fontSize: 11,
    color: THEME_COLORS.textMain,
    fontWeight: '500',
  },
});
