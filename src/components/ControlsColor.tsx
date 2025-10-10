import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import Slider from '@react-native-community/slider';
import { useAppStore, COLOR_PRESETS } from '../state/store';

export const ControlsColor: React.FC = () => {
  const {
    currentColor,
    setCurrentColor,
    setColorFromPreset,
    ombreEnabled,
    setOmbreEnabled,
    ombreRootColor,
    ombreTipColor,
    setOmbreRootColor,
    setOmbreTipColor,
    colorStrength,
    setColorStrength,
  } = useAppStore();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.presetsScroll}
        contentContainerStyle={styles.presetsContent}
      >
        {COLOR_PRESETS.map((preset, index) => (
          <TouchableOpacity
            key={index}
            style={styles.presetChip}
            onPress={() => setColorFromPreset(preset)}
          >
            <View
              style={[
                styles.presetColor,
                {
                  backgroundColor: preset.rgb,
                  borderWidth:
                    preset.h === currentColor.h &&
                    preset.s === currentColor.s &&
                    preset.l === currentColor.l
                      ? 3
                      : 1,
                  borderColor:
                    preset.h === currentColor.h &&
                    preset.s === currentColor.s &&
                    preset.l === currentColor.l
                      ? '#fff'
                      : '#666',
                },
              ]}
            />
            <Text style={styles.presetLabel}>{preset.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.controls}>
        {/* Strength Slider */}
        <View style={styles.controlGroup}>
          <Text style={styles.label}>Strength: {Math.round(colorStrength * 100)}%</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={1}
            value={colorStrength}
            onValueChange={setColorStrength}
            minimumTrackTintColor="#8B5CF6"
            maximumTrackTintColor="#4B5563"
            thumbTintColor="#8B5CF6"
          />
        </View>

        {/* HSL Sliders */}
        <View style={styles.controlGroup}>
          <Text style={styles.label}>Hue: {Math.round(currentColor.h)}°</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={360}
            value={currentColor.h}
            onValueChange={(h) => setCurrentColor({ ...currentColor, h })}
            minimumTrackTintColor="#8B5CF6"
            maximumTrackTintColor="#4B5563"
            thumbTintColor="#8B5CF6"
          />
        </View>

        <View style={styles.controlGroup}>
          <Text style={styles.label}>Saturation: {Math.round(currentColor.s)}%</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            value={currentColor.s}
            onValueChange={(s) => setCurrentColor({ ...currentColor, s })}
            minimumTrackTintColor="#8B5CF6"
            maximumTrackTintColor="#4B5563"
            thumbTintColor="#8B5CF6"
          />
        </View>

        <View style={styles.controlGroup}>
          <Text style={styles.label}>Lightness: {Math.round(currentColor.l)}%</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            value={currentColor.l}
            onValueChange={(l) => setCurrentColor({ ...currentColor, l })}
            minimumTrackTintColor="#8B5CF6"
            maximumTrackTintColor="#4B5563"
            thumbTintColor="#8B5CF6"
          />
        </View>

        {/* Ombre Toggle */}
        <View style={styles.ombreSection}>
          <View style={styles.ombreHeader}>
            <Text style={styles.label}>Ombre Effect</Text>
            <Switch
              value={ombreEnabled}
              onValueChange={setOmbreEnabled}
              trackColor={{ false: '#4B5563', true: '#8B5CF6' }}
              thumbColor={ombreEnabled ? '#fff' : '#9CA3AF'}
            />
          </View>

          {ombreEnabled && (
            <View style={styles.ombreControls}>
              <Text style={styles.sublabel}>Root Color</Text>
              <View style={styles.controlGroup}>
                <Text style={styles.miniLabel}>H: {Math.round(ombreRootColor.h)}°</Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={360}
                  value={ombreRootColor.h}
                  onValueChange={(h) => setOmbreRootColor({ ...ombreRootColor, h })}
                  minimumTrackTintColor="#8B5CF6"
                  maximumTrackTintColor="#4B5563"
                  thumbTintColor="#8B5CF6"
                />
              </View>

              <Text style={styles.sublabel}>Tip Color</Text>
              <View style={styles.controlGroup}>
                <Text style={styles.miniLabel}>H: {Math.round(ombreTipColor.h)}°</Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={360}
                  value={ombreTipColor.h}
                  onValueChange={(h) => setOmbreTipColor({ ...ombreTipColor, h })}
                  minimumTrackTintColor="#8B5CF6"
                  maximumTrackTintColor="#4B5563"
                  thumbTintColor="#8B5CF6"
                />
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  presetsScroll: {
    maxHeight: 100,
  },
  presetsContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  presetChip: {
    alignItems: 'center',
    marginRight: 12,
  },
  presetColor: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 6,
  },
  presetLabel: {
    fontSize: 11,
    color: '#D1D5DB',
    textAlign: 'center',
    maxWidth: 70,
  },
  controls: {
    padding: 16,
  },
  controlGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F3F4F6',
    marginBottom: 8,
  },
  sublabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#D1D5DB',
    marginTop: 8,
    marginBottom: 4,
  },
  miniLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  ombreSection: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  ombreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ombreControls: {
    marginTop: 12,
  },
});
