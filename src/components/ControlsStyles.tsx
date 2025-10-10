import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import Slider from '@react-native-community/slider';
import { useAppStore, STYLE_PRESETS } from '../state/store';

export const ControlsStyles: React.FC = () => {
  const {
    selectedStyleId,
    setSelectedStyleId,
    styleColorizeEnabled,
    setStyleColorizeEnabled,
    styleStrength,
    setStyleStrength,
    styleScaleAdjust,
    setStyleScaleAdjust,
    styleOffsetXAdjust,
    setStyleOffsetXAdjust,
    styleOffsetYAdjust,
    setStyleOffsetYAdjust,
  } = useAppStore();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.stylesScroll}
        contentContainerStyle={styles.stylesContent}
      >
        {STYLE_PRESETS.map((style) => (
          <TouchableOpacity
            key={style.id}
            style={[
              styles.styleCard,
              selectedStyleId === style.id && styles.styleCardSelected,
            ]}
            onPress={() =>
              setSelectedStyleId(selectedStyleId === style.id ? null : style.id)
            }
          >
            <View style={styles.stylePlaceholder}>
              <Text style={styles.stylePlaceholderText}>{style.label.charAt(0)}</Text>
            </View>
            <Text style={styles.styleLabel}>{style.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {selectedStyleId && (
        <View style={styles.controls}>
          {/* Strength Slider */}
          <View style={styles.controlGroup}>
            <Text style={styles.label}>Opacity: {Math.round(styleStrength * 100)}%</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={1}
              value={styleStrength}
              onValueChange={setStyleStrength}
              minimumTrackTintColor="#8B5CF6"
              maximumTrackTintColor="#4B5563"
              thumbTintColor="#8B5CF6"
            />
          </View>

          {/* Fit Adjustments */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fine-Tune Fit</Text>

            <View style={styles.controlGroup}>
              <Text style={styles.label}>
                Scale: {Math.round(styleScaleAdjust * 100)}%
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={0.8}
                maximumValue={1.2}
                value={styleScaleAdjust}
                onValueChange={setStyleScaleAdjust}
                minimumTrackTintColor="#8B5CF6"
                maximumTrackTintColor="#4B5563"
                thumbTintColor="#8B5CF6"
              />
            </View>

            <View style={styles.controlGroup}>
              <Text style={styles.label}>
                Horizontal Offset: {Math.round(styleOffsetXAdjust)}px
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={-50}
                maximumValue={50}
                value={styleOffsetXAdjust}
                onValueChange={setStyleOffsetXAdjust}
                minimumTrackTintColor="#8B5CF6"
                maximumTrackTintColor="#4B5563"
                thumbTintColor="#8B5CF6"
              />
            </View>

            <View style={styles.controlGroup}>
              <Text style={styles.label}>
                Vertical Offset: {Math.round(styleOffsetYAdjust)}px
              </Text>
              <Slider
                style={styles.slider}
                minimumValue={-50}
                maximumValue={50}
                value={styleOffsetYAdjust}
                onValueChange={setStyleOffsetYAdjust}
                minimumTrackTintColor="#8B5CF6"
                maximumTrackTintColor="#4B5563"
                thumbTintColor="#8B5CF6"
              />
            </View>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={() => {
                setStyleScaleAdjust(1.0);
                setStyleOffsetXAdjust(0);
                setStyleOffsetYAdjust(0);
              }}
            >
              <Text style={styles.resetButtonText}>Reset Fit</Text>
            </TouchableOpacity>
          </View>

          {/* Colorize Toggle */}
          <View style={styles.section}>
            <View style={styles.colorizeHeader}>
              <Text style={styles.label}>Colorize Style</Text>
              <Switch
                value={styleColorizeEnabled}
                onValueChange={setStyleColorizeEnabled}
                trackColor={{ false: '#4B5563', true: '#8B5CF6' }}
                thumbColor={styleColorizeEnabled ? '#fff' : '#9CA3AF'}
              />
            </View>
            {styleColorizeEnabled && (
              <Text style={styles.hint}>
                Uses your selected hair color to tint the style overlay
              </Text>
            )}
          </View>
        </View>
      )}

      {!selectedStyleId && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Select a style to get started</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stylesScroll: {
    maxHeight: 140,
  },
  stylesContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  styleCard: {
    alignItems: 'center',
    marginRight: 16,
    padding: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#1F2937',
  },
  styleCardSelected: {
    borderColor: '#8B5CF6',
    backgroundColor: '#312E81',
  },
  stylePlaceholder: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stylePlaceholderText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  styleLabel: {
    fontSize: 12,
    color: '#D1D5DB',
    textAlign: 'center',
    maxWidth: 90,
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
  slider: {
    width: '100%',
    height: 40,
  },
  section: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F3F4F6',
    marginBottom: 12,
  },
  colorizeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
    fontStyle: 'italic',
  },
  resetButton: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#374151',
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D1D5DB',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 15,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
