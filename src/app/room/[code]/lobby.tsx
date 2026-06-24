import React, { useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ref, update, serverTimestamp } from 'firebase/database';
import { db } from '../../../lib/firebase';
import { useGameStore } from '../../../lib/useGameStore';
import { usePlayer } from '../../../hooks/usePlayer';
import { RoomCodeDisplay } from '../../../components/ui/RoomCodeDisplay';
import { PlayerStatus } from '../../../components/ui/PlayerStatus';
import { THEME_COLORS } from '../../../lib/constants';

export default function LobbyScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const room = useGameStore((s) => s.room);
  const player = usePlayer();

  useEffect(() => {
    if (room?.status === 'active') {
      router.replace(`/room/${code}/game` as any);
    }
  }, [room?.status, code, router]);

  if (!room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.primary} />
        <Text style={styles.loadingText}>RESOLVING ROOM SIGNALS...</Text>
      </View>
    );
  }

  if (!player) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.secondary} />
        <Text style={styles.loadingText}>ASSIGNING ENCRYPTION SLOTS...</Text>
      </View>
    );
  }

  const p1 = room.players?.player1;
  const p2 = room.players?.player2;
  const myState = player.slot === 'player1' ? p1 : p2;
  const bothConnected = p1 && p2;
  const bothReady = p1?.isReady && p2?.isReady;

  const toggleReady = async () => {
    try {
      await update(ref(db, `rooms/${code}/players/${player.slot}`), {
        isReady: !myState?.isReady,
      });
    } catch (e) {
      console.error('Error toggling ready status:', e);
    }
  };

  const handleLaunchGame = async () => {
    if (player.slot !== 'player1' || !bothReady) return;
    try {
      await update(ref(db, `rooms/${code}`), {
        status: 'active',
        stageStartedAt: serverTimestamp(),
      });
    } catch (e) {
      console.error('Error launching game:', e);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.lobbyTitle}>INTELLIGENCE ANTE-ROOM</Text>
        <Text style={styles.lobbySubtitle}>Establish secure links before entering database zones</Text>
      </View>

      <RoomCodeDisplay code={code || ''} />

      <PlayerStatus player1={p1} player2={p2} />

      <View style={styles.readyPanel}>
        <TouchableOpacity
          style={[styles.readyBtn, myState?.isReady ? styles.readyBtnActive : styles.readyBtnInactive]}
          onPress={toggleReady}
          activeOpacity={0.8}
        >
          <Text style={styles.readyBtnText}>
            {myState?.isReady ? 'DISCONNECT COMBAT READY' : 'MARK READY FOR FIELD'}
          </Text>
        </TouchableOpacity>

        {bothConnected ? (
          player.slot === 'player1' ? (
            <TouchableOpacity
              style={[styles.launchBtn, !bothReady && styles.launchBtnDisabled]}
              disabled={!bothReady}
              onPress={handleLaunchGame}
              activeOpacity={0.8}
            >
              <Text style={[styles.launchBtnText, !bothReady && { color: THEME_COLORS.textMuted }]}>
                {bothReady ? 'LAUNCH TRANSMISSION' : 'AWAITING AGENT CONFIRMATION'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.lunaWaitingBanner}>
              <Text style={styles.lunaWaitingText}>
                {bothReady
                  ? 'COMMUNICATION HUB TUNING... WAITING FOR REMY'
                  : 'AWAITING SYNC FROM BOTH DEVISES'}
              </Text>
            </View>
          )
        ) : (
          <View style={styles.waitingBanner}>
            <ActivityIndicator size="small" color={THEME_COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={styles.waitingBannerText}>Awaiting partner connection...</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.darkBg,
    padding: 16,
    justifyContent: 'space-between',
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
    marginTop: 40,
  },
  lobbyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 3,
  },
  lobbySubtitle: {
    fontSize: 10,
    color: THEME_COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  readyPanel: {
    marginBottom: 40,
    gap: 14,
  },
  readyBtn: {
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  readyBtnActive: {
    backgroundColor: 'rgba(57, 255, 20, 0.08)',
    borderColor: THEME_COLORS.success,
  },
  readyBtnInactive: {
    backgroundColor: 'rgba(255, 234, 0, 0.08)',
    borderColor: THEME_COLORS.warning,
  },
  readyBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  launchBtn: {
    backgroundColor: THEME_COLORS.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME_COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  launchBtnDisabled: {
    backgroundColor: '#1E2230',
    borderColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    shadowOpacity: 0,
    elevation: 0,
  },
  launchBtnText: {
    color: THEME_COLORS.darkBg,
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 2,
  },
  waitingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  waitingBannerText: {
    fontSize: 11,
    color: THEME_COLORS.textMuted,
    fontStyle: 'italic',
  },
  lunaWaitingBanner: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  lunaWaitingText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 1,
  },
});
