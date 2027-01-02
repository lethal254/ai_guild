import { readSoundPrefs } from "@/lib/sound/prefs";

export type SoundEvent =
  | "coin"
  | "click"
  | "scroll"
  | "bell"
  | "thud"
  | "chest"
  | "cannon"
  | "shimmer"
  | "flag"
  | "anchor"
  | "error";

const RELATIVE: Record<SoundEvent, number> = {
  coin: 0.5,
  click: 0.25,
  scroll: 0.35,
  bell: 0.45,
  thud: 0.3,
  chest: 0.6,
  cannon: 0.55,
  shimmer: 0.45,
  flag: 0.35,
  anchor: 0.4,
  error: 0.3,
};

let context: AudioContext | null = null;
let lastCoin = 0;
let ambientNodes: { stop: () => void } | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

export async function unlockAudio(): Promise<void> {
  const ctx = getContext();
  if (ctx && ctx.state === "suspended") await ctx.resume();
}

function tone(
  ctx: AudioContext,
  frequency: number,
  duration: number,
  gainValue: number,
  type: OscillatorType = "sine",
  slideTo?: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function noiseBurst(ctx: AudioContext, duration: number, gainValue: number, lowpass: number) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export async function playSound(event: SoundEvent): Promise<void> {
  const prefs = readSoundPrefs();
  if (!prefs.enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === "suspended") await ctx.resume();

  if (event === "coin") {
    const now = performance.now();
    if (now - lastCoin < 150) return;
    lastCoin = now;
  }

  const gain = prefs.volume * RELATIVE[event];
  switch (event) {
    case "coin":
      tone(ctx, 988, 0.08, gain, "triangle");
      window.setTimeout(() => tone(ctx, 1319, 0.1, gain * 0.9, "triangle"), 70);
      break;
    case "click":
      tone(ctx, 220, 0.06, gain, "square");
      break;
    case "scroll":
      noiseBurst(ctx, 0.28, gain, 1800);
      break;
    case "bell":
      tone(ctx, 660, 0.9, gain, "sine");
      tone(ctx, 1320, 0.7, gain * 0.4, "sine");
      tone(ctx, 1584, 0.55, gain * 0.25, "sine");
      break;
    case "thud":
      tone(ctx, 140, 0.25, gain, "sine", 70);
      break;
    case "chest":
      noiseBurst(ctx, 0.35, gain * 0.7, 900);
      tone(ctx, 180, 0.4, gain, "sawtooth", 90);
      window.setTimeout(() => tone(ctx, 880, 0.4, gain * 0.5, "triangle"), 280);
      break;
    case "cannon":
      noiseBurst(ctx, 0.45, gain, 400);
      tone(ctx, 80, 0.5, gain, "sine", 40);
      break;
    case "shimmer":
      tone(ctx, 1200, 0.35, gain, "sine", 1800);
      break;
    case "flag":
      noiseBurst(ctx, 0.2, gain * 0.6, 2400);
      tone(ctx, 392, 0.25, gain * 0.5, "triangle");
      break;
    case "anchor":
      noiseBurst(ctx, 0.4, gain, 700);
      tone(ctx, 110, 0.35, gain * 0.6, "sine", 60);
      break;
    case "error":
      tone(ctx, 180, 0.16, gain, "square");
      break;
  }
}

export async function setAmbient(on: boolean): Promise<void> {
  ambientNodes?.stop();
  ambientNodes = null;
  const prefs = readSoundPrefs();
  if (!on || !prefs.enabled || !prefs.ambient) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === "suspended") await ctx.resume();

  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 500;
  gain.gain.value = prefs.volume * 0.15;
  lfo.frequency.value = 0.12;
  lfoGain.gain.value = prefs.volume * 0.05;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  lfo.start();
  ambientNodes = {
    stop: () => {
      source.stop();
      lfo.stop();
    },
  };
}
