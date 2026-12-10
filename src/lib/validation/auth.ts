import { z } from "zod";

/**
 * Regras dos formulários de conta. O mesmo schema serve para validar no
 * servidor e para gerar as mensagens de erro em português.
 */

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Digite um e-mail válido." }));

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Digite pelo menos 2 letras." })
    .max(80, { error: "Use no máximo 80 caracteres." }),
  email,
  password: z
    .string()
    .min(8, { error: "A senha precisa ter pelo menos 8 caracteres." })
    // O bcrypt só considera os primeiros 72 bytes da senha.
    .refine((p) => new TextEncoder().encode(p).length <= 72, { error: "A senha é longa demais." }),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "Digite sua senha." }),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/** Estado devolvido pelas Server Actions para o formulário mostrar erros. */
export type FormState = {
  /** Erro geral (ex.: "E-mail ou senha incorretos."). */
  message?: string;
  /** Erros por campo (ex.: { email: ["Digite um e-mail válido."] }). */
  fieldErrors?: Record<string, string[] | undefined>;
  /** Valores digitados, para o formulário não "esvaziar" quando dá erro. */
  values?: Record<string, string>;
};
