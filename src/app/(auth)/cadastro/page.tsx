import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignupPage() {
  return (
    <div className="flex flex-col gap-6 pt-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Criar conta</h1>
        <p className="mt-1 text-muted">Grátis. Em 1 minuto você configura seus filtros.</p>
      </div>
      <SignupForm />
      <p className="text-center text-sm text-muted">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-semibold text-brand hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
