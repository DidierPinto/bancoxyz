import { findDemoAccountByDocument, findDemoAccountByToken } from '../data/demoAccounts';
import { TransferRecord, TransferRequest, TransferResponse } from '../types/transfer';
import { getBalance, InsufficientFundsError, transferBalance } from './balanceService';
const transfers: Record<string, TransferRecord[]> = Object.create(null);

export class InvalidTransferError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidTransferError';
  }
}

export function getLocalDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidTransferDate(value: string, today = getLocalDate()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return year >= 1000 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day && value >= today;
}

/** Procesa una sola vez las transferencias vencidas, en orden de fecha y registro. */
export function processScheduledTransfers(today = getLocalDate()): number {
  const due = Object.entries(transfers).flatMap(([token, records]) =>
    records.filter((record) => record.status === 'scheduled' && record.date <= today)
      .map((record) => ({ token, record })),
  ).sort((a, b) => a.record.date.localeCompare(b.record.date));

  for (const { token, record } of due) {
    try {
      const recipient = findDemoAccountByDocument(record.payeer.document);
      if (!recipient) throw new Error('Destinatario no encontrado.');
      transferBalance(token, recipient.id, record.value);
      record.status = 'completed';
    } catch (error) {
      record.status = 'failed';
      record.failureReason = error instanceof InsufficientFundsError
        ? 'Saldo insuficiente.'
        : 'No fue posible procesar la transferencia.';
    }
  }
  return due.length;
}

/** Simula POST /transfer. Las transferencias futuras quedan pendientes en memoria. */
export async function createTransfer(token: string, request: TransferRequest): Promise<TransferResponse> {
  await getBalance(token);
  const document = request.payeerDocument.trim();
  const recipient = findDemoAccountByDocument(document);
  if (!recipient) throw new InvalidTransferError('Selecciona un documento de destinatario válido.');
  if (recipient.id === findDemoAccountByToken(token)?.id) {
    throw new InvalidTransferError('No puedes transferir a tu propia cuenta.');
  }
  if (!Number.isSafeInteger(request.value) || request.value <= 0) {
    throw new InvalidTransferError('Ingresa un valor entero en pesos mayor que cero.');
  }
  if (request.currency !== 'COP') throw new InvalidTransferError('La moneda debe ser COP.');
  const today = getLocalDate();
  if (!isValidTransferDate(request.transferDate, today)) {
    throw new InvalidTransferError('Ingresa una fecha válida desde hoy, con formato AAAA-MM-DD.');
  }

  const isImmediate = request.transferDate === today;
  if (isImmediate) transferBalance(token, recipient.id, request.value);
  const record: TransferRecord = {
    value: request.value,
    date: request.transferDate,
    currency: request.currency,
    payeer: { document, name: recipient.name },
    status: isImmediate ? 'completed' : 'scheduled',
  };
  (transfers[token] ??= []).push(record);
  return { status: 'success' };
}

/** Simula GET /transferlist para la cuenta activa; los datos no son persistentes. */
export async function getTransferHistory(token: string): Promise<TransferRecord[]> {
  await getBalance(token);
  return (transfers[token] ?? []).map((record) => ({ ...record, payeer: { ...record.payeer } }));
}
