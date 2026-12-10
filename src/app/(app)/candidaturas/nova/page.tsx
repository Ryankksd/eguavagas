import type { Metadata } from "next";
import Link from "next/link";
import { createApplicationAction } from "../actions";
import { ApplicationForm } from "../application-form";

export const metadata: Metadata = { title: "Nova candidatura" };

/** Candidatura manual: para vagas que você achou fora do app. */
export default function NewApplicationPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <Link href="/candidaturas" className="text-sm text-muted hover:text-foreground">
        ← Voltar ao quadro
      </Link>
      <div>
        <h1 className="text-2xl font-bold">Nova candidatura</h1>
        <p className="text-sm text-muted">Achou uma vaga em outro lugar? Registre aqui para acompanhar no quadro.</p>
      </div>
      <ApplicationForm action={createApplicationAction} showStage submitLabel="Criar candidatura" />
    </div>
  );
}
