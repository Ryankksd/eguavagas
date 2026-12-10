import { getCurrentUser } from "@/lib/auth/session";
import { toCsv } from "@/lib/csv";
import { listApplications } from "@/lib/data/applications";
import { STAGE_LABELS } from "@/lib/domain";

/** GET /candidaturas/exportar -> arquivo CSV com todas as candidaturas do usuário. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Não autorizado", { status: 401 });

  const applications = await listApplications(user.id);
  const csv = toCsv(
    ["Empresa", "Cargo", "Etapa", "Link", "Salário", "Contato do recrutador", "Próxima etapa", "Data da próxima etapa", "Anotações", "Criada em", "Atualizada em"],
    applications.map((a) => [
      a.company,
      a.role,
      STAGE_LABELS[a.stage],
      a.url,
      a.salary,
      a.recruiterContact,
      a.nextStep,
      a.nextStepAt,
      a.notes,
      a.createdAt,
      a.updatedAt,
    ]),
  );

  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="candidaturas-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
