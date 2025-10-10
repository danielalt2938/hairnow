import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppStore } from '../state/store';

interface DebugOverlayProps {
  fps: number;
  resolution?: string;
  modelTime?: number;
  renderTime?: number;
}

export const DebugOverlay: React.FC<DebugOverlayProps> = ({
  fps,
  resolution = '720p',
  modelTime = 0,
  renderTime = 0,
}) => {
  const { showDebug } = useAppStore();

  if (!showDebug) return null;

  const getFPSColor = (fps: number): string => {
    if (fps >= 25) return '#10B981'; // Green
    if (fps >= 20) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.label}>FPS:</Text>
          <Text style={[styles.value, { color: getFPSColor(fps) }]}>{fps.toFixed(1)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Resolution:</Text>
          <Text style={styles.value}>{resolution}</Text>
        </View>

        {modelTime > 0 && (
          <View style={styles.row}>
            <Text style={styles.label}>ML:</Text>
            <Text style={styles.value}>{modelTime.toFixed(1)}ms</Text>
          </View>
        )}

        {renderTime > 0 && (
          <View style={styles.row}>
            <Text style={styles.label}>Render:</Text>
            <Text style={styles.value}>{renderTime.toFixed(1)}ms</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 100,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    padding: 12,
    minWidth: 140,
  },
  content: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
    marginRight: 12,
  },
  value: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#F3F4F6',
    fontFamily: 'monospace',
  },
});
