import { Timestamp } from 'firebase/firestore';
import type { Movie, Showtime, Theater, TicketWithDetails, UserProfile } from '../types';

/** User id cố định cho luồng demo không Firebase (AuthContext). */
export const MOCK_DEMO_USER_UID = 'mock-demo-guest';

/**
 * Mock bật mặc định khi `__DEV__`. Tắt: `EXPO_PUBLIC_USE_MOCK_DATA=false`.
 * Bật ép: `EXPO_PUBLIC_USE_MOCK_DATA=true`.
 */
export function isDemoMode(): boolean {
  if (process.env.EXPO_PUBLIC_USE_MOCK_DATA === 'false') return false;
  if (process.env.EXPO_PUBLIC_USE_MOCK_DATA === 'true') return true;
  return typeof __DEV__ !== 'undefined' && __DEV__;
}

export function getMockGuestProfile(): UserProfile {
  return {
    id: MOCK_DEMO_USER_UID,
    name: 'Khách demo',
    email: 'demo@cgv.mock',
    avatarUrl: '',
    createdAt: Timestamp.now(),
  };
}

const POSTER = (seed: string) => `https://picsum.photos/seed/${seed}/400/600`;

export const MOCK_MOVIES: Movie[] = [
  {
    id: 'mock-movie-dune',
    title: 'Dune: Part Two',
    description:
      'Paul Atreides hợp nhất với Fremen để trả thù và ngăn tương lai đen tối mà chỉ anh mới có thể nhìn thấy.',
    posterUrl: POSTER('dune2'),
    duration: 166,
    rating: 8.8,
  },
  {
    id: 'mock-movie-oppenheimer',
    title: 'Oppenheimer',
    description:
      'Câu chuyện về Robert Oppenheimer và dự án Manhattan — khoảnh khắc lịch sử thay đổi thế giới mãi mãi.',
    posterUrl: POSTER('oppen'),
    duration: 180,
    rating: 8.4,
  },
  {
    id: 'mock-movie-spider',
    title: 'Spider-Man: Across the Spider-Verse',
    description:
      'Miles Morales bước vàa đa vũ trụ đầy Spider-People và đối mặt với một mối đe dọa mới.',
    posterUrl: POSTER('spider'),
    duration: 140,
    rating: 8.7,
  },
];

export const MOCK_THEATERS: Theater[] = [
  { id: 'mock-theater-saigon', name: 'CGV Vincom Đồng Khởi', location: 'Quận 1, TP.HCM' },
  { id: 'mock-theater-thuduc', name: 'CGV Thiso Mall Thủ Đức', location: 'Thủ Đức, TP.HCM' },
  { id: 'mock-theater-caugiay', name: 'CGV Indochina Plaza', location: 'Cầu Giấy, Hà Nội' },
];

function atDaysHours(daysFromNow: number, h: number, m: number): Timestamp {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(h, m, 0, 0);
  return Timestamp.fromDate(d);
}

function buildInitialShowtimes(): Showtime[] {
  const price = 12;
  return [
    {
      id: 'mock-st-dune-1',
      movieId: 'mock-movie-dune',
      theaterId: 'mock-theater-saigon',
      startTime: atDaysHours(0, 19, 30),
      availableSeats: 58,
      occupiedSeats: ['F9', 'F10'],
      pricePerSeat: price,
    },
    {
      id: 'mock-st-dune-2',
      movieId: 'mock-movie-dune',
      theaterId: 'mock-theater-thuduc',
      startTime: atDaysHours(1, 20, 0),
      availableSeats: 60,
      occupiedSeats: [],
      pricePerSeat: price,
    },
    {
      id: 'mock-st-opp-1',
      movieId: 'mock-movie-oppenheimer',
      theaterId: 'mock-theater-saigon',
      startTime: atDaysHours(0, 21, 15),
      availableSeats: 55,
      occupiedSeats: ['A1', 'A2', 'A3', 'B1', 'B2'],
      pricePerSeat: price,
    },
    {
      id: 'mock-st-spider-1',
      movieId: 'mock-movie-spider',
      theaterId: 'mock-theater-caugiay',
      startTime: atDaysHours(2, 18, 45),
      availableSeats: 60,
      occupiedSeats: [],
      pricePerSeat: price,
    },
  ];
}

let showtimeState: Showtime[] = buildInitialShowtimes();

/** Vé user tự đặt trong session demo (thêm sau khi confirm booking). */
const userBookedTickets = new Map<string, TicketWithDetails[]>();

