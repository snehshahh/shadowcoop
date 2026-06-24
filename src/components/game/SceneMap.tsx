import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';
import { usePlayer } from '../../hooks/usePlayer';
import { STAGES } from '../../lib/gameData';
import { PlayerToken } from './PlayerToken';
import { ClueObject } from './ClueObject';

interface SceneMapProps {
  roomCode: string;
  roomData: any;
  onRoomSelect: (roomName: string) => void;
  onClueSelect: (clueId: string) => void;
}

export function SceneMap({ roomCode, roomData, onRoomSelect, onClueSelect }: SceneMapProps) {
  const player = usePlayer();
  const stageIndex = roomData?.currentStage ?? 0;
  const currentStage = STAGES[stageIndex];

  if (!player || !roomData) return null;

  const player1Room = roomData.players?.player1?.position?.room;
  const player2Room = roomData.players?.player2?.position?.room;

  // Helper to format room names
  const formatRoomName = (name: string) => {
    return name
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>MAP FEED</Text>
      <View style={styles.grid}>
        {currentStage.rooms.map((roomName) => {
          const allowedPlayers = currentStage.roomAccess[roomName] || [];
          const isAccessible = allowedPlayers.includes(player.slot);
          const p1Here = player1Room === roomName;
          const p2Here = player2Room === roomName;
          const isPlayerHere = player.slot === 'player1' ? p1Here : p2Here;

          // Find clues in this room
          const cluesInRoom = Object.values(currentStage.clues).filter(
            (clue) => clue.location === roomName
          );

          return (
            <TouchableOpacity
              key={roomName}
              style={[
                styles.roomCard,
                isPlayerHere && styles.roomCardActive,
                !isAccessible && styles.roomCardLocked,
              ]}
              disabled={!isAccessible}
              onPress={() => onRoomSelect(roomName)}
              activeOpacity={0.8}
            >
              <View style={styles.roomHeader}>
                <Text
                  style={[
                    styles.roomNameText,
                    isPlayerHere ? { color: THEME_COLORS.primary } : {},
                    !isAccessible ? { color: THEME_COLORS.textMuted } : {},
                  ]}
                >
                  {formatRoomName(roomName)}
                </Text>
                {!isAccessible && <Text style={styles.lockIcon}>🔒</Text>}
              </View>

              {/* Player tokens in this room */}
              <View style={styles.tokenContainer}>
                {p1Here && (
                  <PlayerToken
                    name="Remy"
                    role="Analyst"
                    color={THEME_COLORS.primary}
                    isMe={player.slot === 'player1'}
                  />
                )}
                {p2Here && (
                  <PlayerToken
                    name="Luna"
                    role="Agent"
                    color={THEME_COLORS.secondary}
                    isMe={player.slot === 'player2'}
                  />
                )}
              </View>

              {/* Clues in this room */}
              <View style={styles.clueContainer}>
                {cluesInRoom.map((clue) => {
                  const firebaseClueState = roomData[`stage_${stageIndex}`]?.clues?.[clue.id];
                  const isFound = firebaseClueState?.found ?? false;

                  if (isFound) return null;

                  return (
                    <ClueObject
                      key={clue.id}
                      id={clue.id}
                      emoji={clue.emoji}
                      label={clue.label}
                      onPress={() => onClueSelect(clue.id)}
                    />
                  );
                })}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME_COLORS.textMuted,
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  roomCard: {
    width: (width - 44) / 2, // 2-column list responsive
    minHeight: 120,
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 12,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  roomCardActive: {
    borderColor: THEME_COLORS.primary,
    shadowColor: THEME_COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  roomCardLocked: {
    backgroundColor: '#07090C',
    borderColor: 'rgba(255, 255, 255, 0.02)',
    opacity: 0.65,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomNameText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
    letterSpacing: 0.5,
  },
  lockIcon: {
    fontSize: 12,
  },
  tokenContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 10,
  },
  clueContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
