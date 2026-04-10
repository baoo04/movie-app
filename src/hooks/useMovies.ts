import { useCallback, useEffect, useState } from 'react';
import { fetchMovies, getMovieById } from '../services/firestore.service';
import type { Movie } from '../types';

export function useMovies(): {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchMovies();
      setMovies(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load movies');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { movies, loading, error, refetch };
}

export function useMovie(movieId: string | undefined): {
  movie: Movie | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(Boolean(movieId));
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!movieId) {
      setMovie(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const m = await getMovieById(movieId);
      setMovie(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load movie');
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { movie, loading, error, refetch };
}
