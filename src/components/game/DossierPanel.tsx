import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Animated, Dimensions } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';
import { STAGES } from '../../lib/gameData';
import { usePlayer } from '../../hooks/usePlayer';

interface DossierPanelProps {
  roomData: any;
  onUseUVTorch?: () => void;
}

export function DossierPanel({ roomData, onUseUVTorch }: DossierPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const player = usePlayer();
  const stageIndex = roomData?.currentStage ?? 0;
  const currentStage = STAGES[stageIndex];

  if (!player || !roomData) return null;

  const currentStageData = roomData[`stage_${stageIndex}`] || {};
  const cluesState = currentStageData.clues || {};
  const itemsState = currentStageData.items || {};

  // Check if UV torch is held by Remy (player1)
  const isUVTorchHeldByMe = itemsState.uv_torch?.heldBy === player.slot;

  // Count found clues
  const clueList = Object.values(currentStage.clues);
  const foundCount = clueList.filter((clue) => cluesState[clue.id]?.found).length;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.toggleBtn}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.8}
      >
        <Text style={styles.toggleText}>
          📋 CASE DOSSIER ({foundCount}/{clueList.length} FOUND)
        </Text>
        <Text style={styles.arrowIcon}>{isOpen ? '▼' : '▲'}</Text>
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.drawer}>
          {stageIndex === 3 && player.slot === 'player1' && isUVTorchHeldByMe && (
            <View style={styles.uvPanel}>
              <Text style={styles.uvTitle}>⚠️ SYSTEM MECHANIC DETECTED</Text>
              <Text style={styles.uvText}>
                Luna sent you the UV Torch. Use the scan tool to audit the secure log records.
              </Text>
              <TouchableOpacity
                style={styles.uvButton}
                onPress={onUseUVTorch}
                activeOpacity={0.8}
              >
                <Text style={styles.uvButtonText}>⚡ TRIGGER UV SCAN</Text>
              </TouchableOpacity>
            </View>
          )}

          <ScrollView style={styles.clueList} contentContainerStyle={styles.clueListContent}>
            {clueList.map((clue) => {
              const fileClue = cluesState[clue.id] || {};
              const isFound = fileClue.found;

              return (
                <View
                  key={clue.id}
                  style={[styles.clueCard, isFound ? styles.clueCardFound : styles.clueCardLocked]}
                >
                  <View style={styles.clueHeader}>
                    <Text style={styles.clueEmoji}>{isFound ? clue.emoji : '🔒'}</Text>
                    <Text style={[styles.clueLabel, isFound ? {} : { color: THEME_COLORS.textMuted }]}>
                      {isFound ? clue.label : 'UNRESOLVED CLUE'}
                    </Text>
                  </View>
                  <Text style={styles.clueHint}>
                    {isFound
                      ? clue.hint
                      : clue.requiresBoth
                      ? 'Requires both Remy and Luna to gather this together.'
                      : 'Scan rooms to discover this intelligence.'}
                  </Text>
                  {isFound && (
                    <Text style={styles.clueMetadata}>
                      Collected by: {fileClue.foundBy === 'player1' ? 'Remy (Analyst)' : 'Luna (Agent)'}
                    </Text>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const { height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME_COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  toggleBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#161922',
  },
  toggleText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME_COLORS.primary,
    letterSpacing: 1.5,
  },
  arrowIcon: {
    color: THEME_COLORS.primary,
    fontSize: 12,
  },
  drawer: {
    height: height * 0.4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  uvPanel: {
    backgroundColor: 'rgba(160, 32, 240, 0.15)',
    borderWidth: 1,
    borderColor: THEME_COLORS.accent,
    borderRadius: 8,
    margin: 12,
    padding: 12,
  },
  uvTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: THEME_COLORS.accent,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  uvText: {
    fontSize: 11,
    color: THEME_COLORS.textMain,
    lineHeight: 16,
    marginBottom: 10,
  },
  uvButton: {
    backgroundColor: THEME_COLORS.accent,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  uvButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
  },
  clueList: {
    flex: 1,
  },
  clueListContent: {
    padding: 12,
    gap: 8,
  },
  clueCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  clueCardFound: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  clueCardLocked: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.02)',
    borderStyle: 'dashed',
  },
  clueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  clueEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  clueLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
  },
  clueHint: {
    fontSize: 11,
    color: THEME_COLORS.textMuted,
    lineHeight: 16,
  },
  clueMetadata: {
    fontSize: 9,
    fontStyle: 'italic',
    color: THEME_COLORS.textMuted,
    marginTop: 6,
    textAlign: 'right',
  },
});
