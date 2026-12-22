import { fireEvent, render, screen } from '@testing-library/react-native';

import App from '../App';

describe('inicio de sesión', () => {
  it('solicita los campos obligatorios', async () => {
    await render(<App />);
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));

    expect(screen.getByText('Ingresa tu correo y contraseña.')).toBeTruthy();
  }, 30000);

  it('valida el formato del correo', async () => {
    await render(<App />);
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'correo-invalido');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Demo1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));

    expect(screen.getByText('Ingresa un correo válido.')).toBeTruthy();
  });

  it('informa cuando las credenciales son incorrectas', async () => {
    await render(<App />);
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'usuario@bancoxyz.com');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'incorrecta');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
  });

  it('saluda a Didier y permite cerrar sesión', async () => {
    await render(<App />);
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'didier.pinto@bancoxyz');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Banco1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Hola, Didier')).toBeTruthy();
    expect(screen.getByText('CC 1033')).toBeTruthy();
    expect(await screen.findByText(/2\.500\.000,00/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeTruthy();
  });

  it('realiza una transferencia inmediata y actualiza el saldo al volver', async () => {
    await render(<App />);
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'didier.pinto@bancoxyz');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Banco1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText(/2\.500\.000,00/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Hacer transferencia' }));
    await fireEvent.changeText(screen.getByLabelText('Documento del destinatario'), '1234');
    await fireEvent.changeText(screen.getByLabelText('Valor en pesos colombianos'), '50000');
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar transferencia' }));
    expect(await screen.findByText('Transferencia realizada.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
    expect(await screen.findByText(/2\.450\.000,00/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver transferencias' }));
    expect(await screen.findByText('CC 1234')).toBeTruthy();
    expect(screen.getByText('Estado: Realizada')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
    expect(await screen.findByText('CC 1033')).toBeTruthy();
  }, 30000);

  it('da la bienvenida a Marcela con sus credenciales simuladas', async () => {
    await render(<App />);
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'marcela.gonzales@bancoxyz.com');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Banco1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Bienvenido, Marcela')).toBeTruthy();
    expect(screen.getByText('CC 1025')).toBeTruthy();
    expect(await screen.findByText(/3\.800\.000,00/)).toBeTruthy();
  });

  it('acredita a Marcela una transferencia de Didier al cambiar de sesión', async () => {
    await render(<App />);
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'didier.pinto@bancoxyz');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Banco1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('CC 1033')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Hacer transferencia' }));
    await fireEvent.changeText(screen.getByLabelText('Documento del destinatario'), '1025');
    await fireEvent.changeText(screen.getByLabelText('Valor en pesos colombianos'), '100000');
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar transferencia' }));
    expect(await screen.findByText('Transferencia realizada.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
    expect(await screen.findByText(/2\.350\.000,00/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), 'marcela.gonzales@bancoxyz.com');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Banco1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('CC 1025')).toBeTruthy();
    expect(await screen.findByText(/3\.900\.000,00/)).toBeTruthy();
  }, 30000);
});
