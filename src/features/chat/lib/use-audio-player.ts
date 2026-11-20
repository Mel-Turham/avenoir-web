"use client";

import { useCallback, useEffect, useRef, useState } from "react";

let stopCurrent: (() => void) | null = null;

export function useAudioPlayer(
  url: string | undefined,
  fallbackDuration: number,
) {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(fallbackDuration);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const elapsedRef = useRef(0);
  const frameRef = useRef(0);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    cancelAnimationFrame(frameRef.current);
    setPlaying(false);
  }, []);

  useEffect(() => {
    if (!url) return;
    const audio = new Audio(url);
    audioRef.current = audio;
    const onTime = () => {
      elapsedRef.current = audio.currentTime;
      setElapsed(audio.currentTime);
    };
    const onMeta = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onEnd = () => {
      elapsedRef.current = 0;
      setElapsed(0);
      setPlaying(false);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
      audioRef.current = null;
    };
  }, [url]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      if (stopCurrent === pause) stopCurrent = null;
    },
    [pause],
  );

  const simulate = useCallback(() => {
    const started = performance.now() - elapsedRef.current * 1000;
    const tick = (time: number) => {
      const next = (time - started) / 1000;
      if (next >= fallbackDuration) {
        elapsedRef.current = 0;
        setElapsed(0);
        setPlaying(false);
        return;
      }
      elapsedRef.current = next;
      setElapsed(next);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  }, [fallbackDuration]);

  const toggle = useCallback(() => {
    if (playing) return pause();
    if (stopCurrent && stopCurrent !== pause) stopCurrent();
    stopCurrent = pause;
    setPlaying(true);
    if (audioRef.current) {
      audioRef.current.play().catch(() => setPlaying(false));
    } else {
      simulate();
    }
  }, [playing, pause, simulate]);

  const seek = useCallback(
    (ratio: number) => {
      const next = Math.min(Math.max(ratio, 0), 1) * duration;
      elapsedRef.current = next;
      setElapsed(next);
      if (audioRef.current) {
        audioRef.current.currentTime = next;
      } else if (playing) {
        cancelAnimationFrame(frameRef.current);
        simulate();
      }
    },
    [duration, playing, simulate],
  );

  return { playing, elapsed, duration, toggle, seek };
}
