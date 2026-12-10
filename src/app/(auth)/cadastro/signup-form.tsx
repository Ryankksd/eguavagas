"use client";

import { useActionState } from "react";
import { Button, Field, inputClass } from "@/components/ui";
import { signup } from "@/lib/auth/actions";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, {});

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <Field label="Nome" name="name" errors={state.fieldErrors?.name}>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          defaultValue={state.values?.name}
          aria-invalid={!!state.fieldErrors?.name}
          className={inputClass}
        />
      </Field>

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

      <Field label="Senha" name="password" errors={state.fieldErrors?.password} hint="Mínimo de 8 caracteres.">
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          aria-invalid={!!state.fieldErrors?.password}
          className={inputClass}
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Criando conta..." : "Criar conta"}
      </Button>
    </form>
  );
}
