import type { Timestamp } from 'firebase/firestore';

export interface Ticket {
  id: string;
  userId: string;
  showtimeId: string;
  seats: string[];
  totalPrice: number;
  createdAt: Timestamp;
}

export interface TicketWithDetails extends Ticket {
  movieTitle?: string;
  theaterName?: string;
  startTime?: Timestamp;
}
