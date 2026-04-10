import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase/firebase.config';
import { mapFirebaseError } from '../utils/firebaseError';

export async function uploadUserAvatar(uid: string, blob: Blob): Promise<string> {
  try {
    const path = `avatars/${uid}/${Date.now()}.jpg`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
    return await getDownloadURL(storageRef);
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}

export async function uploadMoviePoster(movieId: string, blob: Blob): Promise<string> {
  try {
    const path = `posters/${movieId}/${Date.now()}.jpg`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
    return await getDownloadURL(storageRef);
  } catch (e) {
    throw new Error(mapFirebaseError(e));
  }
}
