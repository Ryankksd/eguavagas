import "server-only";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { SESSION_COOKIE } from "./constants";
import { SESSION_DURATION_MS, SHORT_SESSION_DURATION_MS, generateSessionToken, hashSessionToken } from "./token";

/**
 * Camada de acesso à sessão (o "Data Access Layer" da documentação do Next).
 * Toda página e Server Action protegida passa por aqui: é a checagem de verdade.
 * O proxy.ts só faz uma checagem rápida de "tem cookie?".
 */

/** Dados do usuário que podem circular pelo site (sem o hash da senha!). */
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  emailDigestEnabled: boolean;
};

/**
 * Cria a sessão no banco e grava o cookie httpOnly no navegador.
 * remember = "Lembre-se de mim": cookie de 30 dias. Sem ele, o cookie não tem
 * data de validade (o navegador apaga ao fechar) e a sessão expira em 1 dia.
 */
export async function createSession(userId: string, { remember = true }: { remember?: boolean } = {}): Promise<void> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + (remember ? SESSION_DURATION_MS : SHORT_SESSION_DURATION_MS));

  await db.insert(sessions).values({ id: await hashSessionToken(token), userId, expiresAt });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript da página não consegue ler (protege contra XSS)
    secure: process.env.NODE_ENV === "production", // só HTTPS em produção
    sameSite: "lax", // não é enviado em formulários vindos de outros sites (CSRF)
    path: "/",
    ...(remember ? { expires: expiresAt } : {}),
  });
}

/** Apaga a sessão do banco e o cookie (logout). */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.id, await hashSessionToken(token)));
  }
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Usuário logado, ou null.
 * O `cache` do React faz a consulta rodar uma vez só por requisição, mesmo que
 * o layout e a página chamem esta função.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      emailDigestEnabled: users.emailDigestEnabled,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, await hashSessionToken(token)))
    .limit(1);

  if (!row || row.expiresAt.getTime() < Date.now()) return null;

  return { id: row.id, name: row.name, email: row.email, emailDigestEnabled: row.emailDigestEnabled };
});

/** Igual ao getCurrentUser, mas manda para o login se não houver usuário. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  return user;
}
