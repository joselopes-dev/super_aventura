import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export interface PWAServiceWorkerState {
  isOnline: boolean;
  swRegistered: boolean;
  needRefresh: boolean;
  offlineReady: boolean;
  applyUpdate: () => Promise<void>;
  dismissOfflineReady: () => void;
  dismissNeedRefresh: () => void;
}

export function usePWAServiceWorker(): PWAServiceWorkerState {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [swRegistered, setSwRegistered] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const updateFnRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(
    null
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    let updateTimer: number | null = null;

    if ('serviceWorker' in navigator) {
      updateFnRef.current = registerSW({
        immediate: true,
        onNeedRefresh() {
          setNeedRefresh(true);
        },
        onOfflineReady() {
          setOfflineReady(true);
        },
        onRegisteredSW(_swUrl, registration) {
          setSwRegistered(true);
          if (registration) {
            updateTimer = window.setInterval(() => {
              if (navigator.onLine) {
                registration.update().catch(() => {
                  // Ignore update check failure when offline
                });
              }
            }, 30 * 60 * 1000);
          }
        },
        onRegisterError() {
          setSwRegistered(false);
        },
      });
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (updateTimer !== null) {
        window.clearInterval(updateTimer);
      }
    };
  }, []);

  const applyUpdate = useCallback(async () => {
    if (updateFnRef.current) {
      await updateFnRef.current(true);
    } else {
      window.location.reload();
    }
  }, []);

  const dismissOfflineReady = useCallback(() => {
    setOfflineReady(false);
  }, []);

  const dismissNeedRefresh = useCallback(() => {
    setNeedRefresh(false);
  }, []);

  return {
    isOnline,
    swRegistered,
    needRefresh,
    offlineReady,
    applyUpdate,
    dismissOfflineReady,
    dismissNeedRefresh,
  };
}
