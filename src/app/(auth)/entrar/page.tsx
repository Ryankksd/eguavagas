import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-6 pt-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Bem-vindo de volta</h1>
        <p className="mt-1 text-muted">Entre para ver as vagas novas de hoje.</p>
      </div>
      {/* O formulário lê ?redirectTo= da URL, que só existe na hora da requisição. */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="text-center text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-semibold text-brand hover:underline">
          Criar conta grátis
        </Link>
      </p>
    </div>
  );
}
