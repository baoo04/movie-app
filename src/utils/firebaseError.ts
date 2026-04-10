import { FirebaseError } from 'firebase/app';

export function mapFirebaseError(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered.';
      case 'auth/invalid-email':
        return 'Invalid email address.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection.';
      default:
        return err.message || 'Something went wrong.';
    }
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Something went wrong.';
}
