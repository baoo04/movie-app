import type { Timestamp } from 'firebase/firestore';

export function formatShowtime(ts: Timestamp): string {
  try {
    return ts.toDate().toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
