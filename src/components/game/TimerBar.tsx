import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTimer } from '../../lib/useTimer';
import { THEME_COLORS } from '../../lib/constants';

export function TimerBar() {
  const timeLeft = useTimer();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  const isLowTime = timeLeft < 60;

  useEffect(() => {
    if (isLowTime) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1.0);
    }
  }, [isLowTime, pulseAnim]);

  // Compute width percent based on 8 minutes (480s) max
  const progressPercent = Math.min(1, timeLeft / 480);
  const barColor = isLowTime ? THEME_COLORS.secondary : THEME_COLORS.primary;

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.timerHeader, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={[styles.timerLabel, isLowTime && { color: THEME_COLORS.secondary }]}>
          {isLowTime ? '⚠️ TIME CRITICAL' : '⏱️ SESSION TIME'}
        </Text>
        <Text style={[styles.timerVal, isLowTime && { color: THEME_COLORS.secondary }]}>
          {formattedTime}
        </Text>
      </Animated.View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${progressPercent * 100}%`,
              backgroundColor: barColor,
              shadowColor: barColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  timerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 1.5,
  },
  timerVal: {
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
  },
  track: {
    height: 6,
    backgroundColor: '#1E2230',
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
});
