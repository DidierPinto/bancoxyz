import { login } from '../src/services/authService';
import { getBalance, InvalidSessionError } from '../src/services/balanceService';

describe('servicio de saldo simulado', () => {
  it('devuelve el saldo de Didier con su token de inicio de sesión', async () => {
    const session = await login({ email: 'didier.pinto@bancoxyz', password: 'Banco1234' });
    await expect(getBalance(session.token)).resolves.toEqual({ currency: 'COP', accountBalance: 2500000 });
  });

  it('devuelve un saldo diferente para Marcela', async () => {
    const session = await login({ email: 'marcela.gonzales@bancoxyz.com', password: 'Banco1234' });
    await expect(getBalance(session.token)).resolves.toEqual({ currency: 'COP', accountBalance: 3800000 });
  });

  it('rechaza un token desconocido', async () => {
    await expect(getBalance('token-invalido')).rejects.toBeInstanceOf(InvalidSessionError);
  });

  it('no comparte referencias que permitan cambiar el saldo simulado', async () => {
    const first = await getBalance('token-simulado-usuario-2');
    first.accountBalance = 0;
    await expect(getBalance('token-simulado-usuario-2')).resolves.toMatchObject({ accountBalance: 2500000 });
  });
});
