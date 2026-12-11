-- Novos níveis (pleno, sênior, especialista). O tipo é recriado porque a
-- ordem mudou; as colunas passam por text no meio do caminho.
ALTER TABLE "jobs" ALTER COLUMN "level" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "jobs" ALTER COLUMN "level" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "user_filters" ALTER COLUMN "levels" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "user_filters" ALTER COLUMN "levels" SET DATA TYPE text[];--> statement-breakpoint
DROP TYPE "public"."job_level";--> statement-breakpoint
CREATE TYPE "public"."job_level" AS ENUM('estagio', 'trainee', 'junior', 'pleno', 'senior', 'especialista', 'outro');--> statement-breakpoint
-- Vagas já salvas como "outro" ganham o nível certo pelo título.
UPDATE "jobs" SET "level" = 'especialista' WHERE "level" = 'outro' AND "title" ~* '\m(especialista|specialist|lead|l[ií]der|lideran[çc]a|head|staff|principal|coordenador|coordenadora|gerente|manager|diretor|diretora|director|cto|supervisor|supervisora)\M';--> statement-breakpoint
UPDATE "jobs" SET "level" = 'senior' WHERE "level" = 'outro' AND "title" ~* '\m(s[eê]nior|sr)\M';--> statement-breakpoint
UPDATE "jobs" SET "level" = 'pleno' WHERE "level" = 'outro' AND "title" ~* '\m(pleno|mid[- ]level)\M';--> statement-breakpoint
ALTER TABLE "jobs" ALTER COLUMN "level" SET DATA TYPE "public"."job_level" USING "level"::"public"."job_level";--> statement-breakpoint
ALTER TABLE "jobs" ALTER COLUMN "level" SET DEFAULT 'outro';--> statement-breakpoint
-- Filtros que ainda estavam no padrão antigo (só estágio/júnior) passam a aceitar tudo.
UPDATE "user_filters" SET "levels" = '{}' WHERE "levels" @> ARRAY['estagio', 'junior', 'trainee'] AND cardinality("levels") = 3;--> statement-breakpoint
UPDATE "user_filters" SET "excluded_keywords" = '{}' WHERE "excluded_keywords" = ARRAY['sênior', 'senior', 'pleno'] OR "excluded_keywords" = ARRAY['sênior', 'pleno'];--> statement-breakpoint
UPDATE "user_filters" SET "keywords" = '{}' WHERE "keywords" = ARRAY['estágio', 'desenvolvedor', 'suporte', 'qa', 'ti'];--> statement-breakpoint
ALTER TABLE "user_filters" ALTER COLUMN "levels" SET DATA TYPE "public"."job_level"[] USING "levels"::"public"."job_level"[];--> statement-breakpoint
ALTER TABLE "user_filters" ALTER COLUMN "levels" SET DEFAULT '{}';
