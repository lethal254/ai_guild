"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { playSound, setAmbient, unlockAudio, type SoundEvent } from "@/lib/sound/engine";
import {
  DEFAULT_SOUND_PREFS,
  readSoundPrefs,
  writeSoundPrefs,
  type SoundPrefs,
} from "@/lib/sound/prefs";

type SoundContextValue = {
  prefs: SoundPrefs;
  play: (event: SoundEvent) => void;
  update: (patch: Partial<SoundPrefs>) => void;
};

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<SoundPrefs>(DEFAULT_SOUND_PREFS);

  useEffect(() => {
    const sync = () => {
      const next = readSoundPrefs();
      setPrefs(next);
      document.documentElement.classList.toggle("reduce-motion", next.reduceMotion);
      void setAmbient(next.enabled && next.ambient);
    };
    sync();
    window.addEventListener("guild-prefs", sync);
    const unlock = () => {
      void unlockAudio();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => {
      window.removeEventListener("guild-prefs", sync);
      window.removeEventListener("pointerdown", unlock);
    };
  }, []);

  const value = useMemo<SoundContextValue>(
    () => ({
      prefs,
      play: (event) => {
        void playSound(event);
      },
      update: (patch) => {
        setPrefs(writeSoundPrefs(patch));
      },
    }),
    [prefs],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    return {
      prefs: DEFAULT_SOUND_PREFS,
      play: () => undefined,
      update: () => undefined,
    };
  }
  return ctx;
}
