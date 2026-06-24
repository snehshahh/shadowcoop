import { DarkTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { initAuth } from '../lib/firebase';
import { THEME_COLORS } from '../lib/constants';

export default function RootLayout() {
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigError, setIsConfigError] = useState(false);

  const attemptAuth = () => {
    setError(null);
    setIsConfigError(false);
    initAuth()
      .then(() => setAuthed(true))
      .catch((err: any) => {
        console.error("Auth init failure:", err);
        const errMsg = err?.message || "";
        const isConfig =
          errMsg.includes("auth/configuration-not-found") || err?.code === "auth/configuration-not-found" ||
          errMsg.includes("auth/admin-restricted-operation") || err?.code === "auth/admin-restricted-operation";

        if (isConfig) {
          setIsConfigError(true);
        }
        setError(errMsg || "Failed to connect to Shadow City feeds.");
      });
  };

  useEffect(() => {
    attemptAuth();
  }, []);

  if (error) {
    if (isConfigError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorHeader}>⚠️ FIREBASE AUTHENTICATION CONFIGURATION</Text>
          <Text style={styles.errorSubheader}>
            Your Firebase project settings are restricting user registration. Please check the following:
          </Text>

          <View style={styles.stepsBox}>
            <Text style={styles.stepText}>
              <Text style={styles.highlight}>A. Enable Anonymous Provider:</Text>{"\n"}
              Go to <Text style={styles.highlight}>Authentication &gt; Sign-in method</Text>. Toggle <Text style={styles.highlight}>Anonymous</Text> to Enabled and click <Text style={styles.highlight}>Save</Text>.
            </Text>

            <Text style={styles.stepText}>
              <Text style={styles.highlight}>B. Allow Registration Actions:</Text>{"\n"}
              Go to <Text style={styles.highlight}>Authentication &gt; Settings</Text> tab. Under <Text style={styles.highlight}>User actions</Text>, ensure the checkbox <Text style={styles.highlight}>"Enable create (sign up)"</Text> is checked.
            </Text>
          </View>

          <TouchableOpacity style={styles.retryBtn} onPress={attemptAuth} activeOpacity={0.8}>
            <Text style={styles.retryBtnText}>RETRY CONNECTION</Text>
          </TouchableOpacity>

          <Text style={styles.errorFooter}>
            Once enabled, tap retry or reload the app to connect the game feed.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={[styles.retryBtn, { width: 200 }]} onPress={attemptAuth} activeOpacity={0.8}>
          <Text style={styles.retryBtnText}>RETRY CONNECTION</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!authed) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={THEME_COLORS.primary} />
        <Text style={styles.loadingText}>BOOTING DECRYPTED GRID...</Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={DarkTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: THEME_COLORS.darkBg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="room/[code]" />
      </Stack>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: THEME_COLORS.darkBg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: THEME_COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  errorText: {
    color: THEME_COLORS.secondary,
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: THEME_COLORS.darkBg,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  errorHeader: {
    color: THEME_COLORS.secondary,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: THEME_COLORS.secondary,
    textShadowRadius: 6,
  },
  errorSubheader: {
    color: THEME_COLORS.textMain,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 10,
  },
  stepsBox: {
    backgroundColor: THEME_COLORS.cardBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    padding: 18,
    gap: 14,
  },
  stepText: {
    color: '#E0E5EC',
    fontSize: 12,
    lineHeight: 18,
  },
  link: {
    color: THEME_COLORS.primary,
    textDecorationLine: 'underline',
    fontWeight: 'bold',
  },
  highlight: {
    color: THEME_COLORS.primary,
    fontWeight: 'bold',
  },
  errorFooter: {
    color: THEME_COLORS.textMuted,
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 10,
  },
  retryBtn: {
    backgroundColor: THEME_COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: THEME_COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  retryBtnText: {
    color: THEME_COLORS.darkBg,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});
