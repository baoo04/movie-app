import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { User } from 'firebase/auth';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import {
  registerWithEmail,
  loginWithEmail,
  signOut as authSignOut,
  subscribeAuth,
  signInWithGoogleIdToken,
} from '../services/auth.service';
import { getUserProfile, updateUserPushToken } from '../services/firestore.service';
import { registerForPushNotificationsAsync } from '../services/fcm.service';
import { getMockGuestProfile, isDemoMode, MOCK_DEMO_USER_UID } from '../mocks/demoData';
import type { UserProfile } from '../types';

WebBrowser.maybeCompleteAuthSession();

function createMockFirebaseUser(): User {
  return {
    uid: MOCK_DEMO_USER_UID,
    email: 'demo@cgv.mock',
    displayName: 'Khách demo',
    emailVerified: true,
    isAnonymous: false,
  } as User;
}

type AuthContextValue = {
  user: User | null;
  profile: UserProfile | null;
  initializing: boolean;
  isDemoGuest: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  enterDemoGuest: () => void;
  googleRequestReady: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const webClientId = (process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '').trim();
const androidClientId = (process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '').trim();
const iosClientId = (process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '').trim();

const hasGoogleEnv = Boolean(webClientId || androidClientId || iosClientId);

function buildGoogleAuthConfig(): Parameters<typeof Google.useAuthRequest>[0] {
  const web = webClientId || undefined;
  const placeholder = '__missing_google_oauth_client_id__';
  const primary =
    web ?? (androidClientId || undefined) ?? (iosClientId || undefined) ?? placeholder;

  return {
    webClientId: web,
    clientId: primary,
    androidClientId: Platform.OS === 'android' ? androidClientId || web : undefined,
    iosClientId: Platform.OS === 'ios' ? iosClientId || web : undefined,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [demoGuest, setDemoGuest] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);

  const user = useMemo((): User | null => {
    if (demoGuest && isDemoMode()) {
      return createMockFirebaseUser();
    }
    return firebaseUser;
  }, [demoGuest, firebaseUser]);

  const googleAuthConfig = useMemo(() => buildGoogleAuthConfig(), []);
  const [request, response, promptAsync] = Google.useAuthRequest(googleAuthConfig);

  const refreshProfile = useCallback(async () => {
    if (demoGuest && isDemoMode()) {
      setProfile(getMockGuestProfile());
      return;
    }
    if (!firebaseUser?.uid) {
      setProfile(null);
      return;
    }
    const p = await getUserProfile(firebaseUser.uid);
    setProfile(p);
  }, [firebaseUser?.uid, demoGuest]);

  useEffect(() => {
    let first = true;
    const unsub = subscribeAuth((u) => {
      setFirebaseUser(u);
      if (first) {
        first = false;
        setInitializing(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (firebaseUser) {
      setDemoGuest(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (demoGuest && isDemoMode()) {
      setProfile(getMockGuestProfile());
      return;
    }
    if (!firebaseUser) {
      if (!demoGuest) {
        setProfile(null);
      }
      return;
    }
    void refreshProfile();
  }, [firebaseUser, demoGuest, refreshProfile]);

  useEffect(() => {
    if (demoGuest) return;
    if (!firebaseUser) return;
    let cancelled = false;
    (async () => {
      await refreshProfile();
      const token = await registerForPushNotificationsAsync();
      if (!cancelled && token && firebaseUser.uid) {
        await updateUserPushToken(firebaseUser.uid, token);
        await refreshProfile();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [firebaseUser, demoGuest, refreshProfile]);

  useEffect(() => {
    if (response?.type !== 'success') return;
    const idToken =
      response.authentication?.idToken ??
      (response.params as { id_token?: string })?.id_token;
    if (!idToken) return;
    (async () => {
      await signInWithGoogleIdToken(idToken);
    })().catch(console.error);
  }, [response]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await registerWithEmail(name, email, password);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await loginWithEmail(email, password);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!request) {
      throw new Error(
        'Google Sign-In is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (and platform client IDs if needed).'
      );
    }
    await promptAsync();
  }, [request, promptAsync]);

  const enterDemoGuest = useCallback(() => {
    if (!isDemoMode()) return;
    setDemoGuest(true);
  }, []);

  const signOut = useCallback(async () => {
    setDemoGuest(false);
    setProfile(null);
    try {
      await authSignOut();
    } catch {
      /* no Firebase session */
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      initializing,
      isDemoGuest: demoGuest && isDemoMode(),
      register,
      login,
      signInWithGoogle,
      signOut,
      refreshProfile,
      enterDemoGuest,
      googleRequestReady: Boolean(request && hasGoogleEnv),
    }),
    [user, profile, initializing, demoGuest, register, login, signInWithGoogle, signOut, refreshProfile, enterDemoGuest, request]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
}
