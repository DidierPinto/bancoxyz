import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BalanceCard } from '../components/BalanceCard';
import { colors } from '../theme/colors';
import { User } from '../types/auth';

interface HomeScreenProps {
  user: User;
  token: string;
  revision: number;
  onTransfer: () => void;
  onHistory: () => void;
  onLogout: () => void;
}

export function HomeScreen({ user, token, revision, onTransfer, onHistory, onLogout }: HomeScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>BancoXYZ</Text>
      <Text style={styles.description}>Bienvenido, {user.name}</Text>
      <Text style={styles.title}>Hola, {user.name}</Text>
      <Text style={styles.description}>CC {user.documentNumber}</Text>
      <Text style={styles.description}>Inicio de sesión exitoso</Text>
      <BalanceCard token={token} revision={revision} />
      <Pressable accessibilityRole="button" onPress={onTransfer} style={styles.button}>
        <Text style={styles.buttonText}>Hacer transferencia</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onHistory} style={styles.button}>
        <Text style={styles.buttonText}>Ver transferencias</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onLogout} style={styles.button}>
        <Text style={styles.buttonText}>Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 24 },
  brand: { color: colors.accent, fontSize: 18, fontWeight: '700', marginBottom: 24 },
  title: { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: 12 },
  description: { color: colors.textMuted, fontSize: 16, marginBottom: 16 },
  button: { alignItems: 'center', backgroundColor: colors.secondary, borderRadius: 8, padding: 14, marginTop: 12 },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
