import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useAuth } from '../hooks/useAuth';
import { useScreenTracking } from '../hooks/useScreenTracking';
import { ScreenHeader } from '../components/ScreenHeader';
import { uploadUserAvatar } from '../services/storage.service';
import { updateUserAvatarUrl } from '../services/firestore.service';
import { colors, radius, spacing } from '../utils/theme';

export function ProfileScreen(): React.JSX.Element {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [uploading, setUploading] = useState(false);
  useScreenTracking('Profile', user?.uid ?? null);

  const pickAvatar = async () => {
    if (!user) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to change your avatar.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;
    setUploading(true);
    try {
      const uri = result.assets[0].uri;
      const response = await fetch(uri);
      const blob = await response.blob();
      const url = await uploadUserAvatar(user.uid, blob);
      await updateUserAvatarUrl(user.uid, url);
      await refreshProfile();
    } catch (e) {
      Alert.alert('Upload failed', e instanceof Error ? e.message : 'Could not upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const avatarUri = profile?.avatarUrl || user?.photoURL || '';

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Profile" />
      <View style={styles.body}>
        <Pressable onPress={pickAvatar} disabled={uploading} style={styles.avatarWrap}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.placeholderText}>
                {(profile?.name ?? user?.displayName ?? '?').slice(0, 1).toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={styles.changePhoto}>{uploading ? 'Uploading…' : 'Change photo'}</Text>
        </Pressable>
        <Text style={styles.name}>{profile?.name ?? user?.displayName ?? 'User'}</Text>
        <Text style={styles.email}>{profile?.email ?? user?.email ?? ''}</Text>
        <Pressable
          onPress={() => signOut()}
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  body: { alignItems: 'center', paddingHorizontal: spacing.lg },
  avatarWrap: { alignItems: 'center', marginTop: spacing.md },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.surfaceVariant,
  },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { color: colors.white, fontSize: 40, fontWeight: '700' },
  changePhoto: {
    color: colors.primaryContainer,
    marginTop: spacing.sm,
    fontWeight: '600',
  },
  name: {
    color: colors.onSurface,
    fontSize: 22,
    fontWeight: '700',
    marginTop: spacing.lg,
  },
  email: { color: colors.onSurfaceVariant, marginTop: spacing.xs },
  signOut: {
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  signOutText: { color: colors.error, fontWeight: '600' },
  pressed: { opacity: 0.88 },
});
