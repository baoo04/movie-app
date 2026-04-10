import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { ErrorText } from '../components/ErrorText';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../utils/theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function RegisterScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.headline}>Create account</Text>
        <Text style={styles.sub}>Join to start booking</Text>
        {error ? <ErrorText message={error} /> : null}
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Your name"
          placeholderTextColor={colors.onSurfaceVariant}
          value={name}
          onChangeText={setName}
        />
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@email.com"
          placeholderTextColor={colors.onSurfaceVariant}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="At least 6 characters"
          placeholderTextColor={colors.onSurfaceVariant}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <Pressable
          onPress={onSubmit}
          disabled={loading}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, loading && styles.disabled]}
        >
          <Text style={styles.primaryBtnText}>{loading ? 'Please wait…' : 'Register'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  back: { marginBottom: spacing.lg },
  backText: { color: colors.primaryContainer, fontSize: 16 },
  headline: {
    color: colors.onSurface,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  sub: {
    color: colors.onSurfaceVariant,
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.onSurfaceVariant,
    fontSize: 13,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.onSurface,
    borderWidth: 1,
    borderColor: colors.surfaceVariant,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  primaryBtnText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 16,
  },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.5 },
});
