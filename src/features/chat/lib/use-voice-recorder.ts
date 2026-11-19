"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceNote = {
  url: string;
  duration: number;
  size: number;
  mimeType: string;
  waveform: number[];
};

const WAVEFORM_BARS = 36;
const LIVE_BARS = 48;
const SAMPLE_INTERVAL = 80;

type Session = {
  recorder: MediaRecorder;
  stream: MediaStream;
  context: AudioContext;
  chunks: Blob[];
  levels: number[];
  startedAt: number;
  timer: number;
};

function compress(raw: number[], bars: number) {
  const levels = raw.length > 6 ? raw.slice(3) : raw;
  if (levels.length === 0) return Array.from({ length: bars }, () => 0.15);
  const max = Math.max(...levels, 0.05);
  return Array.from({ length: bars }, (_, i) => {
    const from = Math.floor((i / bars) * levels.length);
    const to = Math.max(from + 1, Math.floor(((i + 1) / bars) * levels.length));
    const slice = levels.slice(from, to);
    const average = slice.reduce((sum, value) => sum + value, 0) / slice.length;
    return Math.min(1, Math.max(0.12, average / max));
  });
}

export function useVoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const sessionRef = useRef<Session | null>(null);

  const teardown = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return;
    window.clearInterval(session.timer);
    for (const track of session.stream.getTracks()) track.stop();
    session.context.close().catch(() => {});
    sessionRef.current = null;
    setRecording(false);
    setElapsed(0);
    setLevels([]);
  }, []);

  useEffect(() => teardown, [teardown]);

  const start = useCallback(async () => {
    if (sessionRef.current) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    context.createMediaStreamSource(stream).connect(analyser);
    const buffer = new Uint8Array(analyser.fftSize);
    const recorder = new MediaRecorder(stream);
    const session: Session = {
      recorder,
      stream,
      context,
      chunks: [],
      levels: [],
      startedAt: performance.now(),
      timer: 0,
    };
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) session.chunks.push(event.data);
    };
    session.timer = window.setInterval(() => {
      analyser.getByteTimeDomainData(buffer);
      let sum = 0;
      for (const value of buffer) {
        const centered = (value - 128) / 128;
        sum += centered * centered;
      }
      const level = Math.min(1, Math.sqrt(sum / buffer.length) * 4);
      session.levels.push(level);
      setLevels(session.levels.slice(-LIVE_BARS));
      setElapsed((performance.now() - session.startedAt) / 1000);
    }, SAMPLE_INTERVAL);
    recorder.start();
    sessionRef.current = session;
    setRecording(true);
  }, []);

  const stop = useCallback(
    () =>
      new Promise<VoiceNote | null>((resolve) => {
        const session = sessionRef.current;
        if (!session) return resolve(null);
        const duration = (performance.now() - session.startedAt) / 1000;
        session.recorder.onstop = () => {
          const mimeType = session.recorder.mimeType || "audio/webm";
          const blob = new Blob(session.chunks, { type: mimeType });
          const waveform = compress(session.levels, WAVEFORM_BARS);
          teardown();
          resolve(
            duration < 0.5
              ? null
              : {
                  url: URL.createObjectURL(blob),
                  duration,
                  size: blob.size,
                  mimeType,
                  waveform,
                },
          );
        };
        session.recorder.stop();
      }),
    [teardown],
  );

  const cancel = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return;
    session.recorder.onstop = null;
    if (session.recorder.state !== "inactive") session.recorder.stop();
    teardown();
  }, [teardown]);

  return { recording, elapsed, levels, start, stop, cancel };
}
