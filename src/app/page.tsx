import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClass } from "@/components/ui";
import { siteConfig } from "@/config/site";

/**
 * Página inicial pública (landing page). Totalmente estática: é gerada no
 * build e carrega instantaneamente, inclusive no celular com 3G.
 */

const STEPS = [
  { emoji: "🎯", title: "Diga o que procura", text: "Palavras-chave, nível, modalidade e cidades. Leva 1 minuto." },
  { emoji: "🌅", title: "Toda manhã, às 7h", text: "Buscamos vagas novas na Gupy e nos repositórios de vagas da comunidade." },
  { emoji: "🔔", title: "Você é avisado", text: "Notificação no celular, e-mail com o resumo e a aba “Novas hoje”." },
];

const FEATURES = [
  { emoji: "✨", title: "Só o que combina", text: "Filtra por estágio, júnior e trainee e descarta “sênior” e “pleno” automaticamente." },
  { emoji: "📍", title: "Perto de você", text: "Presencial só nas cidades que você escolher. Vagas remotas passam sempre." },
  { emoji: "🗂️", title: "Quadro de candidaturas", text: "Salvas → Candidatei → Entrevista → Teste → Aprovado. Arraste ou toque para mover." },
  { emoji: "📅", title: "Nunca perca uma etapa", text: "Próximos compromissos no painel, com data e hora de cada entrevista." },
  { emoji: "📱", title: "Instala no celular", text: "Funciona como app: ícone na tela inicial, tela cheia e notificações." },
  { emoji: "📊", title: "Seus números", text: "Taxa de resposta, funil por etapa e exportação para planilha (CSV)." },
];

function PhoneMockup() {
  return (
    <div aria-hidden className="relative mx-auto w-[280px] shrink-0 sm:w-[300px]">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand/40 via-fuchsia-500/20 to-accent/30 blur-2xl" />
      <div className="rounded-[2.5rem] border-[10px] border-foreground/90 bg-background p-3 shadow-2xl">
        {/* Notificação */}
        <div className="mb-3 flex gap-3 rounded-2xl border border-border bg-surface p-3 shadow-lg">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand font-black text-white">É</span>
          <div className="min-w-0 text-left">
            <p className="text-xs font-bold">Égua, 5 vagas novas! 🎉</p>
            <p className="truncate text-xs text-muted">Estágio em Desenvolvimento Web — Açaí Tech</p>
          </div>
        </div>
        <p className="px-1 pb-2 text-left text-sm font-bold">Vagas para você</p>
        {[
          { title: "Estágio em Suporte de TI", company: "Banco Marajó · Ananindeua", tags: ["Nova", "Estágio", "Presencial"] },
          { title: "Dev Front-end Júnior", company: "Tucupi Labs", tags: ["Nova", "Júnior", "Remoto"] },
          { title: "Analista de QA Júnior", company: "Ver-o-Código", tags: ["Júnior", "Remoto"] },
        ].map((job) => (
          <div key={job.title} className="mb-2 rounded-2xl border border-border bg-surface p-3 text-left">
            <div className="mb-1 flex flex-wrap gap-1">
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className={
                    tag === "Nova"
                      ? "rounded-full bg-accent/20 px-2 text-[10px] font-bold text-accent"
                      : "rounded-full border border-border px-2 text-[10px]"
                  }
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-sm font-semibold leading-tight">{job.title}</p>
            <p className="text-xs text-muted">{job.company}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col overflow-x-hidden">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <span className="text-xl font-extrabold text-brand">{siteConfig.name}</span>
        <nav className="flex items-center gap-2">
          <Link href="/entrar" className={buttonClass("ghost")}>
            Entrar
          </Link>
          <Link href="/cadastro" className={buttonClass("primary", "hidden sm:inline-flex")}>
            Criar conta
          </Link>
          <ThemeToggle />
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-20 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div className="flex flex-col items-start gap-6">
            <span className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
              Para quem busca estágio e primeiro emprego em tech
            </span>
            <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
              Égua, <span className="bg-gradient-to-r from-brand to-fuchsia-500 bg-clip-text text-transparent">vaga nova</span>!
              <br />
              Todo dia, no teu celular.
            </h1>
            <p className="max-w-xl text-lg text-muted">
              O {siteConfig.name} busca vagas de estágio e júnior toda manhã, te avisa só das que combinam com você e
              organiza suas candidaturas num quadro simples.
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/cadastro" className={buttonClass("primary", "h-12 px-6 text-base")}>
                Criar conta grátis
              </Link>
              <Link href="/entrar" className={buttonClass("secondary", "h-12 px-6 text-base")}>
                Já tenho conta
              </Link>
            </div>
            <p className="text-sm text-muted">Grátis · Sem anúncios · Instala como app</p>
          </div>
          <PhoneMockup />
        </section>

        {/* Como funciona */}
        <section className="border-y border-border bg-surface/60 py-16">
          <div className="mx-auto w-full max-w-6xl px-5">
            <h2 className="mb-10 text-center text-3xl font-extrabold tracking-tight">Como funciona</h2>
            <ol className="grid gap-6 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-6">
                  <span className="text-3xl">{step.emoji}</span>
                  <span className="text-sm font-semibold text-brand">Passo {i + 1}</span>
                  <h3 className="text-lg font-bold">{step.title}</h3>
                  <p className="text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Funcionalidades */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16">
          <h2 className="mb-3 text-center text-3xl font-extrabold tracking-tight">Tudo o que você precisa na busca</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-muted">
            Feito para o celular primeiro, porque é lá que a vaga chega.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="rounded-2xl border border-border bg-surface p-6 transition hover:-translate-y-0.5 hover:border-brand">
                <span className="text-2xl">{feature.emoji}</span>
                <h3 className="mt-3 font-bold">{feature.title}</h3>
                <p className="mt-1 text-sm text-muted">{feature.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Chamada final */}
        <section className="px-5 pb-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-3xl bg-gradient-to-br from-brand to-violet-900 px-6 py-14 text-center text-white">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Tua próxima vaga pode chegar amanhã às 7h.</h2>
            <p className="max-w-xl text-white/80">Crie sua conta, configure os filtros e deixa que a gente procura.</p>
            <Link
              href="/cadastro"
              className="inline-flex h-12 items-center rounded-xl bg-white px-6 font-bold text-violet-900 transition hover:bg-white/90"
            >
              Começar agora
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        <p>
          {siteConfig.name} · Feito no Pará 💜 · Vagas de fontes públicas (Gupy e comunidades do GitHub)
        </p>
      </footer>
    </div>
  );
}
