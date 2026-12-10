-- Novas fontes de vagas: sites das empresas (Greenhouse/Lever) e Adzuna.
ALTER TYPE "public"."job_source" ADD VALUE 'empresas' BEFORE 'remotive';--> statement-breakpoint
ALTER TYPE "public"."job_source" ADD VALUE 'adzuna' BEFORE 'remotive';--> statement-breakpoint
-- As fontes escolhidas nos filtros passam a ser texto: assim dá para ligar
-- fontes novas para todo mundo nesta mesma migração (um valor novo de enum
-- não pode ser usado na mesma transação em que foi criado).
ALTER TABLE "user_filters" ALTER COLUMN "sources" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "user_filters" ALTER COLUMN "sources" SET DATA TYPE text[] USING "sources"::text[];--> statement-breakpoint
ALTER TABLE "user_filters" ALTER COLUMN "sources" SET DEFAULT '{}';--> statement-breakpoint
-- Quem já tinha filtros passa a receber as fontes novas também.
UPDATE "user_filters"
SET "sources" = "sources" || ARRAY(SELECT s FROM unnest(ARRAY['empresas', 'adzuna']) AS s WHERE NOT s = ANY("sources"));
