"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { type FormState, loginSchema, signupSchema } from "@/lib/validation/auth";
import { safeRedirectPath } from "./constants";
import { DUMMY_HASH, hashPassword, verifyPassword } from "./password";
import { createSession, deleteSession } from "./session";

/**
 * Server Actions de conta. Rodam só no servidor: o navegador envia o
 * formulário e recebe de volta o estado (erros) ou um redirecionamento.
 */

/** Código do Postgres para "violou uma restrição UNIQUE". */
const UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown): boolean {
  // O Drizzle embrulha o erro do driver em `cause`.
  const codes = [error, (error as { cause?: unknown })?.cause].map((e) => (e as { code?: string })?.code);
  return codes.includes(UNIQUE_VIOLATION);
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = signupSchema.safeParse(raw);
  const values = { name: raw.name ?? "", email: raw.email ?? "" };

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const { name, email, password } = parsed.data;
  let userId: string;
  try {
    const [user] = await db
      .insert(users)
      .values({ name, email, passwordHash: await hashPassword(password) })
      .returning({ id: users.id });
    userId = user.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { fieldErrors: { email: ["Já existe uma conta com este e-mail."] }, values };
    }
    throw error;
  }

  await createSession(userId);
  // Conta nova vai direto configurar os filtros.
  redirect("/filtros");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = loginSchema.safeParse(raw);
  const values = { email: raw.email ?? "" };

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const { email, password } = parsed.data;
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  // Compara mesmo sem usuário (com um hash falso) para o tempo de resposta ser igual.
  const passwordOk = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !passwordOk) {
    // Mensagem genérica: não revela se o e-mail existe.
    return { message: "E-mail ou senha incorretos.", values };
  }

  await createSession(user.id, { remember: raw.remember === "on" });
  redirect(safeRedirectPath(raw.redirectTo));
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/entrar");
}
