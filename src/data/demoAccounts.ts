export interface DemoAccount {
  id: number;
  name: string;
  email: string;
  acceptedEmails: string[];
  password: string;
  documentNumber: string;
  initialBalance: number;
}

// Perfiles y saldos ficticios compartidos por autenticación, balance y transferencias.
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 1,
    name: 'Usuario',
    email: 'usuario@bancoxyz.com',
    acceptedEmails: ['usuario@bancoxyz.com'],
    password: 'Demo1234',
    documentNumber: '1234',
    initialBalance: 1250000,
  },
  {
    id: 2,
    name: 'Didier',
    email: 'didier.pinto@bancoxyz',
    acceptedEmails: ['didier.pinto@bancoxyz', 'didier.pinto@bancoxyz.com'],
    password: 'Banco1234',
    documentNumber: '1033',
    initialBalance: 2500000,
  },
  {
    id: 3,
    name: 'Marcela',
    email: 'marcela.gonzales@bancoxyz.com',
    acceptedEmails: ['marcela.gonzales@bancoxyz.com'],
    password: 'Banco1234',
    documentNumber: '1025',
    initialBalance: 3800000,
  },
];

export function findDemoAccountByToken(token: string): DemoAccount | undefined {
  return DEMO_ACCOUNTS.find((account) => token === `token-simulado-usuario-${account.id}`);
}

export function findDemoAccountByDocument(documentNumber: string): DemoAccount | undefined {
  return DEMO_ACCOUNTS.find((account) => account.documentNumber === documentNumber.trim());
}
