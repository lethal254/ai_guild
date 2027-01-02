"use client";

import { useSound } from "@/components/sound/SoundProvider";

export function SoundToggle() {
  const { prefs, update, play } = useSound();
  return (
    <button
      type="button"
      className="hud-chip"
      aria-pressed={prefs.enabled}
      aria-label={prefs.enabled ? "Sound on" : "Sound off"}
      title={prefs.enabled ? "Sound on" : "Sound off"}
      onClick={() => {
        const enabled = !prefs.enabled;
        update({ enabled, prompted: true });
        if (enabled) play("click");
      }}
    >
      {prefs.enabled ? "Sound on" : "Sound off"}
    </button>
  );
}
