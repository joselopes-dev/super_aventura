import { gameState } from './GameState';

export const haptics = {
  vibrate(pattern: number | number[]): void {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return;
    }
    if (!gameState.getSnapshot().vibrationEnabled) {
      return;
    }
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore browsers blocking vibration without gesture
    }
  },
  isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  },
};
