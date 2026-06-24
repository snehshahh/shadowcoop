import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';
import { useGameStore } from '../../lib/useGameStore';

interface NarrativeOverlayProps {
  text: string;
  onComplete: () => void;
}

export function NarrativeOverlay({ text, onComplete }: NarrativeOverlayProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    let index = 0;
    setDisplayedText('');
    setIsFinished(false);

    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText((prev) => prev + text.charAt(index));
        index++;
      } else {
        setIsFinished(true);
        clearInterval(interval);
      }
    }, 25); // Speed of typewriter

    return () => clearInterval(interval);
  }, [text]);

  const handleSkipOrContinue = () => {
    if (!isFinished) {
      // Skip writing animation, display all text immediately
      setDisplayedText(text);
      setIsFinished(true);
    } else {
      // Fade out and invoke complete callback
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        onComplete();
      });
    }
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.contentCard}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Incoming Intelligence Feed</Text>
          <View style={styles.glowDot} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.typewriterText}>
            {displayedText}
            {!isFinished && <Text style={styles.cursor}>|</Text>}
          </Text>
        </ScrollView>

        <TouchableOpacity style={styles.button} onPress={handleSkipOrContinue} activeOpacity={0.8}>
          <Text style={styles.buttonText}>
            {isFinished ? 'BEGIN INVESTIGATION' : 'TAP TO SKIP'}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5, 5, 8, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 9999,
  },
  contentCard: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME_COLORS.accent,
    padding: 24,
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    paddingBottom: 12,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME_COLORS.accent,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  glowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME_COLORS.accent,
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  scrollContent: {
    paddingVertical: 8,
  },
  typewriterText: {
    fontSize: 15,
    lineHeight: 24,
    color: THEME_COLORS.textMain,
    fontFamily: 'monospace',
    letterSpacing: 0.5,
  },
  cursor: {
    color: THEME_COLORS.accent,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#1E2230',
    borderColor: THEME_COLORS.accent,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 2,
  },
});
