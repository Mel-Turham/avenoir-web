"use client";

import { useEffect, useEffectEvent, useRef } from "react";

const HEARTBEAT_MS = 3_000;
const IDLE_MS = 6_000;

export function useTypingSignal(
  conversationId: string,
  setTyping: (conversationId: string, typing: boolean) => void,
) {
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastInput = useRef(0);
  const active = useRef<string | null>(null);

  const latestSetTyping = useRef(setTyping);

  useEffect(() => {
    latestSetTyping.current = setTyping;
  });

  const emit = (id: string, typing: boolean) =>
    latestSetTyping.current(id, typing);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    if (active.current) emit(active.current, false);
    active.current = null;
  };

  const notify = (value: string) => {
    if (!value.trim()) return stop();
    lastInput.current = Date.now();
    if (active.current === conversationId) return;
    stop();
    active.current = conversationId;
    emit(conversationId, true);
    timer.current = setInterval(() => {
      if (!active.current) return;
      if (Date.now() - lastInput.current > IDLE_MS) return stop();
      emit(active.current, true);
    }, HEARTBEAT_MS);
  };

  const leave = useEffectEvent((id: string) => {
    if (active.current === id) stop();
  });

  useEffect(() => {
    return () => leave(conversationId);
  }, [conversationId]);

  return { notify, stop };
}
