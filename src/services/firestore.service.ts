import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  serverTimestamp,
  runTransaction,
  Timestamp,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase/firebase.config';
import {
  createMockBooking,
  getMockMovieById,
  getMockMovies,
  getMockShowtimeById,
  getMockShowtimesForMovie,
  getMockTheaterById,
  getMockTicketsForUser,
  isDemoMode,
} from '../mocks/demoData';
import { mapFirebaseError } from '../utils/firebaseError';
import type { Movie, Showtime, Theater, Ticket, TicketWithDetails, UserProfile } from '../types';

const PRICE_DEFAULT = 12;

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function updateUserPushToken(uid: string, pushToken: string | null): Promise<void> {
  try {
    const ref = doc(db, 'users', uid);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      tx.update(ref, { pushToken: pushToken ?? null });
    });
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function updateUserAvatarUrl(uid: string, avatarUrl: string): Promise<void> {
  try {
    const ref = doc(db, 'users', uid);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      tx.update(ref, { avatarUrl });
    });
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function fetchMovies(): Promise<Movie[]> {
  if (isDemoMode()) {
    return getMockMovies();
  }
  try {
    const snap = await getDocs(collection(db, 'movies'));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Movie, 'id'>) }));
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function getMovieById(movieId: string): Promise<Movie | null> {
  if (isDemoMode()) {
    return getMockMovieById(movieId);
  }
  try {
    const ref = doc(db, 'movies', movieId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Movie, 'id'>) };
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function fetchShowtimesForMovie(movieId: string): Promise<Showtime[]> {
  if (isDemoMode()) {
    return getMockShowtimesForMovie(movieId);
  }
  try {
    const q = query(
      collection(db, 'showtimes'),
      where('movieId', '==', movieId),
      orderBy('startTime', 'asc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Omit<Showtime, 'id'>;
      return {
        id: d.id,
        ...data,
        occupiedSeats: data.occupiedSeats ?? [],
        pricePerSeat: data.pricePerSeat ?? PRICE_DEFAULT,
      };
    });
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function getShowtimeById(showtimeId: string): Promise<Showtime | null> {
  if (isDemoMode()) {
    return getMockShowtimeById(showtimeId);
  }
  try {
    const ref = doc(db, 'showtimes', showtimeId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as Omit<Showtime, 'id'>;
    return {
      id: snap.id,
      ...data,
      occupiedSeats: data.occupiedSeats ?? [],
      pricePerSeat: data.pricePerSeat ?? PRICE_DEFAULT,
    };
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function getTheaterById(theaterId: string): Promise<Theater | null> {
  if (isDemoMode()) {
    return getMockTheaterById(theaterId);
  }
  try {
    const ref = doc(db, 'theaters', theaterId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Theater, 'id'>) };
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function fetchTicketsForUser(userId: string): Promise<TicketWithDetails[]> {
  if (isDemoMode()) {
    return getMockTicketsForUser(userId);
  }
  try {
    const q = query(
      collection(db, 'tickets'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const tickets: TicketWithDetails[] = [];

    for (const d of snap.docs) {
      const t = { id: d.id, ...(d.data() as Omit<Ticket, 'id'>) };
      const showtime = await getShowtimeById(t.showtimeId);
      let movieTitle: string | undefined;
      let theaterName: string | undefined;
      let startTime: Timestamp | undefined;
      if (showtime) {
        startTime = showtime.startTime;
        const movie = await getMovieById(showtime.movieId);
        movieTitle = movie?.title;
        const theater = await getTheaterById(showtime.theaterId);
        theaterName = theater?.name;
      }
      tickets.push({ ...t, movieTitle, theaterName, startTime });
    }
    return tickets;
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function createTicketBooking(
  userId: string,
  showtimeId: string,
  seats: string[]
): Promise<string> {
  if (seats.length === 0) {
    throw new Error('Select at least one seat.');
  }
  if (isDemoMode()) {
    return createMockBooking(userId, showtimeId, seats);
  }
  try {
    const ticketId = await runTransaction(db, async (tx) => {
      const showRef = doc(db, 'showtimes', showtimeId);
      const showSnap = await tx.get(showRef);
      if (!showSnap.exists()) {
        throw new Error('Showtime not found.');
      }
      const data = showSnap.data() as Omit<Showtime, 'id'>;
      const occupied = new Set(data.occupiedSeats ?? []);
      const price = data.pricePerSeat ?? PRICE_DEFAULT;
      for (const s of seats) {
        if (occupied.has(s)) {
          throw new Error(`Seat ${s} is no longer available.`);
        }
      }
      const available = data.availableSeats ?? 0;
      if (available < seats.length) {
        throw new Error('Not enough seats available.');
      }
      seats.forEach((s) => occupied.add(s));
      tx.update(showRef, {
        availableSeats: available - seats.length,
        occupiedSeats: Array.from(occupied),
      });
      const ticketRef = doc(collection(db, 'tickets'));
      tx.set(ticketRef, {
        userId,
        showtimeId,
        seats,
        totalPrice: seats.length * price,
        createdAt: serverTimestamp(),
      });
      return ticketRef.id;
    });
    return ticketId;
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Seat')) throw e;
    if (e instanceof Error && e.message === 'Showtime not found.') throw e;
    if (e instanceof Error && e.message === 'Not enough seats available.') throw e;
    throw new Error(mapFirebaseError(e));
  }
}

export async function logAnalyticsEvent(
  userId: string | null,
  name: string,
  params?: Record<string, string | number | boolean>
): Promise<void> {
  if (isDemoMode()) {
    return;
  }
  try {
    await addDoc(collection(db, 'analytics_events'), {
      name,
      userId: userId ?? 'anonymous',
      params: params ?? {},
      createdAt: serverTimestamp(),
    });
  } catch (e) {
    console.warn('Analytics log failed', mapFirebaseError(e));
  }
}
