import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, Animated, TouchableOpacity } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';

interface ClueObjectProps {
  id: string;
  emoji: string;
  label: string;
  onPress: () => void;
}

export function ClueObject({ emoji, onPress }: ClueObjectProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.25,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.touchable}>
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <Text style={styles.emojiText}>{emoji}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    padding: 2,
  },
  container: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E2530',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME_COLORS.accent,
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 5,
  },
  emojiText: {
    fontSize: 16,
  },
});
