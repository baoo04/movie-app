import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { useMovies } from '../hooks/useMovies';
import { useScreenTracking } from '../hooks/useScreenTracking';
import { MovieCard } from '../components/MovieCard';
import { LoadingView } from '../components/LoadingView';
import { ErrorText } from '../components/ErrorText';
import type { HomeStackParamList } from '../navigation/types';
import type { Movie } from '../types';
import { useDemoMode } from '../hooks/useDemoMode';
import { DemoBanner } from '../components/DemoBanner';
import { colors, spacing } from '../utils/theme';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'MovieList'>;

export function HomeScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { movies, loading, error, refetch } = useMovies();
  const demo = useDemoMode();
  useScreenTracking('Home', user?.uid ?? null);

  const onSelect = useCallback(
    (movie: Movie) => {
      navigation.navigate('MovieDetail', { movieId: movie.id });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: Movie }) => <MovieCard movie={item} onPress={() => onSelect(item)} />,
    [onSelect]
  );

  const keyExtractor = useCallback((item: Movie) => item.id, []);

  if (loading && movies.length === 0) {
    return <LoadingView />;
  }

  return (
    <View style={styles.container}>
      {demo ? <DemoBanner /> : null}
      {error ? <ErrorText message={error} /> : null}
      <FlatList
        data={movies}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} tintColor={colors.primaryContainer} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No movies yet. Add documents to the `movies` collection in Firestore.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  empty: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
});
