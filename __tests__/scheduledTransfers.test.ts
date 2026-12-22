import { getBalance } from '../src/services/balanceService';
import { createTransfer, getTransferHistory, processScheduledTransfers } from '../src/services/transferService';

const didier = 'token-simulado-usuario-2';
const marcela = 'token-simulado-usuario-3';
const request = { value: 100000, currency: 'COP', payeerDocument: '1025', transferDate: '2099-12-30' };

describe('procesamiento de transferencias programadas', () => {
  it('espera la fecha, mueve ambos saldos una sola vez y conserva el total', async () => {
    const senderBefore = (await getBalance(didier)).accountBalance;
    const recipientBefore = (await getBalance(marcela)).accountBalance;
    await createTransfer(didier, request);
    expect(processScheduledTransfers('2099-12-29')).toBe(0);
    expect((await getBalance(didier)).accountBalance).toBe(senderBefore);
    expect(processScheduledTransfers('2099-12-30')).toBe(1);
    expect((await getBalance(didier)).accountBalance).toBe(senderBefore - 100000);
    expect((await getBalance(marcela)).accountBalance).toBe(recipientBefore + 100000);
    expect((await getTransferHistory(didier))[0].status).toBe('completed');
    expect(processScheduledTransfers('2099-12-31')).toBe(0);
    expect((await getBalance(marcela)).accountBalance).toBe(recipientBefore + 100000);
  });

  it('marca saldo insuficiente como fallida sin abonar ni reintentar', async () => {
    const senderBefore = (await getBalance(didier)).accountBalance;
    const recipientBefore = (await getBalance(marcela)).accountBalance;
    await createTransfer(didier, { ...request, value: senderBefore + 1, transferDate: '2099-12-31' });
    expect(processScheduledTransfers('2099-12-31')).toBe(1);
    expect((await getTransferHistory(didier))[1]).toMatchObject({ status: 'failed', failureReason: 'Saldo insuficiente.' });
    expect((await getBalance(didier)).accountBalance).toBe(senderBefore);
    expect((await getBalance(marcela)).accountBalance).toBe(recipientBefore);
    expect(processScheduledTransfers('2099-12-31')).toBe(0);
  });
});
