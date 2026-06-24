import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Animated, Text } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';

interface JointRoomFlashProps {
  player1Room: string | undefined;
  player2Room: string | undefined;
}

export function JointRoomFlash({ player1Room, player2Room }: JointRoomFlashProps) {
  const flashAnim = useRef(new Animated.Value(0)).current;
  const [lastMatchRoom, setLastMatchRoom] = useState<string | null>(null);

  const areBothHere = player1Room && player2Room && player1Room === player2Room;

  useEffect(() => {
    if (areBothHere) {
      if (player1Room !== lastMatchRoom) {
        // We entered a new joint room together! Trigger flash
        setLastMatchRoom(player1Room);

        Animated.sequence([
          Animated.timing(flashAnim, {
            toValue: 0.8,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(flashAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]).start();
      }
    } else {
      // Players are in different rooms, reset last matched room
      setLastMatchRoom(null);
    }
  }, [player1Room, player2Room, areBothHere, lastMatchRoom, flashAnim]);

  if (!areBothHere) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.flashOverlay,
        {
          opacity: flashAnim,
        },
      ]}
    >
      <Text style={styles.flashText}>⚡ CO-OP LINK ACTIVE ⚡</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    borderColor: THEME_COLORS.success,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  flashText: {
    fontSize: 20,
    fontWeight: '900',
    color: THEME_COLORS.success,
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
});
