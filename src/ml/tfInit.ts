/**
 * Simplified TF initialization
 * No longer using TensorFlow.js React Native package
 * Models are loaded directly via @tensorflow-models packages
 */

let isInitialized = false;

/**
 * Initialize (placeholder - models init themselves now)
 */
export async function initializeTFJS(): Promise<boolean> {
  if (isInitialized) {
    console.log('[TFJS] Already initialized');
    return true;
  }

  try {
    console.log('[TFJS] Initialization placeholder (models load independently)');
    isInitialized = true;
    return true;
  } catch (error) {
    console.error('[TFJS] Initialization error:', error);
    return false;
  }
}

/**
 * Check if initialized
 */
export function isTFJSReady(): boolean {
  return isInitialized;
}
