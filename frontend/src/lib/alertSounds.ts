import type { AlertSound } from '../types';

export const ALERT_SOUNDS: Array<{ id: AlertSound; name: string; description: string }> = [
  { id: 'chime', name: 'Soft chime', description: 'Two warm notes for a new order.' },
  { id: 'bell', name: 'Counter bell', description: 'A short bell-like ring.' },
  { id: 'pop', name: 'Quick pop', description: 'A subtle pop for busy kitchens.' },
  { id: 'alert', name: 'Double alert', description: 'A clearer two-beep alert.' },
];

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!context) context = new AudioCtor();
  return context;
}

async function prepare() {
  const ctx = getContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return null;
    }
  }
  return ctx;
}

function tone(
  ctx: AudioContext,
  {
    frequency,
    start,
    duration,
    volume,
    type = 'sine',
  }: { frequency: number; start: number; duration: number; volume: number; type?: OscillatorType },
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);
  gain.gain.setValueAtTime(0, ctx.currentTime + start);
  gain.gain.linearRampToValueAtTime(Math.max(0.01, volume), ctx.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + start);
  oscillator.stop(ctx.currentTime + start + duration + 0.02);
}

export async function primeAlertAudio(): Promise<boolean> {
  const ctx = await prepare();
  if (!ctx) return false;
  // A zero-length silent tone unlocks audio after a user gesture.
  tone(ctx, { frequency: 440, start: 0, duration: 0.01, volume: 0.0001 });
  return true;
}

export async function playAlertSound(sound: AlertSound, volume: number): Promise<boolean> {
  const ctx = await prepare();
  if (!ctx) return false;
  const level = Math.min(1, Math.max(0, Number(volume) || 0));
  if (level <= 0) return true;

  if (sound === 'bell') {
    tone(ctx, { frequency: 880, start: 0, duration: 0.7, volume: level * 0.22, type: 'triangle' });
    tone(ctx, { frequency: 1320, start: 0, duration: 0.5, volume: level * 0.09, type: 'sine' });
    return true;
  }
  if (sound === 'pop') {
    tone(ctx, { frequency: 620, start: 0, duration: 0.12, volume: level * 0.3 });
    tone(ctx, { frequency: 320, start: 0.03, duration: 0.12, volume: level * 0.18 });
    return true;
  }
  if (sound === 'alert') {
    tone(ctx, { frequency: 740, start: 0, duration: 0.16, volume: level * 0.25, type: 'square' });
    tone(ctx, { frequency: 920, start: 0.2, duration: 0.2, volume: level * 0.22, type: 'square' });
    return true;
  }
  tone(ctx, { frequency: 660, start: 0, duration: 0.28, volume: level * 0.22 });
  tone(ctx, { frequency: 990, start: 0.16, duration: 0.35, volume: level * 0.16 });
  return true;
}
