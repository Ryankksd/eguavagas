import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";

/** Página inicial provisória. A landing page completa vem na Etapa 4. */
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="flex items-center justify-between">
        <span className="text-xl font-bold text-brand">{siteConfig.name}</span>
        <ThemeToggle />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{siteConfig.tagline}</h1>
      <p className="text-lg text-muted">{siteConfig.description}</p>
      <p className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
        🚧 Em construção: a base do projeto e o banco de dados estão prontos.
      </p>
    </main>
  );
}
