import { fireEvent, render, screen } from '@testing-library/react-native';

import { BalanceCard } from '../src/components/BalanceCard';
import * as balanceService from '../src/services/balanceService';

afterEach(() => jest.restoreAllMocks());

describe('tarjeta de saldo', () => {
  it('muestra un mensaje de error y permite reintentar la consulta', async () => {
    jest.spyOn(balanceService, 'getBalance')
      .mockRejectedValueOnce(new Error('Error de prueba'))
      .mockResolvedValueOnce({ currency: 'COP', accountBalance: 2500000 });

    await render(<BalanceCard token="token-de-prueba" />);
    expect(await screen.findByText('No fue posible consultar el saldo.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText(/2\.500\.000,00/)).toBeTruthy();
    expect(balanceService.getBalance).toHaveBeenCalledTimes(2);
  }, 30000);
});
