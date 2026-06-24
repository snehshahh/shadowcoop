import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME_COLORS } from '../../lib/constants';

interface PlayerInfo {
  name: string;
  role: string;
  platform: string;
  isReady: boolean;
  uid?: string;
}

interface PlayerStatusProps {
  player1?: PlayerInfo;
  player2?: PlayerInfo;
}

export function PlayerStatus({ player1, player2 }: PlayerStatusProps) {
  const renderPlayerCard = (player: PlayerInfo | undefined, defaultName: string, roleName: string, accentColor: string) => {
    const isJoined = !!player;

    return (
      <View style={[styles.card, isJoined ? { borderColor: accentColor } : styles.emptyCard]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.avatarText, { color: accentColor }]}>
            {roleName === 'Analyst' ? '🕵️‍♂️' : '🕵️‍♀️'}
          </Text>
          <Text style={[styles.roleLabel, { color: accentColor }]}>{roleName.toUpperCase()}</Text>
        </View>

        <Text style={styles.playerName}>
          {isJoined ? player.name : `Waiting for ${defaultName}...`}
        </Text>

        {isJoined ? (
          <View style={styles.details}>
            <Text style={styles.platform}>
              Platform: <Text style={styles.platformVal}>{player.platform?.toUpperCase()}</Text>
            </Text>
            <View style={[styles.statusBadge, player.isReady ? styles.readyBadge : styles.notReadyBadge]}>
              <Text style={styles.statusText}>{player.isReady ? 'READY' : 'PREPARING'}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.loadingSpinner}>
            <Text style={styles.waitingText}>Connecting agent feed...</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderPlayerCard(player1, 'Remy', 'Analyst', THEME_COLORS.primary)}
      <View style={styles.vsContainer}>
        <Text style={styles.vsText}>LINK</Text>
      </View>
      {renderPlayerCard(player2, 'Luna', 'Agent', THEME_COLORS.secondary)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
    marginVertical: 15,
  },
  card: {
    flex: 1,
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    minHeight: 140,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  emptyCard: {
    borderColor: '#2D323E',
    borderStyle: 'dashed',
    backgroundColor: '#0F111A',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarText: {
    fontSize: 22,
  },
  roleLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME_COLORS.textMain,
    marginVertical: 6,
  },
  details: {
    gap: 8,
  },
  platform: {
    fontSize: 10,
    color: THEME_COLORS.textMuted,
  },
  platformVal: {
    fontWeight: 'bold',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  readyBadge: {
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    borderWidth: 0.5,
    borderColor: THEME_COLORS.success,
  },
  notReadyBadge: {
    backgroundColor: 'rgba(255, 234, 0, 0.15)',
    borderWidth: 0.5,
    borderColor: THEME_COLORS.warning,
  },
  statusText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
  },
  vsContainer: {
    paddingHorizontal: 8,
  },
  vsText: {
    fontSize: 10,
    fontWeight: '900',
    color: THEME_COLORS.textMuted,
    letterSpacing: 2,
  },
  loadingSpinner: {
    height: 35,
    justifyContent: 'center',
  },
  waitingText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: THEME_COLORS.textMuted,
  },
});
