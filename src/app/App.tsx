import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Text,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as tf from '@tensorflow/tfjs';
import { initializeTFJS } from '../ml/tfInit';
import { useAppStore } from '../state/store';
import { CameraView } from '../components/CameraView';
import { TopBar } from '../components/TopBar';
import { ControlsColor } from '../components/ControlsColor';
import { ControlsStyles } from '../components/ControlsStyles';
import { DebugOverlay } from '../components/DebugOverlay';
import { ExpoWebGLRenderingContext } from 'expo-gl';

export default function App() {
  const [tfReady, setTfReady] = useState(false);
  const [fps, setFps] = useState(0);
  const glContextRef = useRef<ExpoWebGLRenderingContext | null>(null);

  const { mode, setMode, hasSeenTips, setHasSeenTips } = useAppStore();

  // Initialize TensorFlow.js
  useEffect(() => {
    const init = async () => {
      console.log('[App] Initializing...');

      // Initialize TFJS
      const ready = await initializeTFJS();
      setTfReady(ready);

      if (ready) {
        console.log('[App] TensorFlow.js ready');
      } else {
        console.error('[App] TensorFlow.js initialization failed');
      }
    };

    init();
  }, []);

  // Show tips on first run
  useEffect(() => {
    if (tfReady && !hasSeenTips) {
      setTimeout(() => {
        // Tips modal would show here
        console.log('[App] First run - showing tips');
      }, 500);
    }
  }, [tfReady, hasSeenTips]);

  const handleGLContextReady = (gl: ExpoWebGLRenderingContext) => {
    glContextRef.current = gl;
  };

  if (!tfReady) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={styles.container}>
          <StatusBar barStyle="light-content" />

          {/* Camera + GL View */}
          <View style={styles.preview}>
            <CameraView />
          </View>

          {/* Top Bar */}
          <TopBar glContext={glContextRef.current} />

          {/* Debug Overlay */}
          <DebugOverlay fps={fps} />

          {/* Mode Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, mode === 'color' && styles.tabActive]}
              onPress={() => setMode('color')}
            >
              <Text style={[styles.tabText, mode === 'color' && styles.tabTextActive]}>
                Color
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, mode === 'style' && styles.tabActive]}
              onPress={() => setMode('style')}
            >
              <Text style={[styles.tabText, mode === 'style' && styles.tabTextActive]}>
                Styles
              </Text>
            </TouchableOpacity>
          </View>

          {/* Controls Panel */}
          <View style={styles.controlsPanel}>
            {mode === 'color' ? <ControlsColor /> : <ControlsStyles />}
          </View>

          {/* Tips Modal */}
          <Modal
            visible={!hasSeenTips && tfReady}
            transparent
            animationType="fade"
            onRequestClose={() => setHasSeenTips(true)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Lighting Tips</Text>
                <Text style={styles.modalText}>
                  For best results:{'\n\n'}
                  • Use good, even lighting{'\n'}
                  • Keep hair away from face{'\n'}
                  • Avoid strong backlighting{'\n'}
                  • Hold device steady
                </Text>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setHasSeenTips(true)}
                >
                  <Text style={styles.modalButtonText}>Got it!</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#F3F4F6',
    fontWeight: '600',
  },
  preview: {
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#1F2937',
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#8B5CF6',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  tabTextActive: {
    color: '#F3F4F6',
  },
  controlsPanel: {
    maxHeight: 400,
    backgroundColor: '#1F2937',
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F3F4F6',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 15,
    color: '#D1D5DB',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
