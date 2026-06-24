import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';
import { ref, set, get, update, serverTimestamp } from 'firebase/database';
import { db, initAuth } from '../lib/firebase';
import { STAGES } from '../lib/gameData';
import { THEME_COLORS } from '../lib/constants';

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  // Initialise stages inside Firebase for the room
  const initializeStages = async (code: string) => {
    const updates: Record<string, any> = {};
    STAGES.forEach((stage) => {
      const cluesInit: Record<string, any> = {};
      Object.keys(stage.clues).forEach((clueId) => {
        cluesInit[clueId] = {
          found: false,
          foundBy: null,
          foundAt: null,
        };
      });

      const suspectsInit: Record<string, any> = {};
      Object.keys(stage.suspects).forEach((suspectId) => {
        suspectsInit[suspectId] = {
          accused: false,
          locked: false,
        };
      });

      const stageData: any = {
        clues: cluesInit,
        suspects: suspectsInit,
        accusation: {
          player1Choice: null,
          player2Choice: null,
          confirmed: false,
          wrong_count: 0,
        },
        solved: false,
        solvedAt: null,
      };

      // Stage 3 special item setup
      if (stage.id === 3) {
        stageData.items = {
          uv_torch: {
            heldBy: 'player2',
            transferring: false,
          },
        };
      }

      updates[`rooms/${code}/stage_${stage.id}`] = stageData;
    });

    await update(ref(db), updates);
  };

  const handleCreateRoom = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await initAuth();
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const roomRef = ref(db, `rooms/${code}`);

      await set(roomRef, {
        createdAt: serverTimestamp(),
        status: 'waiting',
        currentStage: 0,
        players: {
          player1: {
            uid: user.uid,
            name: 'Remy',
            role: 'analyst',
            platform: Platform.OS,
            isReady: false,
            lastSeen: serverTimestamp(),
          },
        },
      });

      await initializeStages(code);
      router.push(`/room/${code}/lobby` as any);
    } catch (err: any) {
      console.error('Create room error:', err);
      setError(err.message || 'Failed to create room.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError('Please enter a room code.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const user = await initAuth();
      const roomSnap = await get(ref(db, `rooms/${code}`));

      if (!roomSnap.exists()) {
        throw new Error('Intelligence room not found.');
      }

      const roomData = roomSnap.val();
      if (roomData.players?.player2) {
        throw new Error('Room is already full.');
      }

      const playerRef = ref(db, `rooms/${code}/players/player2`);
      await set(playerRef, {
        uid: user.uid,
        name: 'Luna',
        role: 'agent',
        platform: Platform.OS,
        isReady: false,
        lastSeen: serverTimestamp(),
      });

      router.push(`/room/${code}/lobby` as any);
    } catch (err: any) {
      console.error('Join room error:', err);
      setError(err.message || 'Failed to join room.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Text style={styles.gameTitle}>SHADOW CITY</Text>
          <Text style={styles.gameSubtitle}>ECHOES IN THE DARK</Text>
          <View style={styles.divider} />
          <Text style={styles.tagline}>A CO-OP INTELLIGENCE EXPERIMENT</Text>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {loading ? (
          <View style={styles.spinner}>
            <ActivityIndicator size="large" color={THEME_COLORS.primary} />
            <Text style={styles.loadingText}>SYNCHRONIZING FEED...</Text>
          </View>
        ) : (
          <View style={styles.actionContainer}>
            {!showJoinInput ? (
              <>
                <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateRoom} activeOpacity={0.8}>
                  <Text style={styles.btnText}>CREATE ANALYST FEED (REMY)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.secondaryBtn, { marginTop: 14 }]}
                  onPress={() => setShowJoinInput(true)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.btnText, { color: THEME_COLORS.secondary }]}>
                    JOIN FIELD AGENT FEED (LUNA)
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.joinForm}>
                <Text style={styles.inputLabel}>ENTER ROOM CODE</Text>
                <TextInput
                  style={styles.input}
                  placeholder="E.G. X7KP2M"
                  placeholderTextColor="rgba(255,255,255,0.2)"
                  value={joinCode}
                  onChangeText={setJoinCode}
                  autoCapitalize="characters"
                  maxLength={6}
                />

                <TouchableOpacity style={styles.confirmBtn} onPress={handleJoinRoom} activeOpacity={0.8}>
                  <Text style={styles.btnTextConfirm}>CONFIRM SYNC</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => {
                    setShowJoinInput(false);
                    setError(null);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.backBtnText}>BACK</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.darkBg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  gameTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 4,
    textShadowColor: THEME_COLORS.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  gameSubtitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: THEME_COLORS.secondary,
    letterSpacing: 3,
    marginTop: 4,
    textShadowColor: THEME_COLORS.secondary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  divider: {
    width: 60,
    height: 2,
    backgroundColor: THEME_COLORS.accent,
    marginVertical: 16,
  },
  tagline: {
    fontSize: 10,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 2,
  },
  errorText: {
    color: THEME_COLORS.secondary,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  spinner: {
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: THEME_COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  actionContainer: {
    width: '100%',
    maxWidth: 320,
  },
  primaryBtn: {
    backgroundColor: 'rgba(0, 243, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: THEME_COLORS.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: THEME_COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  secondaryBtn: {
    backgroundColor: 'rgba(255, 0, 85, 0.08)',
    borderWidth: 1.5,
    borderColor: THEME_COLORS.secondary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: THEME_COLORS.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  btnText: {
    color: THEME_COLORS.primary,
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 2,
  },
  joinForm: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 1.5,
    alignSelf: 'flex-start',
  },
  input: {
    width: '100%',
    backgroundColor: THEME_COLORS.cardBg,
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 4,
    textAlign: 'center',
  },
  confirmBtn: {
    width: '100%',
    backgroundColor: THEME_COLORS.secondary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: THEME_COLORS.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  btnTextConfirm: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 2,
  },
  backBtn: {
    paddingVertical: 8,
  },
  backBtnText: {
    color: THEME_COLORS.textMuted,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
