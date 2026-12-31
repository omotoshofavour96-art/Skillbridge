import { useEffect, useRef } from 'react';

/**
 * Counts the seconds a lesson has genuinely been watched.
 *
 * Two honest sources, in order of preference:
 *
 *   1. **The player itself.** The official YouTube IFrame API reports whether the
 *      video is playing, so seconds only accrue while it really plays.
 *   2. **Engaged time on the lesson.** If the player cannot report — an in-app
 *      browser, a network that blocks YouTube embeds (the app already warns about
 *      both), or a guided reading with no video — then seconds accrue while the
 *      lesson is on screen and the tab is visible.
 *
 * A hidden tab never counts, whichever source is in use.
 */
export function useWatchProgress(opts: {
  lessonKey: string;
  lessonId: string;
  hasVideo: boolean;
  provider?: 'youtube' | 'vimeo';
  enabled: boolean;
  /** Seconds banked for this lesson already. */
  banked: number;
  /** Called every few seconds with the new total — the app keeps the highest. */
  onProgress: (lessonId: string, seconds: number) => void;
  /** Told when the player reports in, so the page can say "press play". */
  onPlayerState?: (state: { apiReady: boolean; playing: boolean }) => void;
}) {
  const { lessonKey, lessonId, hasVideo, provider, enabled, onProgress } = opts;
  const bankedRef = useRef(opts.banked);
  const playingRef = useRef(false);
  const apiReadyRef = useRef(false);
  const lastSentRef = useRef(opts.banked);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  const onPlayerStateRef = useRef(opts.onPlayerState);
  onPlayerStateRef.current = opts.onPlayerState;

  // Starting a different lesson starts from that lesson's own record.
  useEffect(() => {
    bankedRef.current = opts.banked;
    lastSentRef.current = opts.banked;
    playingRef.current = false;
    apiReadyRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonKey]);

  // Tell the app about progress as it happens, and once more on the way out.
  useEffect(() => {
    const flush = () => {
      if (bankedRef.current > lastSentRef.current) {
        lastSentRef.current = bankedRef.current;
        onProgressRef.current(lessonId, bankedRef.current);
      }
    };
    const tick = window.setInterval(() => {
      const visible = document.visibilityState === 'visible';
      // With a player that can talk to us, only real playback counts.
      const counting = enabled && visible && (!hasVideo || !apiReadyRef.current || playingRef.current);
      if (!counting) {
        flush();
        return;
      }
      bankedRef.current += 1;
      if (bankedRef.current - lastSentRef.current >= 5) flush();
    }, 1000);
    window.addEventListener('pagehide', flush);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('pagehide', flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonKey, enabled, hasVideo]);

  // Ask the official player whether it is playing.
  useEffect(() => {
    if (!hasVideo || provider !== 'youtube' || !enabled) return;
    let cancelled = false;
    type YTPlayer = { destroy?: () => void };
    let player: YTPlayer | null = null;

    const init = () => {
      if (cancelled || player) return;
      const frame = document.querySelector<HTMLIFrameElement>(
        `iframe[data-watch-key="${lessonKey}"]`
      );
      const YT = (window as unknown as { YT?: { Player: new (el: Element, opts: unknown) => YTPlayer } }).YT;
      if (!frame || !YT?.Player) return;
      try {
        player = new YT.Player(frame, {
          events: {
            onReady: () => {
              apiReadyRef.current = true;
              onPlayerStateRef.current?.({ apiReady: true, playing: playingRef.current });
            },
            onStateChange: (event: { data?: number }) => {
              // 1 = playing. Everything else (paused, buffering, ended) stops the clock.
              playingRef.current = event?.data === 1;
              onPlayerStateRef.current?.({
                apiReady: apiReadyRef.current,
                playing: playingRef.current,
              });
            },
          },
        });
      } catch {
        // Stay on engaged time — never block the lesson because of this.
      }
    };

    const existing = (window as unknown as { YT?: { Player?: unknown } }).YT;
    let timer = 0;
    if (existing?.Player) {
      init();
    } else {
      const w = window as unknown as { onYouTubeIframeAPIReady?: () => void };
      const previous = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        previous?.();
        init();
      };
      if (!document.querySelector('script[data-skillbridge-yt]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.dataset.skillbridgeYt = '1';
        document.head.appendChild(script);
      }
      // If the API never arrives, engaged time keeps working — no lesson is blocked.
      timer = window.setTimeout(init, 5000);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      try {
        player?.destroy?.();
      } catch {
        /* the frame belongs to React; leave it alone */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonKey, hasVideo, provider, enabled]);
}
