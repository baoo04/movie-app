import { useCallback, useEffect, useState } from 'react';
import { fetchShowtimesForMovie, getShowtimeById } from '../services/firestore.service';
import type { Showtime } from '../types';

export function useShowtimes(movieId: string | undefined): {
  showtimes: Showtime[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [loading, setLoading] = useState(Boolean(movieId));
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!movieId) {
      setShowtimes([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchShowtimesForMovie(movieId);
      setShowtimes(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load showtimes');
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { showtimes, loading, error, refetch };
}

export function useShowtime(showtimeId: string | undefined): {
  showtime: Showtime | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [loading, setLoading] = useState(Boolean(showtimeId));
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!showtimeId) {
      setShowtime(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const s = await getShowtimeById(showtimeId);
      setShowtime(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load showtime');
    } finally {
      setLoading(false);
    }
  }, [showtimeId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { showtime, loading, error, refetch };
}
