"use client";

import { useOptimistic, useTransition } from "react";
import { setEmailDigestAction } from "./actions";

export function EmailToggle({ enabled, available }: { enabled: boolean; available: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(enabled);
  const [, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-medium">📧 Resumo diário por e-mail</p>
        <p className="text-sm text-muted">
          {available
            ? "Um e-mail por manhã com as vagas novas (só quando houver)."
            : "O envio de e-mails não está configurado neste servidor."}
        </p>
      </div>
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={optimistic}
          aria-label="Receber resumo diário por e-mail"
          onChange={(e) => {
            const next = e.target.checked;
            startTransition(async () => {
              setOptimistic(next);
              await setEmailDigestAction(next);
            });
          }}
        />
        <span className="h-7 w-12 rounded-full bg-foreground/15 transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40" />
        <span className="absolute left-1 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </label>
    </div>
  );
}
