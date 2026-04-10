import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../utils/theme';

export function DemoBanner(): React.JSX.Element {
  return (
    <View style={styles.wrap} accessibilityRole="text">
      <Text style={styles.label}>DEMO UI</Text>
      <Text style={styles.hint}>Dữ liệu giả — tắt EXPO_PUBLIC_USE_MOCK_DATA để dùng Firestore thật.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surfaceVariant,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: radius.sm,
  },
  label: {
    color: colors.primaryContainer,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 1,
  },
  hint: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    marginTop: 4,
  },
});
