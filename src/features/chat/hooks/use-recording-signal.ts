"use client";

import { useEffect, useEffectEvent } from "react";

const HEARTBEAT_MS = 4_000;

export function useRecordingSignal(
  conversationId: string,
  recording: boolean,
  setRecording: (conversationId: string, recording: boolean) => void,
) {
  const emit = useEffectEvent((id: string, active: boolean) =>
    setRecording(id, active),
  );

  useEffect(() => {
    if (!recording) return;
    emit(conversationId, true);
    const timer = setInterval(() => emit(conversationId, true), HEARTBEAT_MS);
    return () => {
      clearInterval(timer);
      emit(conversationId, false);
    };
  }, [recording, conversationId]);
}
