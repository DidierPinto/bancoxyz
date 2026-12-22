import { getBalance, InsufficientFundsError, InvalidSessionError } from '../src/services/balanceService';
import { createTransfer, getLocalDate, getTransferHistory, InvalidTransferError, isValidTransferDate } from '../src/services/transferService';

const immediateRequest = {
  value: 50000,
  currency: 'COP',
  payeerDocument: '1033',
  transferDate: getLocalDate(),
};

describe('transferencias simuladas', () => {
  it('descuenta una transferencia inmediata y la registra por usuario', async () => {
    const token = 'token-simulado-usuario-1';
    const before = await getBalance(token);
    await expect(createTransfer(token, immediateRequest)).resolves.toEqual({ status: 'success' });
    expect((await getBalance(token)).accountBalance).toBe(before.accountBalance - 50000);
    expect(await getTransferHistory(token)).toEqual([{
      value: 50000, date: immediateRequest.transferDate, currency: 'COP',
      payeer: { document: '1033', name: 'Didier' }, status: 'completed',
    }]);
    expect((await getBalance('token-simulado-usuario-2')).accountBalance).toBe(2550000);
    expect(await getTransferHistory('token-simulado-usuario-2')).toEqual([]);
  });

  it('registra una transferencia futura pendiente sin descontar saldo', async () => {
    const token = 'token-simulado-usuario-2';
    const before = await getBalance(token);
    await createTransfer(token, { ...immediateRequest, payeerDocument: '1025', transferDate: '2099-12-31' });
    expect(await getBalance(token)).toEqual(before);
    expect(await getTransferHistory(token)).toMatchObject([{ status: 'scheduled', payeer: { name: 'Marcela' } }]);
  });

  it('acredita 100.000 de Didier a Marcela sin alterar el total', async () => {
    const didier = 'token-simulado-usuario-2';
    const marcela = 'token-simulado-usuario-3';
    const beforeSender = (await getBalance(didier)).accountBalance;
    const beforeRecipient = (await getBalance(marcela)).accountBalance;
    await createTransfer(didier, { ...immediateRequest, value: 100000, payeerDocument: '1025' });
    expect((await getBalance(didier)).accountBalance).toBe(beforeSender - 100000);
    expect((await getBalance(marcela)).accountBalance).toBe(beforeRecipient + 100000);
    expect((await getBalance(didier)).accountBalance + (await getBalance(marcela)).accountBalance).toBe(beforeSender + beforeRecipient);
  });

  it('rechaza transferencias a la misma cuenta sin alterar el saldo', async () => {
    const token = 'token-simulado-usuario-2';
    const before = await getBalance(token);
    await expect(createTransfer(token, { ...immediateRequest, payeerDocument: '1033' })).rejects.toBeInstanceOf(InvalidTransferError);
    expect(await getBalance(token)).toEqual(before);
  });

  it('rechaza saldo insuficiente sin registrar la operación', async () => {
    const token = 'token-simulado-usuario-3';
    const before = await getBalance(token);
    await expect(createTransfer(token, { ...immediateRequest, value: before.accountBalance + 1 })).rejects.toBeInstanceOf(InsufficientFundsError);
    expect(await getBalance(token)).toEqual(before);
    expect(await getTransferHistory(token)).toEqual([]);
  });

  it.each([
    { ...immediateRequest, value: 0 },
    { ...immediateRequest, value: -1 },
    { ...immediateRequest, value: 1.5 },
    { ...immediateRequest, payeerDocument: '9999' },
    { ...immediateRequest, currency: 'USD' },
    { ...immediateRequest, transferDate: '2020-01-01' },
    { ...immediateRequest, transferDate: '2099-02-29' },
  ])('rechaza datos inválidos: %p', async (request) => {
    await expect(createTransfer('token-simulado-usuario-3', request)).rejects.toBeInstanceOf(InvalidTransferError);
  });

  it('rechaza sesiones desconocidas', async () => {
    await expect(createTransfer('token-invalido', immediateRequest)).rejects.toBeInstanceOf(InvalidSessionError);
  });

  it('valida fechas reales y compara con la fecha local', () => {
    expect(isValidTransferDate('2032-02-29', '2032-02-28')).toBe(true);
    expect(isValidTransferDate('2031-02-29', '2031-01-01')).toBe(false);
    expect(isValidTransferDate('2031-01-01', '2031-01-02')).toBe(false);
  });
});
