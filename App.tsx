import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { TransferScreen } from './src/screens/TransferScreen';
import { TransferHistoryScreen } from './src/screens/TransferHistoryScreen';
import { LoginResponse } from './src/types/auth';

export default function App() {
  const [session, setSession] = useState<LoginResponse | null>(null);
  const [screen, setScreen] = useState<'home' | 'transfer' | 'history'>('home');

  return (
    <>
      <StatusBar style="light" />
      {!session ? (
        <LoginScreen onLogin={setSession} />
      ) : screen === 'transfer' ? (
        <TransferScreen token={session.token} onBack={() => setScreen('home')} />
      ) : screen === 'history' ? (
        <TransferHistoryScreen token={session.token} onBack={() => setScreen('home')} />
      ) : (
        <HomeScreen
          user={session.user}
          token={session.token}
          onTransfer={() => setScreen('transfer')}
          onHistory={() => setScreen('history')}
          onLogout={() => { setSession(null); setScreen('home'); }}
        />
      )}
    </>
  );
}
