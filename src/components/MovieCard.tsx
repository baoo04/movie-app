import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { Movie } from '../types';
import { colors, radius, spacing } from '../utils/theme';

type Props = {
  movie: Movie;
  onPress: () => void;
};

function MovieCardInner({ movie, onPress }: Props): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      android_ripple={{ color: colors.surfaceVariant }}
    >
      <Image
        source={{ uri: movie.posterUrl }}
        style={styles.poster}
        contentFit="cover"
        transition={200}
        recyclingKey={movie.id}
      />
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={2}>
          {movie.title}
        </Text>
        <Text style={styles.rating}>{movie.rating.toFixed(1)} ★</Text>
      </View>
    </Pressable>
  );
}

export const MovieCard = memo(MovieCardInner);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  pressed: {
    opacity: 0.92,
  },
  poster: {
    width: 96,
    height: 140,
    backgroundColor: colors.surfaceVariant,
  },
  meta: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
  title: {
    color: colors.onSurface,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  rating: {
    color: colors.primaryContainer,
    fontSize: 14,
  },
});
