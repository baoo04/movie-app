import type { Timestamp } from 'firebase/firestore';

export interface Showtime {
  id: string;
  movieId: string;
  theaterId: string;
  startTime: Timestamp;
  availableSeats: number;
  /** Seat ids e.g. A1, B3 — maintained by booking transaction */
  occupiedSeats?: string[];
  pricePerSeat?: number;
}
