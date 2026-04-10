import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  GoogleAuthProvider,
  signInWithCredential,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase.config';
import { mapFirebaseError } from '../utils/firebaseError';
import type { UserProfile } from '../types';

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await saveUserProfile(cred.user.uid, {
      id: cred.user.uid,
      name,
      email,
      avatarUrl: cred.user.photoURL ?? '',
    });
    return cred.user;
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await ensureUserDoc(cred.user);
    return cred.user;
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function signInWithGoogleIdToken(idToken: string): Promise<User> {
  try {
    const credential = GoogleAuthProvider.credential(idToken);
    const cred = await signInWithCredential(auth, credential);
    const name = cred.user.displayName ?? 'User';
    const email = cred.user.email ?? '';
    await saveUserProfile(cred.user.uid, {
      id: cred.user.uid,
      name,
      email,
      avatarUrl: cred.user.photoURL ?? '',
    });
    return cred.user;
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

async function saveUserProfile(
  uid: string,
  data: Omit<UserProfile, 'createdAt' | 'pushToken'>
): Promise<void> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      ...data,
      createdAt: serverTimestamp(),
    });
  } else {
    await setDoc(
      ref,
      {
        name: data.name,
        email: data.email,
        avatarUrl: data.avatarUrl,
      },
      { merge: true }
    );
  }
}

async function ensureUserDoc(user: User): Promise<void> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      id: user.uid,
      name: user.displayName ?? 'User',
      email: user.email ?? '',
      avatarUrl: user.photoURL ?? '',
      createdAt: serverTimestamp(),
    });
  }
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}
