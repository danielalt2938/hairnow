import * as tf from '@tensorflow/tfjs';
import { bundleResourceIO, decodeJpeg } from '@tensorflow/tfjs-react-native';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

let isInitialized = false;

/**
 * Initialize TensorFlow.js with Expo GL backend
 * Must be called before any model loading or inference
 */
export async function initializeTFJS(): Promise<boolean> {
  if (isInitialized) {
    console.log('[TFJS] Already initialized');
    return true;
  }

  try {
    console.log('[TFJS] Initializing TensorFlow.js...');

    // Wait for TF to be ready
    await tf.ready();

    console.log('[TFJS] Backend:', tf.getBackend());
    console.log('[TFJS] TF Version:', tf.version.tfjs);
    console.log('[TFJS] Memory:', tf.memory());

    isInitialized = true;
    return true;
  } catch (error) {
    console.error('[TFJS] Initialization error:', error);
    return false;
  }
}

/**
 * Check if TFJS is initialized
 */
export function isTFJSReady(): boolean {
  return isInitialized;
}

/**
 * Get current memory usage
 */
export function getTFMemory() {
  return tf.memory();
}

/**
 * Cleanup tensors to prevent memory leaks
 */
export function cleanupTensors(...tensors: tf.Tensor[]) {
  tensors.forEach((tensor) => {
    if (tensor && !tensor.isDisposed) {
      tensor.dispose();
    }
  });
}

/**
 * Load a model from local assets
 * @param modelPath - Path to model.json in assets folder
 */
export async function loadModelFromAssets(modelPath: string): Promise<tf.GraphModel | null> {
  try {
    console.log(`[TFJS] Loading model from ${modelPath}...`);

    // For bundled models
    const model = await tf.loadGraphModel(bundleResourceIO(modelPath));

    console.log(`[TFJS] Model loaded successfully`);
    console.log(`[TFJS] Inputs:`, model.inputs.map((i) => `${i.name}: ${i.shape}`));
    console.log(`[TFJS] Outputs:`, model.outputs.map((o) => `${o.name}: ${o.shape}`));

    return model;
  } catch (error) {
    console.error(`[TFJS] Model loading error:`, error);
    return null;
  }
}

/**
 * Load a model from a URL (for remote models)
 */
export async function loadModelFromURL(url: string): Promise<tf.GraphModel | null> {
  try {
    console.log(`[TFJS] Loading model from URL: ${url}...`);
    const model = await tf.loadGraphModel(url);
    console.log(`[TFJS] Model loaded successfully from URL`);
    return model;
  } catch (error) {
    console.error(`[TFJS] Model loading error:`, error);
    return null;
  }
}

/**
 * Warm up a model by running a dummy inference
 * This helps with first-frame performance
 */
export async function warmupModel(
  model: tf.GraphModel,
  inputShape: number[]
): Promise<void> {
  try {
    console.log(`[TFJS] Warming up model with shape [${inputShape.join(', ')}]...`);

    const dummyInput = tf.zeros(inputShape);
    const output = model.predict(dummyInput);

    // Dispose
    dummyInput.dispose();
    if (Array.isArray(output)) {
      output.forEach((t) => t.dispose());
    } else {
      (output as tf.Tensor).dispose();
    }

    console.log(`[TFJS] Model warmed up`);
  } catch (error) {
    console.error(`[TFJS] Warmup error:`, error);
  }
}
