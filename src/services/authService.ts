import { DEMO_ACCOUNTS } from '../data/demoAccounts';
import { LoginRequest, LoginResponse } from '../types/auth';

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Correo o contraseña incorrectos.');
    this.name = 'InvalidCredentialsError';
  }
}

/** Simula POST /login sin conexión a un servidor. */
export async function login({ email, password }: LoginRequest): Promise<LoginResponse> {
  const normalizedEmail = email.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find(
    (candidate) => candidate.acceptedEmails.includes(normalizedEmail) && candidate.password === password,
  );

  if (!account) {
    throw new InvalidCredentialsError();
  }

  return {
    token: `token-simulado-usuario-${account.id}`,
    user: {
      id: account.id,
      name: account.name,
      email: normalizedEmail,
      documentNumber: account.documentNumber,
    },
  };
}
