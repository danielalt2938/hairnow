import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../state/store';
import { captureGLSnapshot, saveSnapshot } from '../utils/imageSave';

interface TopBarProps {
  glContext: any | null;
}

export const TopBar: React.FC<TopBarProps> = ({ glContext }) => {
  const insets = useSafeAreaInsets();
  const { cameraEnabled, setCameraEnabled, showBeforeAfter, setShowBeforeAfter } = useAppStore();

  const handleSnapshot = async () => {
    if (!glContext) {
      console.warn('[TopBar] GL context not ready');
      return;
    }

    try {
      const dataUrl = await captureGLSnapshot(glContext);
      if (dataUrl) {
        await saveSnapshot(dataUrl);
      }
    } catch (error) {
      console.error('[TopBar] Snapshot error:', error);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.content}>
        <Text style={styles.title}>HairNow</Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => setShowBeforeAfter(!showBeforeAfter)}
            onPressIn={() => setShowBeforeAfter(true)}
            onPressOut={() => setShowBeforeAfter(false)}
          >
            <Text style={styles.buttonText}>{showBeforeAfter ? 'After' : 'Before'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => setCameraEnabled(!cameraEnabled)}
          >
            <Text style={styles.buttonText}>{cameraEnabled ? 'Pause' : 'Resume'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button, styles.snapshotButton]} onPress={handleSnapshot}>
            <Text style={styles.buttonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(17, 24, 39, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F3F4F6',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#374151',
    borderRadius: 6,
  },
  snapshotButton: {
    backgroundColor: '#8B5CF6',
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F3F4F6',
  },
});
