import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { getTransferHistory } from '../services/transferService';
import { colors } from '../theme/colors';
import { TransferRecord } from '../types/transfer';

interface TransferHistoryScreenProps {
  token: string;
  revision?: number;
  onBack: () => void;
}

export function TransferHistoryScreen({ token, revision = 0, onBack }: TransferHistoryScreenProps) {
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    getTransferHistory(token)
      .then((result) => { if (active) setTransfers(result.reverse()); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, attempt, revision]);

  const normalizedName = name.trim().toLocaleLowerCase('es');
  const amountFilter = amount.trim();
  const dateFilter = date.trim();
  const invalidAmount = amountFilter !== '' && (!/^\d+$/.test(amountFilter) || !Number.isSafeInteger(Number(amountFilter)));
  const invalidDate = dateFilter !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(dateFilter);
  const filtered = transfers.filter((transfer) => (
    transfer.payeer.name.toLocaleLowerCase('es').includes(normalizedName)
    && (!amountFilter || (!invalidAmount && transfer.value === Number(amountFilter)))
    && (!dateFilter || (!invalidDate && transfer.date === dateFilter))
  ));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Mis transferencias</Text>
      <Text style={styles.hint}>Consulta tus transferencias enviadas y programadas.</Text>
      <Text style={styles.label}>Nombre del destinatario</Text>
      <TextInput accessibilityLabel="Filtrar por destinatario" value={name} onChangeText={setName} placeholder="Ejemplo: Marcela" style={styles.input} />
      <Text style={styles.label}>Valor exacto en pesos</Text>
      <TextInput accessibilityLabel="Filtrar por valor" value={amount} onChangeText={setAmount} keyboardType="number-pad" placeholder="Ejemplo: 100000" style={styles.input} />
      <Text style={styles.label}>Fecha exacta (AAAA-MM-DD)</Text>
      <TextInput accessibilityLabel="Filtrar por fecha" value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" style={styles.input} />
      {invalidAmount ? <Text accessibilityRole="alert" style={styles.message}>Ingresa un valor entero válido.</Text> : null}
      {invalidDate ? <Text accessibilityRole="alert" style={styles.message}>Ingresa la fecha con formato AAAA-MM-DD.</Text> : null}
      <Pressable accessibilityRole="button" onPress={() => { setName(''); setAmount(''); setDate(''); }} style={styles.button}>
        <Text style={styles.buttonText}>Limpiar filtros</Text>
      </Pressable>
      {loading ? <ActivityIndicator accessibilityLabel="Consultando transferencias" color={colors.accent} /> : null}
      {!loading && error ? (
        <View>
          <Text accessibilityRole="alert" style={styles.message}>No fue posible consultar las transferencias.</Text>
          <Pressable accessibilityRole="button" onPress={() => setAttempt((value) => value + 1)} style={styles.button}>
            <Text style={styles.buttonText}>Reintentar</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && transfers.length === 0 ? <Text style={styles.hint}>Aún no tienes transferencias registradas.</Text> : null}
      {!loading && !error && transfers.length > 0 && filtered.length === 0 ? <Text style={styles.hint}>No hay transferencias que coincidan con los filtros.</Text> : null}
      {!loading && !error ? filtered.map((transfer, index) => (
        <View style={styles.card} key={`${transfer.date}-${transfer.payeer.document}-${transfer.value}-${index}`}>
          <Text style={styles.cardTitle}>{transfer.payeer.name}</Text>
          <Text style={styles.cardText}>CC {transfer.payeer.document}</Text>
          <Text style={styles.cardText}>Valor: {new Intl.NumberFormat('es-CO', { style: 'currency', currency: transfer.currency }).format(transfer.value)} {transfer.currency}</Text>
          <Text style={styles.cardText}>Fecha: {transfer.date}</Text>
          <Text style={styles.cardText}>Estado: {transfer.status === 'completed' ? 'Realizada' : transfer.status === 'failed' ? 'Fallida' : 'Pendiente'}</Text>
          {transfer.failureReason ? <Text style={styles.cardText}>Motivo: {transfer.failureReason}</Text> : null}
        </View>
      )) : null}
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.button}>
        <Text style={styles.buttonText}>Volver al inicio</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60 },
  title: { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: 12 },
  hint: { color: colors.textMuted, fontSize: 14, marginBottom: 16 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { backgroundColor: colors.inputBackground, color: colors.inputText, borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16 },
  message: { color: colors.error, marginBottom: 12 },
  card: { backgroundColor: colors.surfaceRaised, borderRadius: 12, padding: 16, marginBottom: 12 },
  cardTitle: { color: colors.accent, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  cardText: { color: colors.text, marginBottom: 5 },
  button: { alignItems: 'center', backgroundColor: colors.secondary, borderRadius: 8, padding: 14, marginBottom: 16 },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