function seedTicketsForUser(uid: string): TicketWithDetails[] {
  const st1 = showtimeState.find((s) => s.id === 'mock-st-dune-1');
  const st2 = showtimeState.find((s) => s.id === 'mock-st-opp-1');
  const m1 = MOCK_MOVIES.find((m) => m.id === 'mock-movie-dune');
  const m2 = MOCK_MOVIES.find((m) => m.id === 'mock-movie-oppenheimer');
  const t1 = MOCK_THEATERS.find((t) => t.id === 'mock-theater-saigon');
  const out: TicketWithDetails[] = [];
  if (st1 && m1 && t1) {
    out.push({
      id: 'mock-seed-ticket-1',
      userId: uid,
      showtimeId: st1.id,
      seats: ['C4', 'C5'],
      totalPrice: 24,
      createdAt: Timestamp.fromMillis(Date.now() - 2 * 86400000),
      movieTitle: m1.title,
      theaterName: t1.name,
      startTime: st1.startTime,
    });
  }
  if (st2 && m2 && t1) {
    out.push({
      id: 'mock-seed-ticket-2',
      userId: uid,
      showtimeId: st2.id,
      seats: ['D8'],
      totalPrice: 12,
      createdAt: Timestamp.fromMillis(Date.now() - 86400000),
      movieTitle: m2.title,
      theaterName: t1.name,
      startTime: st2.startTime,
    });
  }
  return out;
}

export function getMockMovies(): Movie[] {
  return [...MOCK_MOVIES];
}

export function getMockMovieById(movieId: string): Movie | null {
  return MOCK_MOVIES.find((m) => m.id === movieId) ?? null;
}

export function getMockTheaterById(theaterId: string): Theater | null {
  return MOCK_THEATERS.find((t) => t.id === theaterId) ?? null;
}

export function getMockShowtimesForMovie(movieId: string): Showtime[] {
  return showtimeState
    .filter((s) => s.movieId === movieId)
    .map((s) => ({
      ...s,
      occupiedSeats: [...(s.occupiedSeats ?? [])],
      pricePerSeat: s.pricePerSeat ?? 12,
    }))
    .sort((a, b) => a.startTime.toMillis() - b.startTime.toMillis());
}

export function getMockShowtimeById(showtimeId: string): Showtime | null {
  const s = showtimeState.find((x) => x.id === showtimeId);
  if (!s) return null;
  return {
    ...s,
    occupiedSeats: [...(s.occupiedSeats ?? [])],
    pricePerSeat: s.pricePerSeat ?? 12,
  };
}

export function getMockTicketsForUser(userId: string): TicketWithDetails[] {
  const booked = userBookedTickets.get(userId) ?? [];
  const seed = seedTicketsForUser(userId);
  const merged = [...booked, ...seed];
  merged.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  return merged;
}

const PRICE_DEFAULT = 12;

export function createMockBooking(userId: string, showtimeId: string, seats: string[]): string {
  if (seats.length === 0) {
    throw new Error('Select at least one seat.');
  }
  const idx = showtimeState.findIndex((s) => s.id === showtimeId);
  if (idx < 0) {
    throw new Error('Showtime not found.');
  }
  const st = showtimeState[idx];
  const occupied = new Set(st.occupiedSeats ?? []);
  const price = st.pricePerSeat ?? PRICE_DEFAULT;
  for (const s of seats) {
    if (occupied.has(s)) {
      throw new Error(`Seat ${s} is no longer available.`);
    }
  }
  const available = st.availableSeats ?? 0;
  if (available < seats.length) {
    throw new Error('Not enough seats available.');
  }
  seats.forEach((s) => occupied.add(s));
  const updated: Showtime = {
    ...st,
    availableSeats: available - seats.length,
    occupiedSeats: Array.from(occupied),
  };
  showtimeState[idx] = updated;

  const ticketId = `mock-ticket-${Date.now()}`;
  const movie = MOCK_MOVIES.find((m) => m.id === st.movieId);
  const theater = MOCK_THEATERS.find((t) => t.id === st.theaterId);
  const ticket: TicketWithDetails = {
    id: ticketId,
    userId,
    showtimeId,
    seats,
    totalPrice: seats.length * price,
    createdAt: Timestamp.now(),
    movieTitle: movie?.title,
    theaterName: theater?.name,
    startTime: st.startTime,
  };
  const list = userBookedTickets.get(userId) ?? [];
  userBookedTickets.set(userId, [ticket, ...list]);
  return ticketId;
}

/** Dev: reset ghế + vé đã đặt trong session. */
export function resetDemoBookingState(): void {
  showtimeState = buildInitialShowtimes();
  userBookedTickets.clear();
}
