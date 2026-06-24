import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ref, update, serverTimestamp } from 'firebase/database';
import { db } from '../../../lib/firebase';
import { useGameStore } from '../../../lib/useGameStore';
import { usePlayer } from '../../../hooks/usePlayer';
import { useClues } from '../../../hooks/useClues';
import { usePingListener, PING_TYPES } from '../../../hooks/usePings';
import { StageTitle } from '../../../components/ui/StageTitle';
import { TimerBar } from '../../../components/game/TimerBar';
import { SceneMap } from '../../../components/game/SceneMap';
import { PingBar } from '../../../components/game/PingBar';
import { DossierPanel } from '../../../components/game/DossierPanel';
import { ItemTransfer } from '../../../components/game/ItemTransfer';
import { JointRoomFlash } from '../../../components/game/JointRoomFlash';
import { NarrativeOverlay } from '../../../components/ui/NarrativeOverlay';
import { THEME_COLORS } from '../../../lib/constants';
import { STAGES } from '../../../lib/gameData';

export default function GameScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const room = useGameStore((s) => s.room);
  const player = usePlayer();
  const { collectClue } = useClues(code || null);

  const localError = useGameStore((s) => s.localError);
  const setLocalError = useGameStore((s) => s.setLocalError);
  const showIntro = useGameStore((s) => !s.typewriterComplete);
  const setIntroComplete = useGameStore((s) => s.setTypewriterComplete);

  const [activePing, setActivePing] = useState<string | null>(null);

  // Monitor case status, if solved redirect to win screen
  useEffect(() => {
    if (room?.status === 'solved') {
      router.replace(`/room/${code}/win` as any);
    }
  }, [room?.status, code, router]);

  // Monitor local error alerts
  useEffect(() => {
    if (localError) {
      const timer = setTimeout(() => {
        setLocalError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [localError, setLocalError]);

  // Set up quick ping alerts from partner
  usePingListener(code || null, player?.slot, (ping) => {
    const sender = ping.from === 'player1' ? 'Remy' : 'Luna';
    const message = PING_TYPES[ping.type] || ping.type;
    setActivePing(`${sender}: ${message}`);

    const timer = setTimeout(() => {
      setActivePing(null);
    }, 4000);

    return () => clearTimeout(timer);
  });

  if (!room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.primary} />
        <Text style={styles.loadingText}>SYNCHRONIZING SECURE LINK...</Text>
      </View>
    );
  }

  if (!player) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.secondary} />
        <Text style={styles.loadingText}>RESOLVING PLAYER METADATA...</Text>
      </View>
    );
  }

  const stageIndex = room.currentStage ?? 0;
  const currentStage = STAGES[stageIndex];

  // Set local position room coordinate in Firebase
  const handleRoomSelect = async (roomName: string) => {
    try {
      await update(ref(db, `rooms/${code}/players/${player.slot}/position`), {
        room: roomName,
        x: Math.random() * 0.4 + 0.3, // slight drift inside room
        y: Math.random() * 0.4 + 0.3,
      });
    } catch (e) {
      console.error('Movement error:', e);
    }
  };

  const handleClueSelect = async (clueId: string) => {
    await collectClue(clueId);
  };

  // Remy triggers UV scan to unlock c5 in Stage 3
  const handleUseUVTorch = async () => {
    try {
      await update(ref(db, `rooms/${code}/stage_3/clues/c5`), {
        found: true,
        foundBy: 'player1',
        foundAt: serverTimestamp(),
      });
    } catch (e) {
      console.error('UV scan error:', e);
    }
  };

  const p1Room = room.players?.player1?.position?.room;
  const p2Room = room.players?.player2?.position?.room;

  return (
    <SafeAreaView style={styles.container}>
      {/* Narrative overlay shown at stage start */}
      {showIntro && (
        <NarrativeOverlay
          text={currentStage.openingNarration}
          onComplete={() => setIntroComplete(true)}
        />
      )}

      {/* Joint room co-op entry flash */}
      <JointRoomFlash player1Room={p1Room} player2Room={p2Room} />

      {/* System alert notifications (Local Error or Partner Ping) */}
      {activePing && (
        <View style={[styles.alertContainer, styles.alertPing]}>
          <Text style={styles.alertText}>{activePing}</Text>
        </View>
      )}

      {localError && (
        <View style={[styles.alertContainer, styles.alertError]}>
          <Text style={styles.alertText}>{localError}</Text>
        </View>
      )}

      {/* Main HUD Scroll */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Stage Header */}
        <StageTitle
          id={stageIndex}
          name={currentStage.name}
          location={currentStage.location}
          time={currentStage.time}
        />

        {/* Global Synced Timer */}
        <TimerBar />

        {/* Item transfer mechanic banner */}
        <ItemTransfer roomCode={code || ''} roomData={room} mySlot={player.slot} />

        {/* Top-down Scene Map */}
        <SceneMap
          roomCode={code || ''}
          roomData={room}
          onRoomSelect={handleRoomSelect}
          onClueSelect={handleClueSelect}
        />

        {/* Proceed to solve interrogation trigger */}
        <View style={styles.solveSection}>
          <TouchableOpacity
            style={styles.solveBtn}
            onPress={() => router.push(`/room/${code}/solve` as any)}
            activeOpacity={0.8}
          >
            <Text style={styles.solveBtnText}>⚖️ ENTER INTERROGATION ROOM</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Quick Pings Tray */}
      <PingBar roomCode={code || ''} mySlot={player.slot} />

      {/* Case Dossier Panel (Slide-up drawer) */}
      <DossierPanel roomData={room} onUseUVTorch={handleUseUVTorch} />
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
    paddingBottom: 20,
  },
  alertContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  alertPing: {
    backgroundColor: 'rgba(0, 243, 255, 0.15)',
    borderColor: THEME_COLORS.primary,
  },
  alertError: {
    backgroundColor: 'rgba(255, 0, 85, 0.15)',
    borderColor: THEME_COLORS.secondary,
  },
  alertText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  solveSection: {
    paddingHorizontal: 16,
    marginVertical: 16,
  },
  solveBtn: {
    backgroundColor: 'rgba(160, 32, 240, 0.12)',
    borderColor: THEME_COLORS.accent,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  solveBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
});
