import { useCallback, useEffect, useState } from 'react';

export interface ViewportState {
  width: number;
  height: number;
  isPortrait: boolean;
  isSmallDevice: boolean;
  isPortraitBlocked: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  requestLandscapeAndFullscreen: () => Promise<void>;
  toggleFullscreen: () => Promise<void>;
}

function getViewportMetrics() {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 720,
      isPortrait: false,
      isSmallDevice: false,
    };
  }
  const vv = window.visualViewport;
  const width = Math.round(vv ? vv.width : window.innerWidth);
  const height = Math.round(vv ? vv.height : window.innerHeight);
  const isPortrait = height > width;
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isTouch = hasCoarsePointer || navigator.maxTouchPoints > 0;
  const isSmallDevice = (isTouch && Math.min(width, height) <= 768) || width <= 768;

  return {
    width,
    height,
    isPortrait,
    isSmallDevice,
  };
}

export function useViewportManager(onResize?: () => void): ViewportState {
  const [metrics, setMetrics] = useState(getViewportMetrics);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);

  useEffect(() => {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    setFullscreenSupported(
      Boolean(document.fullscreenEnabled || docEl.requestFullscreen || docEl.webkitRequestFullscreen)
    );

    const update = () => {
      setMetrics(getViewportMetrics());
      onResize?.();
    };

    const onFullscreenChange = () => {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element | null })
          .webkitFullscreenElement;
      setIsFullscreen(Boolean(fsEl));
      update();
    };

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.visualViewport?.addEventListener('resize', update);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, [onResize]);

  const tryLockLandscape = useCallback(async () => {
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      }
    } catch {
      // Orientation lock is unsupported or blocked outside fullscreen on some devices (e.g. iOS Safari)
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    try {
      const docEl = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void>;
      };
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      } else if (docEl.webkitRequestFullscreen) {
        await docEl.webkitRequestFullscreen();
      }
    } catch {
      // Fullscreen requires direct user gesture or is unsupported on iOS Safari iPhone
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      const doc = document as Document & {
        webkitExitFullscreen?: () => Promise<void>;
      };
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // Ignore exit errors
    }
  }, []);

  const requestLandscapeAndFullscreen = useCallback(async () => {
    if (metrics.isSmallDevice && !isFullscreen) {
      await enterFullscreen();
    }
    await tryLockLandscape();
  }, [enterFullscreen, isFullscreen, metrics.isSmallDevice, tryLockLandscape]);

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
      await tryLockLandscape();
    }
  }, [enterFullscreen, exitFullscreen, isFullscreen, tryLockLandscape]);

  return {
    width: metrics.width,
    height: metrics.height,
    isPortrait: metrics.isPortrait,
    isSmallDevice: metrics.isSmallDevice,
    isPortraitBlocked: metrics.isPortrait && metrics.isSmallDevice,
    isFullscreen,
    fullscreenSupported,
    requestLandscapeAndFullscreen,
    toggleFullscreen,
  };
}
