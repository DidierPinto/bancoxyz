import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppState } from 'react-native';

import { processScheduledTransfers } from './src/services/transferService';

import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { TransferScreen } from './src/screens/TransferScreen';
import { TransferHistoryScreen } from './src/screens/TransferHistoryScreen';
import { LoginResponse } from './src/types/auth';

export default function App() {
  const [session, setSession] = useState<LoginResponse | null>(null);
  const [screen, setScreen] = useState<'home' | 'transfer' | 'history'>('home');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const processDue = () => {
      if (processScheduledTransfers() > 0) setRevision((value) => value + 1);
    };
    processDue();
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') processDue();
    }, 60000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') processDue();
    });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);

  return (
    <>
      <StatusBar style="light" />
      {!session ? (
        <LoginScreen onLogin={setSession} />
      ) : screen === 'transfer' ? (
        <TransferScreen token={session.token} onBack={() => setScreen('home')} />
      ) : screen === 'history' ? (
        <TransferHistoryScreen token={session.token} revision={revision} onBack={() => setScreen('home')} />
      ) : (
        <HomeScreen
          user={session.user}
          token={session.token}
          revision={revision}
          onTransfer={() => setScreen('transfer')}
          onHistory={() => setScreen('history')}
          onLogout={() => { setSession(null); setScreen('home'); }}
        />
      )}
    </>
  );
}
