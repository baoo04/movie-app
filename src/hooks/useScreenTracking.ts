import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { logScreenView } from '../services/analytics.service';

export function useScreenTracking(
  screenName: string,
  userId: string | null | undefined
): void {
  useFocusEffect(
    useCallback(() => {
      void logScreenView(userId ?? null, screenName);
    }, [screenName, userId])
  );
}
