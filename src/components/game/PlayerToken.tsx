import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface PlayerTokenProps {
  name: string;
  role: string;
  color: string;
  isMe: boolean;
}

export function PlayerToken({ name, color, isMe }: PlayerTokenProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isMe) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isMe, pulseAnim]);

  return (
    <Animated.View
      style={[
        styles.token,
        {
          borderColor: color,
          backgroundColor: isMe ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.4)',
          transform: [{ scale: pulseAnim }],
        },
      ]}
    >
      <View style={[styles.innerDot, { backgroundColor: color }]} />
      <Text style={styles.tokenText}>{name}</Text>
      {isMe && <Text style={styles.meTag}>ME</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  token: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 4,
  },
  innerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tokenText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  meTag: {
    fontSize: 7,
    fontWeight: '900',
    color: '#FFF',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 3,
    marginLeft: 2,
  },
});
