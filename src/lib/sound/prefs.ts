export const SOUND_KEYS = {
  enabled: "guild.sound.enabled",
  volume: "guild.sound.volume",
  ambient: "guild.sound.ambient",
  prompted: "guild.sound.prompted",
  reduceMotion: "guild.motion.reduce",
} as const;

export type SoundPrefs = {
  enabled: boolean;
  volume: number;
  ambient: boolean;
  prompted: boolean;
  reduceMotion: boolean;
};

export const DEFAULT_SOUND_PREFS: SoundPrefs = {
  enabled: false,
  volume: 0.3,
  ambient: false,
  prompted: false,
  reduceMotion: false,
};

export function readSoundPrefs(): SoundPrefs {
  if (typeof window === "undefined") return DEFAULT_SOUND_PREFS;
  const volumeRaw = window.localStorage.getItem(SOUND_KEYS.volume);
  const volume = volumeRaw == null ? DEFAULT_SOUND_PREFS.volume : Number(volumeRaw);
  return {
    enabled: window.localStorage.getItem(SOUND_KEYS.enabled) === "true",
    volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_SOUND_PREFS.volume,
    ambient: window.localStorage.getItem(SOUND_KEYS.ambient) === "true",
    prompted: window.localStorage.getItem(SOUND_KEYS.prompted) === "true",
    reduceMotion: window.localStorage.getItem(SOUND_KEYS.reduceMotion) === "true",
  };
}

export function writeSoundPrefs(patch: Partial<SoundPrefs>): SoundPrefs {
  const next = { ...readSoundPrefs(), ...patch };
  window.localStorage.setItem(SOUND_KEYS.enabled, String(next.enabled));
  window.localStorage.setItem(SOUND_KEYS.volume, String(next.volume));
  window.localStorage.setItem(SOUND_KEYS.ambient, String(next.ambient));
  window.localStorage.setItem(SOUND_KEYS.prompted, String(next.prompted));
  window.localStorage.setItem(SOUND_KEYS.reduceMotion, String(next.reduceMotion));
  window.dispatchEvent(new Event("guild-prefs"));
  return next;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return (
    readSoundPrefs().reduceMotion ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
