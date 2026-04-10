import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { useShowtime } from '../hooks/useShowtimes';
import { useScreenTracking } from '../hooks/useScreenTracking';
import { SeatGrid } from '../components/SeatGrid';
import { LoadingView } from '../components/LoadingView';
import { ErrorText } from '../components/ErrorText';
import { createTicketBooking } from '../services/firestore.service';
import { scheduleShowtimeReminder } from '../services/fcm.service';
import { logBookingCompleted } from '../services/analytics.service';
import type { HomeStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../utils/theme';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Booking'>;
type R = RouteProp<HomeStackParamList, 'Booking'>;

const MAX_SEATS_PER_ORDER = 6;

export function BookingScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const route = useRoute<R>();
  const { movieId, showtimeId, movieTitle } = route.params;
  const { user } = useAuth();
  const { showtime, loading, error, refetch } = useShowtime(showtimeId);
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  useScreenTracking('Booking', user?.uid ?? null);

  const occupied = showtime?.occupiedSeats ?? [];
  const maxSelectable = useMemo(() => {
    if (!showtime) return 0;
    return Math.min(MAX_SEATS_PER_ORDER, showtime.availableSeats);
  }, [showtime]);

  const toggle = useCallback(
    (seatId: string) => {
      setSelected((prev) => {
        if (prev.includes(seatId)) {
          return prev.filter((s) => s !== seatId);
        }
        if (prev.length >= maxSelectable) return prev;
        return [...prev, seatId];
      });
    },
    [maxSelectable]
  );

  const price = showtime?.pricePerSeat ?? 12;
  const total = selected.length * price;

  const onConfirm = async () => {
    if (!user || !showtime) return;
    setBookError(null);
    setSubmitting(true);
    try {
      await createTicketBooking(user.uid, showtimeId, selected);
      await logBookingCompleted(user.uid, movieId, selected.length, total);
      const when = showtime.startTime.toDate();
      await scheduleShowtimeReminder(
        `Showtime: ${movieTitle}`,
        `Your movie starts at ${when.toLocaleString()}`,
        when
      );
      await refetch();
      navigation.popToTop();
    } catch (e) {
      setBookError(e instanceof Error ? e.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingView />;
  }

  if (!showtime) {
    return (
      <View style={styles.miss}>
        <ErrorText message="Showtime not found" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? <ErrorText message={error} /> : null}
      {bookError ? <ErrorText message={bookError} /> : null}
      <Text style={styles.film}>{movieTitle}</Text>
      <Text style={styles.hint}>
        Tap up to {maxSelectable} seats · {price} each
      </Text>
      <SeatGrid
        occupiedSeats={occupied}
        selectedSeats={selected}
        onToggle={toggle}
        maxSelectable={maxSelectable}
      />
      <View style={styles.footer}>
        <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
        <Pressable
          onPress={onConfirm}
          disabled={selected.length === 0 || submitting}
          style={({ pressed }) => [
            styles.confirm,
            (selected.length === 0 || submitting) && styles.confirmDisabled,
            pressed && selected.length > 0 && !submitting && styles.pressed,
          ]}
        >
          <Text style={styles.confirmText}>{submitting ? 'Booking…' : 'Confirm booking'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  miss: { flex: 1, justifyContent: 'center', backgroundColor: colors.background },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  film: {
    color: colors.onSurface,
    fontSize: 20,
    fontWeight: '700',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  hint: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  total: {
    color: colors.primaryContainer,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  confirm: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  confirmDisabled: { opacity: 0.45 },
  confirmText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  pressed: { opacity: 0.9 },
});
