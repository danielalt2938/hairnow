import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { Platform, Alert } from 'react-native';

/**
 * Request permissions for saving to camera roll
 */
export async function requestMediaLibraryPermissions(): Promise<boolean> {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('[ImageSave] Permission error:', error);
    return false;
  }
}

/**
 * Save a snapshot to the camera roll
 * @param glContext - The GL context to capture from
 * @returns URI of saved image or null if failed
 */
export async function saveSnapshot(dataUrl: string): Promise<string | null> {
  try {
    // Request permissions
    const hasPermission = await requestMediaLibraryPermissions();
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        'Please grant photo library access to save your hair try-on snapshot.',
        [{ text: 'OK' }]
      );
      return null;
    }

    // Extract base64 data
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');

    // Create temp file
    const filename = `hairnow_${Date.now()}.png`;
    const fileUri = `${FileSystem.cacheDirectory}${filename}`;

    // Write base64 to file
    await FileSystem.writeAsStringAsync(fileUri, base64Data, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Save to media library
    const asset = await MediaLibrary.createAssetAsync(fileUri);

    // Clean up temp file
    await FileSystem.deleteAsync(fileUri, { idempotent: true });

    console.log('[ImageSave] Snapshot saved:', asset.uri);

    Alert.alert(
      'Snapshot Saved',
      'Your hair try-on has been saved to your photo library.',
      [{ text: 'OK' }]
    );

    return asset.uri;
  } catch (error) {
    console.error('[ImageSave] Save error:', error);
    Alert.alert(
      'Save Failed',
      'Could not save snapshot. Please try again.',
      [{ text: 'OK' }]
    );
    return null;
  }
}

/**
 * Capture GL canvas to data URL
 * This should be called with the GL context's takeSnapshotAsync
 */
export async function captureGLSnapshot(
  glContext: any,
  options?: { format?: 'png' | 'jpg'; quality?: number }
): Promise<string | null> {
  try {
    const { format = 'png', quality = 1.0 } = options || {};

    // Take snapshot from GL context
    const snapshot = await glContext.takeSnapshotAsync({
      format,
      quality,
      compress: format === 'jpg' ? quality : 1,
    });

    return snapshot.uri;
  } catch (error) {
    console.error('[ImageSave] Capture error:', error);
    return null;
  }
}
