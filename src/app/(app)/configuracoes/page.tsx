import type { Metadata } from "next";
import { SubmitButton } from "@/components/submit-button";
import { Card, inputClass } from "@/components/ui";
import { logout } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";
import { env, features } from "@/lib/env";
import { deleteAccountAction } from "./actions";
import { EmailToggle } from "./email-toggle";
import { PushToggle } from "./push-toggle";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <h1 className="text-2xl font-bold">Ajustes</h1>

      <Card className="flex flex-col gap-4">
        <h2 className="font-semibold">Notificações</h2>
        <PushToggle vapidPublicKey={features.push ? env.NEXT_PUBLIC_VAPID_PUBLIC_KEY! : null} />
        <hr className="border-border" />
        <EmailToggle enabled={user.emailDigestEnabled} available={features.email} />
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">Conta</h2>
        <p className="text-sm">
          <span className="text-muted">Nome:</span> {user.name}
          <br />
          <span className="text-muted">E-mail:</span> {user.email}
        </p>
        <form action={logout}>
          <SubmitButton variant="secondary">Sair da conta</SubmitButton>
        </form>
      </Card>

      <Card className="flex flex-col gap-3 border-red-500/30">
        <h2 className="font-semibold text-red-600 dark:text-red-400">Excluir conta</h2>
        <p className="text-sm text-muted">
          Apaga sua conta, filtros e candidaturas para sempre. Não dá para desfazer.
        </p>
        <form action={deleteAccountAction} className="flex flex-col gap-2 sm:flex-row">
          <input
            name="confirm"
            required
            pattern="EXCLUIR"
            placeholder='Digite "EXCLUIR" para confirmar'
            aria-label='Digite "EXCLUIR" para confirmar'
            className={inputClass}
          />
          <SubmitButton variant="danger" className="shrink-0">
            Excluir minha conta
          </SubmitButton>
        </form>
      </Card>
    </div>
  );
}
