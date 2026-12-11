/**
 * Popula o banco com dados de EXEMPLO, para demonstrar o site sem esperar a
 * busca real das 7h. Empresas e vagas são fictícias.
 *
 * Uso: `npm run db:seed` (pode rodar várias vezes: apaga e recria os dados de exemplo).
 * Login de demonstração: demo@eguavagas.dev / demo1234
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const DEMO_EMAIL = "demo@eguavagas.dev";
const DEMO_PASSWORD = "demo1234";
const SEED_PREFIX = "exemplo-";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);
const daysFromNow = (n: number) => new Date(Date.now() + n * DAY);

async function main() {
  const { createDb } = await import("./client");
  const schema = await import("./schema");
  const { eq, like } = await import("drizzle-orm");
  const bcrypt = (await import("bcryptjs")).default;

  const { db, kind, close } = createDb();

  // 1. Limpa os dados de exemplo anteriores (o cascade apaga filtros, matches, candidaturas...).
  await db.delete(schema.users).where(eq(schema.users.email, DEMO_EMAIL));
  await db.delete(schema.jobs).where(like(schema.jobs.externalId, `${SEED_PREFIX}%`));

  // 2. Usuário de demonstração + filtros.
  const [user] = await db
    .insert(schema.users)
    .values({
      name: "Usuária Demo",
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
    })
    .returning();

  await db.insert(schema.userFilters).values({
    userId: user.id,
    keywords: ["estágio", "desenvolvedor", "suporte", "qa", "ti"],
    excludedKeywords: ["sênior", "pleno"],
    levels: ["estagio", "junior", "trainee"],
    modalities: ["remoto", "hibrido", "presencial"],
    cities: ["Belém", "Ananindeua"],
    sources: ["gupy", "github", "empresas", "adzuna"],
  });

  // 3. Vagas fictícias de várias fontes.
  const jobRows: Omit<typeof schema.jobs.$inferInsert, "url" | "externalId">[] = [
    { source: "gupy", title: "Estágio em Desenvolvimento Web", company: "Açaí Tech", city: "Belém", state: "PA", modality: "hibrido", level: "estagio", summary: "React, TypeScript e APIs REST. Bolsa + VT.", publishedAt: daysAgo(0) },
    { source: "gupy", title: "Estágio em Suporte de TI", company: "Banco Marajó", city: "Ananindeua", state: "PA", modality: "presencial", level: "estagio", summary: "Atendimento a usuários, redes e Windows.", publishedAt: daysAgo(0) },
    { source: "gupy", title: "Analista de QA Júnior", company: "Ver-o-Código", city: "São Paulo", state: "SP", modality: "remoto", level: "junior", summary: "Testes manuais e automatizados com Playwright.", publishedAt: daysAgo(1) },
    { source: "github", title: "[Remoto] Desenvolvedor(a) Front-end Júnior", company: "Tucupi Labs", modality: "remoto", level: "junior", summary: "Vue/React, CSS e acessibilidade.", publishedAt: daysAgo(0) },
    { source: "github", title: "[Estágio] Back-end Node.js", company: "Cuia Systems", modality: "remoto", level: "estagio", summary: "Node.js, PostgreSQL e testes.", publishedAt: daysAgo(2) },
    { source: "github", title: "Trainee em Desenvolvimento", company: "Boto Software", city: "Recife", state: "PE", modality: "hibrido", level: "trainee", summary: "Programa de trainee com mentoria.", publishedAt: daysAgo(3) },
    { source: "remotive", title: "Junior QA Engineer", company: "Amazon River Apps", modality: "remoto", level: "junior", summary: "Remote, English required. Cypress/Playwright.", publishedAt: daysAgo(1) },
    { source: "remotive", title: "Junior Support Engineer", company: "Jambu Cloud", modality: "remoto", level: "junior", summary: "Customer support for a SaaS product.", publishedAt: daysAgo(4) },
    { source: "gupy", title: "Estágio em Dados", company: "Castanha Analytics", city: "Belém", state: "PA", modality: "hibrido", level: "estagio", summary: "SQL, Python e Power BI.", publishedAt: daysAgo(5) },
    { source: "gupy", title: "Desenvolvedor Pleno Java", company: "Carimbó Sistemas", city: "Belém", state: "PA", modality: "presencial", level: "outro", summary: "Vaga pleno (não combina com os filtros).", publishedAt: daysAgo(1) },
  ];

  const jobs = await db
    .insert(schema.jobs)
    .values(
      jobRows.map((job, i) => ({
        ...job,
        externalId: `${SEED_PREFIX}${i + 1}`,
        url: `https://example.com/vagas/${SEED_PREFIX}${i + 1}`,
        collectedAt: job.publishedAt ?? new Date(),
      })),
    )
    .returning();

  // 4. As 9 primeiras combinam com os filtros da demo (a "pleno" não).
  const matching = jobs.slice(0, 9);
  await db.insert(schema.jobMatches).values(
    matching.map((job, i) => ({
      userId: user.id,
      jobId: job.id,
      matchedAt: job.collectedAt,
      status: i < 4 ? ("nova" as const) : ("salva" as const),
    })),
  );

  // 5. Candidaturas em várias etapas do quadro, com linha do tempo.
  type Stage = (typeof schema.APPLICATION_STAGES)[number];
  const applicationSeeds: {
    company: string;
    role: string;
    stages: Stage[];
    startedDaysAgo: number;
    nextStep?: string;
    nextStepAt?: Date;
    salary?: string;
    jobIndex?: number;
  }[] = [
    { company: "Castanha Analytics", role: "Estágio em Dados", stages: ["salva"], startedDaysAgo: 5, jobIndex: 8 },
    { company: "Cuia Systems", role: "[Estágio] Back-end Node.js", stages: ["salva", "candidatei"], startedDaysAgo: 2, jobIndex: 4 },
    { company: "Jambu Cloud", role: "Junior Support Engineer", stages: ["salva", "candidatei", "entrevista"], startedDaysAgo: 10, nextStep: "Entrevista com RH", nextStepAt: daysFromNow(2), jobIndex: 7 },
    { company: "Igarapé Digital", role: "Estágio Front-end", stages: ["candidatei", "entrevista", "teste_tecnico"], startedDaysAgo: 14, nextStep: "Entregar teste técnico", nextStepAt: daysFromNow(4), salary: "R$ 1.500 (bolsa)" },
    { company: "Miriti Games", role: "Estágio em QA", stages: ["candidatei", "entrevista", "aprovado"], startedDaysAgo: 30, salary: "R$ 1.800 (bolsa)" },
    { company: "Pororoca Bank", role: "Trainee de Tecnologia", stages: ["candidatei", "nao_rolou"], startedDaysAgo: 20 },
  ];

  for (const seed of applicationSeeds) {
    const finalStage = seed.stages[seed.stages.length - 1];
    const job = seed.jobIndex !== undefined ? jobs[seed.jobIndex] : undefined;
    const [application] = await db
      .insert(schema.applications)
      .values({
        userId: user.id,
        jobId: job?.id ?? null,
        company: seed.company,
        role: seed.role,
        url: job?.url ?? null,
        salary: seed.salary ?? null,
        stage: finalStage,
        nextStep: seed.nextStep ?? null,
        nextStepAt: seed.nextStepAt ?? null,
        notes: "Dados de exemplo.",
        createdAt: daysAgo(seed.startedDaysAgo),
      })
      .returning();

    // Um evento por mudança de etapa, espaçados no tempo.
    await db.insert(schema.applicationEvents).values(
      seed.stages.map((stage, i) => ({
        applicationId: application.id,
        fromStage: i === 0 ? null : seed.stages[i - 1],
        toStage: stage,
        createdAt: daysAgo(seed.startedDaysAgo - i * 2),
      })),
    );
  }

  // 6. Uma execução da busca diária, para o painel mostrar "última busca".
  await db.insert(schema.cronRuns).values({
    startedAt: daysAgo(0),
    finishedAt: daysAgo(0),
    fetchedCount: jobs.length,
    insertedCount: jobs.length,
    matchedCount: matching.length,
    errors: {},
  });

  console.log(`✅ Seed concluído (${kind}): ${jobs.length} vagas, ${applicationSeeds.length} candidaturas.`);
  console.log(`   Login de demonstração: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  await close();
}

main().catch((error) => {
  console.error("❌ Falha no seed:", error);
  process.exit(1);
});
