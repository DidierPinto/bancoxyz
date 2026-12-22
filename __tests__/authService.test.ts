import { InvalidCredentialsError, login } from '../src/services/authService';

describe('servicio de autenticación simulado', () => {
  it('devuelve la cuenta de Didier para el identificador solicitado', async () => {
    await expect(login({ email: ' DIDIER.PINTO@BANCOXYZ ', password: 'Banco1234' })).resolves.toEqual({
      token: 'token-simulado-usuario-2',
      user: { id: 2, name: 'Didier', email: 'didier.pinto@bancoxyz', documentNumber: '1033' },
    });
  });

  it('admite también el correo de Didier con .com', async () => {
    await expect(login({ email: 'didier.pinto@bancoxyz.com', password: 'Banco1234' })).resolves.toMatchObject({
      user: { name: 'Didier', email: 'didier.pinto@bancoxyz.com' },
    });
  });

  it('devuelve la cuenta de Marcela', async () => {
    await expect(login({ email: 'marcela.gonzales@bancoxyz.com', password: 'Banco1234' })).resolves.toMatchObject({
      user: { id: 3, name: 'Marcela', email: 'marcela.gonzales@bancoxyz.com' },
    });
  });

  it('rechaza una contraseña incorrecta', async () => {
    await expect(login({ email: 'usuario@bancoxyz.com', password: 'incorrecta' })).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('rechaza un usuario desconocido', async () => {
    await expect(login({ email: 'otro@ejemplo.com', password: 'Bancoxyz1234' })).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});
