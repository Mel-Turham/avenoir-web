const STORAGE_KEY = "avenoir.notification-sound";
const MIN_GAP = 900;
const VOLUME = 0.32;

const NOTES = [
  { frequency: 698.46, at: 0, duration: 0.45 },
  { frequency: 880, at: 0.12, duration: 0.45 },
  { frequency: 1046.5, at: 0.24, duration: 0.75 },
];

const PARTIALS = [
  { ratio: 1, level: 1, decay: 1 },
  { ratio: 2, level: 0.32, decay: 0.55 },
  { ratio: 3, level: 0.12, decay: 0.35 },
];

let context: AudioContext | null = null;
let lastPlayed = 0;

function getContext() {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  context ??= new AudioContext();
  return context;
}

export function unlockNotificationSound() {
  const ctx = getContext();
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  return ctx?.state === "running";
}

export function isNotificationSoundEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setNotificationSoundEnabled(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {}
}

function chime(ctx: AudioContext) {
  const start = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.value = VOLUME;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.ratio.value = 4;
  master.connect(compressor).connect(ctx.destination);

  for (const note of NOTES) {
    const begin = start + note.at;
    for (const partial of PARTIALS) {
      const end = begin + note.duration * partial.decay;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.frequency.setValueAtTime(note.frequency * partial.ratio, begin);
      gain.gain.setValueAtTime(0.0001, begin);
      gain.gain.exponentialRampToValueAtTime(partial.level, begin + 0.006);
      gain.gain.exponentialRampToValueAtTime(partial.level * 0.35, begin + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain).connect(master);
      oscillator.start(begin);
      oscillator.stop(end + 0.05);
    }
  }
}

export function playNotificationSound() {
  if (!isNotificationSoundEnabled()) return;
  const ctx = getContext();
  if (!ctx) return;
  const now = performance.now();
  if (now - lastPlayed < MIN_GAP) return;
  lastPlayed = now;
  if (ctx.state === "running") {
    chime(ctx);
    return;
  }
  const requestedAt = now;
  ctx
    .resume()
    .then(() => {
      if (ctx.state === "running" && performance.now() - requestedAt < 400) {
        chime(ctx);
      }
    })
    .catch(() => {});
}
