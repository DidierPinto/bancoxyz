import { useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { InsufficientFundsError } from '../services/balanceService';
import { colors } from '../theme/colors';
import { createTransfer, getLocalDate, InvalidTransferError } from '../services/transferService';

interface TransferScreenProps {
  token: string;
  onBack: () => void;
}

export function TransferScreen({ token, onBack }: TransferScreenProps) {
  const [document, setDocument] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getLocalDate);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  async function handleSubmit() {
    if (submitting.current) return;
    setError('');
    setSuccess('');
    if (!/^\d+$/.test(amount.trim())) {
      setError('Ingresa un valor entero en pesos mayor que cero.');
      return;
    }
    submitting.current = true;
    setLoading(true);
    try {
      await createTransfer(token, {
        value: Number(amount.trim()), currency: 'COP', payeerDocument: document, transferDate: date.trim(),
      });
      setSuccess(date.trim() === getLocalDate()
        ? 'Transferencia realizada.'
        : 'Transferencia programada. Se procesará en la fecha indicada mientras la aplicación esté activa.');
      setAmount('');
    } catch (caughtError) {
      setError(caughtError instanceof InvalidTransferError || caughtError instanceof InsufficientFundsError
        ? caughtError.message : 'No fue posible realizar la transferencia simulada.');
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Ingrese el valor a transferir</Text>
        <Text style={styles.hint}>Puedes Transferir a las cuentas 1033 · Didier / 1025 · Marcela / 1234 · Usuario</Text>
        <Text style={styles.label}>Documento del destinatario</Text>
        <TextInput accessibilityLabel="Documento del destinatario" value={document} onChangeText={setDocument} keyboardType="number-pad" placeholder="Ejemplo: 1025" style={styles.input} />
        <Text style={styles.label}>Valor en pesos colombianos</Text>
        <TextInput accessibilityLabel="Valor en pesos colombianos" value={amount} onChangeText={setAmount} keyboardType="number-pad" placeholder="Ejemplo: 50000" style={styles.input} />
        <Text style={styles.label}>Fecha de transferencia (AAAA-MM-DD)</Text>
        <TextInput accessibilityLabel="Fecha de transferencia" value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" style={styles.input} />
        {error ? <Text accessibilityRole="alert" style={styles.message}>{error}</Text> : null}
        {success ? <Text accessibilityRole="alert" style={styles.message}>{success}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: loading, busy: loading }} disabled={loading} onPress={handleSubmit} style={styles.button}>
          {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Confirmar transferencia</Text>}
        </Pressable>
        <Pressable accessibilityRole="button" disabled={loading} onPress={onBack} style={styles.button}>
          <Text style={styles.buttonText}>Volver al inicio</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: 16 },
  hint: { color: colors.textMuted, fontSize: 14, marginBottom: 16 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { backgroundColor: colors.inputBackground, borderRadius: 8, color: colors.inputText, fontSize: 16, marginBottom: 16, padding: 12 },
  message: { color: colors.text, fontSize: 15, fontWeight: '600', marginBottom: 12 },
  button: { alignItems: 'center', backgroundColor: colors.secondary, borderRadius: 8, minHeight: 48, justifyContent: 'center', padding: 12, marginBottom: 12 },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
