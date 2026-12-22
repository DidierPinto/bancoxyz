import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { getBalance } from '../services/balanceService';
import { colors } from '../theme/colors';
import { BalanceResponse } from '../types/balance';

interface BalanceCardProps {
  token: string;
  revision?: number;
}

export function BalanceCard({ token, revision = 0 }: BalanceCardProps) {
  const [balance, setBalance] = useState<BalanceResponse | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setBalance(null);

    getBalance(token)
      .then((result) => {
        if (active) setBalance(result);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [token, attempt, revision]);

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Saldo disponible</Text>
      {loading ? <ActivityIndicator accessibilityLabel="Consultando saldo" color="#e9f4fb" /> : null}
      {balance ? (
        <Text style={styles.amount}>
          {new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: balance.currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(balance.accountBalance)} {balance.currency}
        </Text>
      ) : null}
      {error ? (
        <View>
          <Text accessibilityRole="alert" style={styles.error}>No fue posible consultar el saldo.</Text>
          <Pressable accessibilityRole="button" onPress={() => setAttempt((value) => value + 1)} style={styles.retry}>
            <Text style={styles.retryText}>Reintentar</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surfaceRaised, borderRadius: 12, padding: 20, marginBottom: 16 },
  label: { color: colors.textMuted, fontSize: 16, marginBottom: 8 },
  amount: { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: 8 },
  error: { color: colors.error, marginBottom: 8 },
  retry: { alignSelf: 'flex-start', paddingVertical: 8 },
  retryText: { color: colors.text, fontWeight: '700', textDecorationLine: 'underline' },
});
