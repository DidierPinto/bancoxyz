import { fireEvent, render, screen } from '@testing-library/react-native';
import { TransferScreen } from '../src/screens/TransferScreen';
import * as transferService from '../src/services/transferService';

afterEach(() => jest.restoreAllMocks());

describe('pantalla de transferencia', () => {
  it('solicita un valor válido y permite volver', async () => {
    const onBack = jest.fn();
    await render(<TransferScreen token="token-simulado-usuario-2" onBack={onBack} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar transferencia' }));
    expect(screen.getByText('Ingresa un valor entero en pesos mayor que cero.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  }, 30000);

  it('explica cómo se procesará una transferencia futura', async () => {
    jest.spyOn(transferService, 'createTransfer').mockResolvedValue({ status: 'success' });
    await render(<TransferScreen token="token-simulado-usuario-2" onBack={() => {}} />);
    await fireEvent.changeText(screen.getByLabelText('Documento del destinatario'), '1025');
    await fireEvent.changeText(screen.getByLabelText('Valor en pesos colombianos'), '50000');
    await fireEvent.changeText(screen.getByLabelText('Fecha de transferencia'), '2099-12-31');
    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar transferencia' }));
    expect(await screen.findByText('Transferencia programada. Se procesará en la fecha indicada mientras la aplicación esté activa.')).toBeTruthy();
  });
});
