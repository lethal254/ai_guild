"use client";

import { useSound } from "@/components/sound/SoundProvider";

export function SoundPrompt({ show }: { show: boolean }) {
  const { prefs, update, play } = useSound();
  if (!show || prefs.prompted) return null;
  return (
    <div className="parchment mt-4 p-4" role="dialog" aria-labelledby="sound-prompt-title">
      <p id="sound-prompt-title" className="font-semibold text-ink-900">
        Want sound effects on yer voyage?
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          className="btn btn-gold"
          type="button"
          onClick={() => {
            update({ enabled: true, prompted: true });
            play("bell");
          }}
        >
          Aye
        </button>
        <button
          className="btn btn-ghost text-ink-900"
          type="button"
          onClick={() => update({ enabled: false, prompted: true })}
        >
          No thanks
        </button>
      </div>
    </div>
  );
}
