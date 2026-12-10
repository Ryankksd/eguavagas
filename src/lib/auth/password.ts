import bcrypt from "bcryptjs";

/**
 * Custo do bcrypt: cada +1 dobra o tempo para calcular o hash.
 * 12 leva ~200ms, imperceptível no login e caro demais para ataques de força bruta.
 */
const BCRYPT_COST = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Hash de uma senha qualquer, usado quando o e-mail não existe.
 * Assim o login demora o mesmo tempo com ou sem conta, e ninguém descobre
 * quais e-mails estão cadastrados medindo o tempo de resposta.
 */
export const DUMMY_HASH = "$2b$12$31QrYA1RCAHn8MSDnjALduyOJB/oksBc9Q1N1/F9kG0mRTHTPITS2";
