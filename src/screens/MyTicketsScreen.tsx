import React, { memo, useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useTickets } from '../hooks/useTickets';
import { useScreenTracking } from '../hooks/useScreenTracking';
import { LoadingView } from '../components/LoadingView';
import { ErrorText } from '../components/ErrorText';
import { ScreenHeader } from '../components/ScreenHeader';
import { DemoBanner } from '../components/DemoBanner';
import { useDemoMode } from '../hooks/useDemoMode';
import type { TicketWithDetails } from '../types';
import { formatShowtime } from '../utils/date';
import { colors, radius, spacing } from '../utils/theme';

const TicketCard = memo(function TicketCardInner({
  item,
}: {
  item: TicketWithDetails;
}): React.JSX.Element {
  const when = item.startTime ? formatShowtime(item.startTime) : '—';
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.movieTitle ?? 'Movie'}</Text>
      <Text style={styles.line}>{item.theaterName ?? 'Theater'}</Text>
      <Text style={styles.line}>{when}</Text>
      <Text style={styles.seats}>Seats: {item.seats.join(', ')}</Text>
      <Text style={styles.price}>${item.totalPrice.toFixed(2)}</Text>
    </View>
  );
});

export function MyTicketsScreen(): React.JSX.Element {
  const { user } = useAuth();
  const { tickets, loading, error } = useTickets(user?.uid);
  const demo = useDemoMode();
  useScreenTracking('MyTickets', user?.uid ?? null);

  const keyExtractor = useCallback((item: TicketWithDetails) => item.id, []);

  const renderItem = useCallback(
    ({ item }: { item: TicketWithDetails }) => <TicketCard item={item} />,
    []
  );

  if (loading && tickets.length === 0) {
    return (
      <View style={styles.flex}>
        <ScreenHeader title="My tickets" />
        {demo ? <DemoBanner /> : null}
        <LoadingView />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <ScreenHeader title="My tickets" subtitle="Your upcoming bookings" />
      {demo ? <DemoBanner /> : null}
      {error ? <ErrorText message={error} /> : null}
      <FlatList
        data={tickets}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No tickets yet. Book a show from the Home tab.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.surfaceVariant,
  },
  title: { color: colors.onSurface, fontSize: 18, fontWeight: '700' },
  line: { color: colors.onSurfaceVariant, marginTop: spacing.xs },
  seats: { color: colors.primaryContainer, marginTop: spacing.sm, fontWeight: '600' },
  price: { color: colors.onSurface, marginTop: spacing.sm, fontSize: 16 },
  empty: { color: colors.onSurfaceVariant, textAlign: 'center', marginTop: spacing.xl },
});
