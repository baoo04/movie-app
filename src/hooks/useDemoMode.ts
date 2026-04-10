import { useMemo } from 'react';
import { isDemoMode } from '../mocks/demoData';

export function useDemoMode(): boolean {
  return useMemo(() => isDemoMode(), []);
}
