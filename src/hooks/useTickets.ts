import { useCallback, useEffect, useState } from 'react';
import { fetchTicketsForUser } from '../services/firestore.service';
import type { TicketWithDetails } from '../types';

export function useTickets(userId: string | undefined): {
  tickets: TicketWithDetails[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [tickets, setTickets] = useState<TicketWithDetails[]>([]);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!userId) {
      setTickets([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchTicketsForUser(userId);
      setTickets(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { tickets, loading, error, refetch };
}
