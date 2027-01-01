"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/actions";

export function ActionForm({
  action,
  children,
  className,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      {state.error ? <p className="mt-3 text-sm text-rose">{state.error}</p> : null}
      {state.message ? <p className="mt-3 text-sm text-teal">{state.message}</p> : null}
      {state.magicLink ? (
        <p className="mt-2 break-all text-sm">
          <a className="text-gold underline" href={state.magicLink}>
            Open magic link
          </a>
        </p>
      ) : null}
      {pending ? <p className="mt-2 text-sm text-muted">Working…</p> : null}
    </form>
  );
}
