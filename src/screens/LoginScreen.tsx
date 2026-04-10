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
import { useDemoMode } from '../hooks/useDemoMode';
import { ErrorText } from '../components/ErrorText';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../utils/theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function LoginScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { login, signInWithGoogle, googleRequestReady, enterDemoGuest } = useAuth();
  const demo = useDemoMode();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Google sign-in failed');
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
        <Text style={styles.headline}>Welcome back</Text>
        <Text style={styles.sub}>Sign in to book tickets</Text>
        {demo ? (
          <Pressable
            onPress={enterDemoGuest}
            style={({ pressed }) => [styles.demoBtn, pressed && styles.pressed]}
          >
            <Text style={styles.demoBtnTitle}>Chạy demo (không cần Firebase)</Text>
            <Text style={styles.demoBtnSub}>Phim mẫu → suất → ghế → đặt vé → xem vé (toàn mock)</Text>
          </Pressable>
        ) : null}
        {error ? <ErrorText message={error} /> : null}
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
          placeholder="••••••••"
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
          <Text style={styles.primaryBtnText}>{loading ? 'Please wait…' : 'Sign in'}</Text>
        </Pressable>
        <Pressable
          onPress={onGoogle}
          disabled={loading || !googleRequestReady}
          style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed, !googleRequestReady && styles.disabled]}
        >
          <Text style={styles.outlineBtnText}>Continue with Google</Text>
        </Pressable>
        {!googleRequestReady ? (
          <Text style={styles.hint}>
            Add Google OAuth client IDs (see FIREBASE_SETUP.md) to enable Google Sign-In.
          </Text>
        ) : null}
        <Pressable onPress={() => navigation.navigate('Register')} style={styles.linkWrap}>
          <Text style={styles.link}>Create an account</Text>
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
    paddingTop: spacing.xl * 2,
    justifyContent: 'center',
  },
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
  outlineBtn: {
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  outlineBtnText: {
    color: colors.onSurface,
    fontWeight: '600',
  },
  primaryBtnText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 16,
  },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.5 },
  linkWrap: { marginTop: spacing.lg, alignItems: 'center' },
  link: { color: colors.primaryContainer, fontWeight: '600' },
  hint: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  demoBtn: {
    borderWidth: 1,
    borderColor: colors.primaryContainer,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    backgroundColor: colors.card,
  },
  demoBtnTitle: {
    color: colors.primaryContainer,
    fontWeight: '700',
    fontSize: 16,
    textAlign: 'center',
  },
  demoBtnSub: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
