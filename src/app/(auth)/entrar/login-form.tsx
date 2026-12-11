"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button, Field, inputClass } from "@/components/ui";
import { login } from "@/lib/auth/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  const redirectTo = useSearchParams().get("redirectTo") ?? "";

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.message && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">
          {state.message}
        </p>
      )}

      <Field label="E-mail" name="email" errors={state.fieldErrors?.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={state.values?.email}
          aria-invalid={!!state.fieldErrors?.email}
          className={inputClass}
        />
      </Field>

      <Field label="Senha" name="password" errors={state.fieldErrors?.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={!!state.fieldErrors?.password}
          className={inputClass}
        />
      </Field>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" name="remember" defaultChecked className="size-5 accent-[var(--brand)]" />
        <span>
          Lembre-se de mim
          <span className="block text-xs text-muted">Fica conectado por 30 dias. Desmarque em computador compartilhado.</span>
        </span>
      </label>

      <Button type="submit" disabled={pending}>
        {pending ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
