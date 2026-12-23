import {useEffect, useRef} from 'react';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener?: (event: 'release', listener: () => void) => void;
}

type WakeLockLike = {
  request: (type: 'screen') => Promise<WakeLockSentinelLike>;
};

/**
 * Safely keeps the screen awake while `active` is true (e.g., Guitar, Art Studio,
 * Math Battle, Focus Labyrinth). Silently no-ops on unsupported browsers.
 */
export function useWakeLock(active: boolean): void {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined' || typeof navigator === 'undefined') {
      return;
    }

    const wakeLock = (navigator as unknown as {wakeLock?: WakeLockLike}).wakeLock;
    if (!wakeLock?.request) {
      return;
    }

    let cancelled = false;

    const releaseSentinel = () => {
      const cur = sentinelRef.current;
      sentinelRef.current = null;
      if (cur && !cur.released) {
        try {
          void cur.release().catch(() => undefined);
        } catch {
          // Ignore release errors
        }
      }
    };

    const requestLock = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      if (sentinelRef.current && !sentinelRef.current.released) return;
      try {
        const sentinel = await wakeLock.request('screen');
        if (cancelled) {
          void sentinel.release().catch(() => undefined);
          return;
        }
        sentinelRef.current = sentinel;
        sentinel.addEventListener?.('release', () => {
          if (sentinelRef.current === sentinel) {
            sentinelRef.current = null;
          }
        });
      } catch {
        // Battery saver, iOS low power mode, or unsupported context — silently ignore
      }
    };

    void requestLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseSentinel();
    };
  }, [active]);
}
