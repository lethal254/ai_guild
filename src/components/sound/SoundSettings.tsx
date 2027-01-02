"use client";

import { useSound } from "@/components/sound/SoundProvider";

export function SoundSettings() {
  const { prefs, update, play } = useSound();
  return (
    <section className="wood-panel mt-6 space-y-4 p-6">
      <h2 className="font-display text-2xl">Sound and motion</h2>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={prefs.enabled}
          onChange={(event) => {
            update({ enabled: event.target.checked, prompted: true });
            if (event.target.checked) play("click");
          }}
        />
        Sound effects on
      </label>
      <label className="block text-sm">
        Volume
        <input
          className="mt-2 w-full"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={prefs.volume}
          onChange={(event) => update({ volume: Number(event.target.value) })}
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={prefs.ambient}
          onChange={(event) => update({ ambient: event.target.checked })}
        />
        Ambient sea (off by default)
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={prefs.reduceMotion}
          onChange={(event) => update({ reduceMotion: event.target.checked })}
        />
        Reduce motion
      </label>
    </section>
  );
}
