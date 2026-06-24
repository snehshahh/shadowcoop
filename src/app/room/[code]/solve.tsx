import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, ActivityIndicator, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useGameStore } from '../../../lib/useGameStore';
import { usePlayer } from '../../../hooks/usePlayer';
import { useSuspects } from '../../../hooks/useSuspects';
import { SuspectCard } from '../../../components/game/SuspectCard';
import { THEME_COLORS } from '../../../lib/constants';
import { STAGES } from '../../../lib/gameData';

export default function SolveScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const room = useGameStore((s) => s.room);
  const player = usePlayer();
  const { selectAccusation, verifyAccusations, resetLockout } = useSuspects(code || null);

  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);

  const stageIndex = room?.currentStage ?? 0;
  const currentStage = STAGES[stageIndex];
  const accusation = room?.[`stage_${stageIndex}`]?.accusation;

  // Auto-redirect if stage resolved/solved
  useEffect(() => {
    if (room?.status === 'solved') {
      router.replace(`/room/${code}/win` as any);
    }
  }, [room?.status, code, router]);

  // Run validation on Remy's (player1) end once choices align
  useEffect(() => {
    if (player?.slot === 'player1') {
      verifyAccusations();
    }
  }, [accusation?.player1Choice, accusation?.player2Choice, player?.slot]);

  // Handle wrong choice lockout timer countdown
  useEffect(() => {
    if (!accusation?.lockoutStartedAt) {
      setLockoutTimeLeft(0);
      return;
    }

    const tick = () => {
      const elapsed = (Date.now() - accusation.lockoutStartedAt) / 1000;
      const remaining = Math.max(0, 90 - elapsed);
      setLockoutTimeLeft(Math.floor(remaining));

      if (remaining <= 0) {
        clearInterval(interval);
        // Reset the lockout once duration expired
        resetLockout();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [accusation?.lockoutStartedAt, resetLockout]);

  if (!room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.primary} />
        <Text style={styles.loadingText}>SYNCHRONIZING INTERROGATION GRID...</Text>
      </View>
    );
  }

  if (!player) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.secondary} />
        <Text style={styles.loadingText}>LOADING DECRYPTOR KEY...</Text>
      </View>
    );
  }

  const isLockoutActive = lockoutTimeLeft > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>INTERROGATION ROOM</Text>
        <Text style={styles.subtitle}>Coordinate with your partner to accuse the correct culprit</Text>
      </View>

      {isLockoutActive ? (
        <View style={styles.lockoutContainer}>
          <Text style={styles.lockoutTitle}>⚠️ SYSTEM TERMINAL LOCKOUT</Text>
          <Text style={styles.lockoutText}>
            Wrong accusation filed. Decryption grids have scrambled. Please coordinate and verify clue details.
          </Text>
          <View style={styles.timerCircle}>
            <Text style={styles.timerText}>{lockoutTimeLeft}</Text>
            <Text style={styles.timerSubText}>SECONDS</Text>
          </View>
          <Text style={styles.lockoutWarning}>Secure links will re-establish once countdown terminates.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.instructionCard}>
            <Text style={styles.instructionTitle}>⚖️ CO-OP VERIFICATION REQUIRED</Text>
            <Text style={styles.instructionText}>
              Both Remy and Luna must submit an accusation for the same suspect to lock in the warrant. If the match is correct, the case resolves. A mismatch will cause a 90-second lockdown.
            </Text>
          </View>

          {Object.entries(currentStage.suspects).map(([id, suspect]) => {
            return (
              <SuspectCard
                key={id}
                id={id}
                name={suspect.name}
                emoji={suspect.emoji}
                description={suspect.description}
                player1Choice={accusation?.player1Choice ?? null}
                player2Choice={accusation?.player2Choice ?? null}
                mySlot={player.slot}
                onSelect={() => selectAccusation(id)}
                lockoutActive={isLockoutActive}
              />
            );
          })}
        </ScrollView>
      )}

      {!isLockoutActive && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.backBtnText}>◀ RETURN TO MAP</Text>
          </TouchableOpacity>
        </View>
      )}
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
  header: {
    alignItems: 'center',
    marginVertical: 18,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 10,
    color: THEME_COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  instructionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  instructionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
    letterSpacing: 1,
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 11,
    color: THEME_COLORS.textMuted,
    lineHeight: 16,
  },
  lockoutContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  lockoutTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME_COLORS.secondary,
    letterSpacing: 1.5,
    marginBottom: 12,
    textShadowColor: THEME_COLORS.secondary,
    textShadowRadius: 6,
  },
  lockoutText: {
    fontSize: 12,
    color: THEME_COLORS.textMain,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
    marginBottom: 30,
  },
  timerCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: THEME_COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: THEME_COLORS.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  timerText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: THEME_COLORS.secondary,
    fontFamily: 'monospace',
  },
  timerSubText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 1,
    marginTop: 2,
  },
  lockoutWarning: {
    fontSize: 10,
    color: THEME_COLORS.textMuted,
    fontStyle: 'italic',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: {
    backgroundColor: '#161922',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  backBtnText: {
    color: THEME_COLORS.textMain,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
});
