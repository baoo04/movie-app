import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../utils/theme';

export function SplashScreen(): React.JSX.Element {
  return (
    <View style={styles.wrap}>
      <Text style={styles.logo}>CGV</Text>
      <ActivityIndicator size="large" color={colors.primaryContainer} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    color: colors.primaryContainer,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 4,
    marginBottom: spacing.xl,
  },
  spinner: {
    marginTop: spacing.md,
  },
});
