import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { useAuth } from '../hooks/useAuth';
import { useMovie } from '../hooks/useMovies';
import { useShowtimes } from '../hooks/useShowtimes';
import { useScreenTracking } from '../hooks/useScreenTracking';
import { LoadingView } from '../components/LoadingView';
import { ErrorText } from '../components/ErrorText';
import { getTheaterById } from '../services/firestore.service';
import type { HomeStackParamList } from '../navigation/types';
import type { Showtime } from '../types';
import { formatShowtime } from '../utils/date';
import { colors, radius, spacing } from '../utils/theme';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'MovieDetail'>;
type R = RouteProp<HomeStackParamList, 'MovieDetail'>;

function ShowtimeRow({
  item,
  theaterName,
  onBook,
}: {
  item: Showtime;
  theaterName: string;
  onBook: (s: Showtime) => void;
}): React.JSX.Element {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.time}>{formatShowtime(item.startTime)}</Text>
        <Text style={styles.meta}>{theaterName}</Text>
        <Text style={styles.meta}>{item.availableSeats} seats left</Text>
      </View>
      <Pressable
        onPress={() => onBook(item)}
        disabled={item.availableSeats <= 0}
        style={({ pressed }) => [
          styles.bookSmall,
          item.availableSeats <= 0 && styles.bookDisabled,
          pressed && item.availableSeats > 0 && styles.pressed,
        ]}
      >
        <Text style={styles.bookSmallText}>Book</Text>
      </Pressable>
    </View>
  );
}

export function MovieDetailScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const route = useRoute<R>();
  const { movieId } = route.params;
  const { user } = useAuth();
  const { movie, loading, error } = useMovie(movieId);
  const { showtimes, loading: stLoading, error: stError } = useShowtimes(movieId);
  const [theaterNames, setTheaterNames] = useState<Record<string, string>>({});
  useScreenTracking('MovieDetail', user?.uid ?? null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map: Record<string, string> = {};
      for (const s of showtimes) {
        if (map[s.theaterId]) continue;
        const t = await getTheaterById(s.theaterId);
        map[s.theaterId] = t?.name ?? s.theaterId;
      }
      if (!cancelled) setTheaterNames(map);
    })();
    return () => {
      cancelled = true;
    };
  }, [showtimes]);

  const onBook = useCallback(
    (s: Showtime) => {
      if (!movie) return;
      navigation.navigate('Booking', {
        movieId: movie.id,
        showtimeId: s.id,
        movieTitle: movie.title,
      });
    },
    [navigation, movie]
  );

  const keyExtractor = useCallback((item: Showtime) => item.id, []);

  const renderShowtime = useCallback(
    ({ item }: { item: Showtime }) => (
      <ShowtimeRow item={item} theaterName={theaterNames[item.theaterId] ?? '…'} onBook={onBook} />
    ),
    [onBook, theaterNames]
  );

  const ListHeader = useCallback(() => {
    if (!movie) return null;
    return (
      <View>
        {error ? <ErrorText message={error} /> : null}
        <Image source={{ uri: movie.posterUrl }} style={styles.hero} contentFit="cover" transition={200} />
        <Text style={styles.title}>{movie.title}</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>{movie.rating.toFixed(1)} ★</Text>
          <Text style={styles.stat}>{movie.duration} min</Text>
        </View>
        <Text style={styles.desc}>{movie.description}</Text>
        <Text style={styles.section}>Showtimes</Text>
        {stError ? <ErrorText message={stError} /> : null}
        {stLoading && showtimes.length === 0 ? (
          <ActivityIndicator color={colors.primaryContainer} style={styles.stLoader} />
        ) : null}
      </View>
    );
  }, [movie, error, stError, stLoading, showtimes.length]);

  if (loading) {
    return <LoadingView />;
  }

  if (!movie) {
    return (
      <View style={styles.miss}>
        <ErrorText message="Movie not found" />
      </View>
    );
  }

  return (
    <FlatList
      data={showtimes}
      keyExtractor={keyExtractor}
      renderItem={renderShowtime}
      ListHeaderComponent={ListHeader}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={
        !stLoading ? (
          <Text style={styles.empty}>No showtimes for this movie.</Text>
        ) : null
      }
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingBottom: spacing.xl },
  miss: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  hero: {
    width: '100%',
    height: 280,
    backgroundColor: colors.surfaceVariant,
  },
  title: {
    color: colors.onSurface,
    fontSize: 24,
    fontWeight: '700',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  stats: { flexDirection: 'row', gap: spacing.lg, marginHorizontal: spacing.md, marginTop: spacing.sm },
  stat: { color: colors.primaryContainer },
  desc: {
    color: colors.onSurfaceVariant,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    lineHeight: 22,
  },
  section: {
    color: colors.onSurface,
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  stLoader: { marginVertical: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceVariant,
  },
  rowText: { flex: 1 },
  time: { color: colors.onSurface, fontWeight: '600' },
  meta: { color: colors.onSurfaceVariant, fontSize: 13, marginTop: 2 },
  bookSmall: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  bookDisabled: { opacity: 0.4 },
  bookSmallText: { color: colors.white, fontWeight: '600' },
  pressed: { opacity: 0.88 },
  empty: { color: colors.onSurfaceVariant, marginHorizontal: spacing.md, marginTop: spacing.sm },
});
