import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ref, update } from 'firebase/database';
import { db } from '../../lib/firebase';
import { THEME_COLORS } from '../../lib/constants';

interface ItemTransferProps {
  roomCode: string;
  roomData: any;
  mySlot: 'player1' | 'player2';
}

export function ItemTransfer({ roomCode, roomData, mySlot }: ItemTransferProps) {
  const stage = roomData?.currentStage ?? 0;

  // This mechanic is only active in Stage 3 (index 3)
  if (stage !== 3 || !roomData) return null;

  const itemState = roomData[`stage_${stage}`]?.items?.uv_torch;
  if (!itemState) return null;

  const { heldBy, transferring } = itemState;

  const handleTransfer = async () => {
    try {
      // Transfer to player1 (Remy)
      await update(ref(db, `rooms/${roomCode}/stage_${stage}/items/uv_torch`), {
        heldBy: 'player1',
        transferring: true,
      });

      // Reset transferring after 2 seconds (animation time)
      setTimeout(async () => {
        await update(ref(db, `rooms/${roomCode}/stage_${stage}/items/uv_torch`), {
          transferring: false,
        });
      }, 2000);
    } catch (e) {
      console.error('Error transferring item:', e);
    }
  };

  // 1. Overlay when the transfer animation is in progress
  if (transferring) {
    return (
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <ActivityIndicator size="large" color={THEME_COLORS.accent} />
          <Text style={styles.modalTitle}>DATA ENCRYPTED TRANSFER</Text>
          <Text style={styles.modalText}>
            {mySlot === 'player2'
              ? 'Sending UV Torch signature over safe frequency...'
              : 'Incoming UV Torch feed. Synchronizing scan protocols...'}
          </Text>
        </View>
      </View>
    );
  }

  // 2. Luna (player2) holds the torch and can send it to Remy
  if (mySlot === 'player2' && heldBy === 'player2') {
    return (
      <View style={styles.bannerContainer}>
        <View style={styles.bannerInfo}>
          <Text style={styles.emoji}>🔦</Text>
          <View style={styles.textCol}>
            <Text style={styles.bannerTitle}>UV TORCH DETECTED</Text>
            <Text style={styles.bannerDesc}>Send it to Remy so he can scan dossier logs.</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.sendButton} onPress={handleTransfer} activeOpacity={0.8}>
          <Text style={styles.sendButtonText}>SEND TO REMY</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 3. Remy (player1) is waiting for Luna to find or send the torch
  if (mySlot === 'player1' && heldBy === 'player2') {
    return (
      <View style={styles.bannerContainerPending}>
        <Text style={styles.bannerTitlePending}>🔍 SECURE FREQUENCY WAITING</Text>
        <Text style={styles.bannerDescPending}>
          Luna found a UV Torch in the Server Room. Waiting for her to transmit the beam frequency.
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5, 5, 8, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
  },
  modalCard: {
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: THEME_COLORS.accent,
    padding: 24,
    width: '80%',
    alignItems: 'center',
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME_COLORS.accent,
    letterSpacing: 2,
    marginTop: 16,
    marginBottom: 8,
  },
  modalText: {
    fontSize: 11,
    color: THEME_COLORS.textMain,
    textAlign: 'center',
    lineHeight: 16,
  },
  bannerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(160, 32, 240, 0.15)',
    borderWidth: 1,
    borderColor: THEME_COLORS.accent,
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  bannerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  emoji: {
    fontSize: 24,
    marginRight: 10,
  },
  textCol: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: THEME_COLORS.accent,
    letterSpacing: 1,
  },
  bannerDesc: {
    fontSize: 10,
    color: THEME_COLORS.textMain,
    marginTop: 2,
  },
  sendButton: {
    backgroundColor: THEME_COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  sendButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  bannerContainerPending: {
    backgroundColor: 'rgba(255, 234, 0, 0.08)',
    borderWidth: 1,
    borderColor: THEME_COLORS.warning,
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  bannerTitlePending: {
    fontSize: 11,
    fontWeight: 'bold',
    color: THEME_COLORS.warning,
    letterSpacing: 1,
  },
  bannerDescPending: {
    fontSize: 10,
    color: THEME_COLORS.textMain,
    marginTop: 4,
    lineHeight: 14,
  },
});
