"use client";

import { useActionState, useEffect } from "react";
import type { ActionState } from "@/app/actions";
import { SoundPrompt } from "@/components/sound/SoundPrompt";
import { useSound } from "@/components/sound/SoundProvider";
import type { SoundEvent } from "@/lib/sound/engine";

export function ActionForm({
  action,
  children,
  className,
  successSound = "scroll",
  promptSound = false,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  successSound?: SoundEvent;
  promptSound?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const { play } = useSound();

  useEffect(() => {
    if (state.message) play(successSound);
    if (state.error) play("error");
  }, [state.message, state.error, play, successSound]);

  return (
    <form action={formAction} className={className}>
      {children}
      {state.error ? <p className="form-error mt-3 text-sm">{state.error}</p> : null}
      {state.message ? <p className="form-success mt-3 text-sm">{state.message}</p> : null}
      {state.magicLink ? (
        <p className="mt-2 break-all text-sm">
          <a className="text-gold underline" href={state.magicLink}>
            Open magic link
          </a>
        </p>
      ) : null}
      {pending ? <p className="mt-2 text-sm text-muted">Working…</p> : null}
      {promptSound ? <SoundPrompt show={Boolean(state.message)} /> : null}
    </form>
  );
}
