import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '../utils/theme';

export function LoadingView(): React.JSX.Element {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primaryContainer} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});
