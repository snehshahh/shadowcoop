import React, { useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ref, update, serverTimestamp } from 'firebase/database';
import { db } from '../../../lib/firebase';
import { useGameStore } from '../../../lib/useGameStore';
import { usePlayer } from '../../../hooks/usePlayer';
import { THEME_COLORS } from '../../../lib/constants';
import { STAGES } from '../../../lib/gameData';

export default function WinScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const room = useGameStore((s) => s.room);
  const player = usePlayer();
  const setIntroComplete = useGameStore((s) => s.setTypewriterComplete);

  // Watch for next stage active transition and redirect
  useEffect(() => {
    if (room?.status === 'active') {
      // Reset typewriter intro flag for the new stage
      setIntroComplete(false);
      router.replace(`/room/${code}/game` as any);
    }
  }, [room?.status, room?.currentStage, code, router, setIntroComplete]);

  if (!room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.primary} />
        <Text style={styles.loadingText}>SYNCHRONIZING RESOLUTION GRIDS...</Text>
      </View>
    );
  }

  if (!player) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.secondary} />
        <Text style={styles.loadingText}>RESOLVING CREDENTIALS...</Text>
      </View>
    );
  }

  const stageIndex = room.currentStage ?? 0;
  const currentStage = STAGES[stageIndex];
  const isFinalStage = stageIndex === STAGES.length - 1;

  const handleNextStage = async () => {
    if (player.slot !== 'player1') return;

    try {
      if (isFinalStage) {
        // Complete the game
        await update(ref(db, `rooms/${code}`), {
          status: 'gameover',
        });
      } else {
        // Advance to next stage and set status to active
        await update(ref(db, `rooms/${code}`), {
          currentStage: stageIndex + 1,
          status: 'active',
          stageStartedAt: serverTimestamp(),
        });
      }
    } catch (e) {
      console.error('Error transitioning stage:', e);
    }
  };

  const handleReturnHome = async () => {
    // Navigate home
    router.dismissAll();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.successHeader}>
          <Text style={styles.emoji}>🔓</Text>
          <Text style={styles.successTitle}>CASE SOLVED</Text>
          <Text style={styles.successSubtitle}>TRANSCRIPT DECRYPTED SUCCESSFULLY</Text>
        </View>

        <View style={styles.dialogueBox}>
          <Text style={styles.dialogueTitle}>COMMUNICATION LOGS</Text>
          {currentStage.solveDialogue.map((line, idx) => {
            const isRemy = line.speaker === 'Remy';
            return (
              <View key={idx} style={[styles.dialogueLine, isRemy ? styles.remyLine : styles.lunaLine]}>
                <Text style={[styles.speakerName, { color: isRemy ? THEME_COLORS.primary : THEME_COLORS.secondary }]}>
                  {line.speaker}
                </Text>
                <Text style={styles.speakerText}>{line.text}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryText}>{currentStage.solveText}</Text>
        </View>

        <View style={styles.actionPanel}>
          {room.status === 'gameover' ? (
            <View style={styles.completedContainer}>
              <Text style={styles.completedTitle}>🏆 MISSION ACCOMPLISHED</Text>
              <Text style={styles.completedText}>
                You have successfully decrypted all 5 cases. Shadow City is finally free from the grip of the Neon Syndicate. Outstanding cooperation, detectives.
              </Text>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleReturnHome} activeOpacity={0.8}>
                <Text style={styles.primaryBtnText}>RETURN TO HEADQUARTERS</Text>
              </TouchableOpacity>
            </View>
          ) : player.slot === 'player1' ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={handleNextStage} activeOpacity={0.8}>
              <Text style={styles.primaryBtnText}>
                {isFinalStage ? 'TERMINATE DOSSIER' : `PROCEED TO CASE 0${stageIndex + 2}`}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.waitingBanner}>
              <ActivityIndicator size="small" color={THEME_COLORS.secondary} style={{ marginRight: 8 }} />
              <Text style={styles.waitingText}>Awaiting Remy to initialize next case feed...</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.darkBg,
  },
  center: {
    flex: 1,
    backgroundColor: THEME_COLORS.darkBg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: THEME_COLORS.textMuted,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  successHeader: {
    alignItems: 'center',
    marginVertical: 24,
  },
  emoji: {
    fontSize: 44,
    color: THEME_COLORS.success,
    marginBottom: 8,
    textShadowColor: THEME_COLORS.success,
    textShadowRadius: 10,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: THEME_COLORS.success,
    letterSpacing: 3,
  },
  successSubtitle: {
    fontSize: 9,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  dialogueBox: {
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: 18,
    marginVertical: 12,
  },
  dialogueTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 2,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    paddingBottom: 8,
  },
  dialogueLine: {
    marginVertical: 6,
    paddingLeft: 8,
    borderLeftWidth: 2,
  },
  remyLine: {
    borderLeftColor: THEME_COLORS.primary,
  },
  lunaLine: {
    borderLeftColor: THEME_COLORS.secondary,
  },
  speakerName: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 2,
  },
  speakerText: {
    fontSize: 12,
    color: THEME_COLORS.textMain,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  summaryBox: {
    backgroundColor: 'rgba(57, 255, 20, 0.05)',
    borderColor: 'rgba(57, 255, 20, 0.15)',
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginVertical: 8,
  },
  summaryText: {
    fontSize: 12,
    color: '#FFF',
    textAlign: 'center',
    fontWeight: 'bold',
    lineHeight: 18,
  },
  actionPanel: {
    marginTop: 24,
  },
  primaryBtn: {
    backgroundColor: THEME_COLORS.success,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME_COLORS.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  primaryBtnText: {
    color: THEME_COLORS.darkBg,
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 2,
  },
  waitingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  waitingText: {
    fontSize: 11,
    color: THEME_COLORS.textMuted,
    fontStyle: 'italic',
  },
  completedContainer: {
    alignItems: 'center',
    gap: 16,
  },
  completedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: THEME_COLORS.warning,
    letterSpacing: 1,
  },
  completedText: {
    fontSize: 12,
    color: THEME_COLORS.textMuted,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
});
