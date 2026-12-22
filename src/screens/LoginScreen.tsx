import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { InvalidCredentialsError, login } from '../services/authService';
import { colors } from '../theme/colors';
import { LoginResponse } from '../types/auth';

interface LoginScreenProps {
  onLogin: (session: LoginResponse) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  async function handleLogin() {
    if (submitting.current) return;

    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const isStandardEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    // Excepción local para el usuario ficticio solicitado sin dominio de nivel superior.
    const isDemoAlias = normalizedEmail === 'didier.pinto@bancoxyz';
    if (!isStandardEmail && !isDemoAlias) {
      setError('Ingresa un correo válido.');
      return;
    }

    submitting.current = true;
    setError('');
    setLoading(true);
    try {
      const session = await login({ email, password });
      onLogin(session);
    } catch (caughtError) {
      setError(
        caughtError instanceof InvalidCredentialsError
          ? caughtError.message
          : 'No fue posible iniciar sesión. Inténtalo nuevamente.',
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>Bienvenidos</Text>
        <Text style={styles.title}>BancoXYZ</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            accessibilityLabel="Correo electrónico"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="correo_electronico@ejemplo.com"
            style={styles.input}
            value={email}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            accessibilityLabel="Contraseña"
            autoCapitalize="none"
            autoComplete="password"
            onChangeText={setPassword}
            placeholder="Ingresa tu contraseña"
            secureTextEntry
            style={styles.input}
            value={password}
          />

          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: loading, busy: loading }}
            disabled={loading}
            onPress={handleLogin}
            style={[styles.button, loading && styles.buttonDisabled]}
          >
            {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Ingresar</Text>}
          </Pressable>
        </View>
        <Text style={styles.notice}>Prueba Tecnica Developer Mobile - Topaz</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  brand: { color: colors.accent, fontSize: 18, fontWeight: '700', marginBottom: 24 },
  title: { color: colors.text, fontSize: 30, fontWeight: '700' },
  form: { backgroundColor: colors.surface, borderRadius: 12, padding: 20 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    backgroundColor: colors.inputBackground,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    color: colors.inputText,
    fontSize: 16,
    marginBottom: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  error: { color: colors.error, marginBottom: 16 },
  button: { alignItems: 'center', backgroundColor: colors.secondary, borderRadius: 8, minHeight: 48, justifyContent: 'center', padding: 12 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '700' },
  notice: { color: colors.textMuted, fontSize: 12, marginTop: 20, textAlign: 'center' },
});
