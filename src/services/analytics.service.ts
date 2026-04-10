import { logAnalyticsEvent } from './firestore.service';

export async function logScreenView(
  userId: string | null,
  screenName: string
): Promise<void> {
  await logAnalyticsEvent(userId, 'screen_view', { screen_name: screenName });
}

export async function logBookingCompleted(
  userId: string | null,
  movieId: string,
  seatCount: number,
  totalPrice: number
): Promise<void> {
  await logAnalyticsEvent(userId, 'booking_completed', {
    movie_id: movieId,
    seat_count: seatCount,
    total_price: totalPrice,
  });
}
