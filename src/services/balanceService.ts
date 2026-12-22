import { DEMO_ACCOUNTS } from '../data/demoAccounts';
import { BalanceResponse } from '../types/balance';

// Los saldos ficticios solo existen en memoria durante la ejecución de la aplicación.
const balances = new Map<number, BalanceResponse>(
  DEMO_ACCOUNTS.map((account) => [account.id, { currency: 'COP', accountBalance: account.initialBalance }]),
);

export class InvalidSessionError extends Error {
  constructor() {
    super('La sesión simulada no es válida.');
    this.name = 'InvalidSessionError';
  }
}

export class InsufficientFundsError extends Error {
  constructor() {
    super('Saldo insuficiente para realizar la transferencia.');
    this.name = 'InsufficientFundsError';
  }
}

function getAccountBalance(accountId: number): BalanceResponse {
  const balance = balances.get(accountId);
  if (!balance) throw new InvalidSessionError();
  return balance;
}

function getAccountId(token: string): number {
  const account = DEMO_ACCOUNTS.find((item) => token === `token-simulado-usuario-${item.id}`);
  if (!account) throw new InvalidSessionError();
  return account.id;
}

/** Simula GET /balance; los tokens no representan autenticación real. */
export async function getBalance(token: string): Promise<BalanceResponse> {
  return { ...getAccountBalance(getAccountId(token)) };
}

/** Aplica ambos movimientos de forma síncrona después de todas las validaciones. */
export function transferBalance(senderToken: string, recipientId: number, value: number): void {
  const senderId = getAccountId(senderToken);
  const sender = getAccountBalance(senderId);
  const recipient = getAccountBalance(recipientId);
  if (senderId === recipientId) throw new Error('No puedes transferir a tu propia cuenta.');
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error('El valor debe ser un número entero positivo.');
  if (sender.accountBalance < value) throw new InsufficientFundsError();
  if (!Number.isSafeInteger(recipient.accountBalance + value)) throw new Error('El saldo del destinatario excede el límite permitido.');
  sender.accountBalance -= value;
  recipient.accountBalance += value;
}
