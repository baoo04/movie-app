import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, spacing } from '../utils/theme';

type Props = { message: string };

export function ErrorText({ message }: Props): React.JSX.Element {
  return <Text style={styles.text}>{message}</Text>;
}

const styles = StyleSheet.create({
  text: {
    color: colors.error,
    marginVertical: spacing.sm,
    textAlign: 'center',
  },
});
