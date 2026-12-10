import { APPLICATION_STAGES, type ApplicationStage } from "@/lib/domain";

/** Cálculos do painel. Funções puras: recebem as candidaturas e devolvem números. */

type ApplicationLike = {
  stage: ApplicationStage;
  nextStep: string | null;
  nextStepAt: Date | null;
};

/** Etapas que significam "a empresa respondeu" (positivamente ou não). */
const RESPONDED: ApplicationStage[] = ["entrevista", "teste_tecnico", "aprovado", "nao_rolou"];

export function computeStats<T extends ApplicationLike>(applications: T[], now = new Date()) {
  const byStage = Object.fromEntries(APPLICATION_STAGES.map((s) => [s, 0])) as Record<ApplicationStage, number>;
  for (const app of applications) byStage[app.stage]++;

  // Só conta quem realmente se candidatou (as "salvas" ainda não foram enviadas).
  const applied = applications.filter((a) => a.stage !== "salva").length;
  const responded = applications.filter((a) => RESPONDED.includes(a.stage)).length;

  const upcoming = applications
    .filter((a) => a.nextStepAt && a.nextStepAt.getTime() >= now.getTime() && a.stage !== "nao_rolou")
    .sort((a, b) => a.nextStepAt!.getTime() - b.nextStepAt!.getTime())
    .slice(0, 5);

  return {
    total: applications.length,
    applied,
    interviews: byStage.entrevista + byStage.teste_tecnico,
    responseRate: applied === 0 ? 0 : Math.round((responded / applied) * 100),
    byStage,
    upcoming,
  };
}
