import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp } from '../lib/math';

/** Looping playback clock driven by requestAnimationFrame. */
export function usePlayback(duration: number, enabled: boolean) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(playing);
  const enabledRef = useRef(enabled);

  playingRef.current = playing;
  enabledRef.current = enabled;

  useEffect(() => {
    let raf = 0;
    let last: number | null = null;

    const tick = (now: number) => {
      if (last === null) last = now;
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;

      if (playingRef.current && enabledRef.current) {
        setTime((prev) => {
          const next = prev + dt;
          return next >= duration ? next - duration : next;
        });
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration]);

  // Keep the playhead inside the clip when the speed changes
  useEffect(() => {
    setTime((prev) => Math.min(prev, duration));
  }, [duration]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const seek = useCallback(
    (value: number) => {
      setTime(clamp(value, 0, duration));
      setPlaying(false);
    },
    [duration]
  );
  const replay = useCallback(() => {
    setTime(0);
    setPlaying(true);
  }, []);

  return { time, playing, play, pause, toggle, seek, replay };
}
