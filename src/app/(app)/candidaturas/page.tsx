import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listApplications } from "@/lib/data/applications";
import { Board } from "./board";

export const metadata: Metadata = { title: "Quadro de candidaturas" };

export default async function ApplicationsPage() {
  const user = await requireUser();
  const applications = await listApplications(user.id);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Candidaturas</h1>
          <p className="text-sm text-muted">
            {applications.length} no quadro. <span className="hidden md:inline">Arraste os cartões para mudar de etapa.</span>
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/candidaturas/exportar" className={buttonClass("secondary")} download>
            ⬇️ CSV
          </a>
          <Link href="/candidaturas/nova" className={buttonClass("primary")}>
            + Nova
          </Link>
        </div>
      </div>
      <Board
        applications={applications.map((a) => ({
          id: a.id,
          company: a.company,
          role: a.role,
          stage: a.stage,
          nextStep: a.nextStep,
          nextStepAt: a.nextStepAt,
        }))}
      />
    </div>
  );
}
