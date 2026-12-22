import { fireEvent, render, screen } from '@testing-library/react-native';

import { TransferHistoryScreen } from '../src/screens/TransferHistoryScreen';
import * as transferService from '../src/services/transferService';
import { TransferRecord } from '../src/types/transfer';

const records: TransferRecord[] = [
  { value: 50000, date: '2026-12-20', currency: 'COP', payeer: { name: 'Marcela', document: '1025' }, status: 'completed' },
  { value: 100000, date: '2026-12-21', currency: 'COP', payeer: { name: 'Usuario', document: '1234' }, status: 'scheduled' },
  { value: 100000, date: '2026-12-20', currency: 'COP', payeer: { name: 'Marcela', document: '1025' }, status: 'completed' },
];

afterEach(() => jest.restoreAllMocks());

describe('listado de transferencias', () => {
  it('muestra el estado vacío y permite volver', async () => {
    jest.spyOn(transferService, 'getTransferHistory').mockResolvedValue([]);
    const onBack = jest.fn();
    await render(<TransferHistoryScreen token="token" onBack={onBack} />);
    expect(await screen.findByText('Aún no tienes transferencias registradas.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al inicio' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  }, 30000);

  it('combina filtros por nombre, valor y fecha y permite limpiarlos', async () => {
    jest.spyOn(transferService, 'getTransferHistory').mockResolvedValue(records);
    await render(<TransferHistoryScreen token="token" onBack={() => {}} />);
    expect(await screen.findByText('Estado: Pendiente (sin ejecución automática)')).toBeTruthy();
    expect(screen.getAllByText('Marcela')).toHaveLength(2);
    await fireEvent.changeText(screen.getByLabelText('Filtrar por destinatario'), 'mArC');
    await fireEvent.changeText(screen.getByLabelText('Filtrar por valor'), '100000');
    await fireEvent.changeText(screen.getByLabelText('Filtrar por fecha'), '2026-12-20');
    expect(screen.getAllByText('Marcela')).toHaveLength(1);
    expect(screen.queryByText('Usuario')).toBeNull();
    expect(screen.getByText('Estado: Realizada')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Filtrar por valor'), 'abc');
    expect(screen.getByText('Ingresa un valor entero válido.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getAllByText('Marcela')).toHaveLength(2);
    expect(screen.getByText('Usuario')).toBeTruthy();
  }, 30000);

  it('muestra un error y vuelve a intentar', async () => {
    jest.spyOn(transferService, 'getTransferHistory').mockRejectedValueOnce(new Error('fallo')).mockResolvedValueOnce(records);
    await render(<TransferHistoryScreen token="token" onBack={() => {}} />);
    expect(await screen.findByText('No fue posible consultar las transferencias.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Usuario')).toBeTruthy();
  }, 30000);
});
