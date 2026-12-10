/** Esqueleto mostrado enquanto a página carrega os dados do usuário. */
export default function Loading() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-busy="true" aria-label="Carregando">
      <div className="h-8 w-48 rounded-lg bg-foreground/10" />
      <div className="h-24 rounded-2xl bg-foreground/5" />
      <div className="h-24 rounded-2xl bg-foreground/5" />
      <div className="h-24 rounded-2xl bg-foreground/5" />
    </div>
  );
}
