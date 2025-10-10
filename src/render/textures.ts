import { ExpoWebGLRenderingContext } from 'expo-gl';
import * as tf from '@tensorflow/tfjs';
import { Asset } from 'expo-asset';
import { Image } from 'react-native';

/**
 * Texture management for WebGL rendering
 */

export interface GLTexture {
  texture: WebGLTexture;
  width: number;
  height: number;
}

/**
 * Create a WebGL texture from image data
 */
export function createTexture(
  gl: ExpoWebGLRenderingContext,
  width: number,
  height: number,
  data?: Uint8Array | null
): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);

  // Set texture parameters
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  // Allocate texture
  if (data) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }

  gl.bindTexture(gl.TEXTURE_2D, null);

  return texture;
}

/**
 * Update a texture with new data
 */
export function updateTexture(
  gl: ExpoWebGLRenderingContext,
  texture: WebGLTexture,
  width: number,
  height: number,
  data: Uint8Array
): void {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.bindTexture(gl.TEXTURE_2D, null);
}

/**
 * Upload a TensorFlow tensor to a WebGL texture
 */
export async function uploadTensorToTexture(
  gl: ExpoWebGLRenderingContext,
  tensor: tf.Tensor2D | tf.Tensor3D,
  texture: WebGLTexture | null
): Promise<WebGLTexture | null> {
  const [height, width] = tensor.shape.slice(0, 2);

  // Convert tensor to RGBA Uint8Array
  const rgbaData = await tf.tidy(() => {
    let data: tf.Tensor3D;

    if (tensor.shape.length === 2) {
      // Grayscale: expand to RGBA
      data = tf.stack([tensor, tensor, tensor, tf.ones([height, width])], -1) as tf.Tensor3D;
    } else {
      // Already RGB, add alpha channel
      const rgb = tensor as tf.Tensor3D;
      const alpha = tf.ones([height, width, 1]);
      data = tf.concat([rgb, alpha], -1) as tf.Tensor3D;
    }

    // Scale to 0-255
    return tf.mul(data, 255).cast('int32');
  });

  const buffer = await rgbaData.data();
  const uint8Data = new Uint8Array(buffer);

  rgbaData.dispose();

  // Create or update texture
  if (!texture) {
    texture = createTexture(gl, width, height, uint8Data);
  } else {
    updateTexture(gl, texture, width, height, uint8Data);
  }

  return texture;
}

/**
 * Load an image asset and create a texture
 */
export async function loadImageTexture(
  gl: ExpoWebGLRenderingContext,
  assetPath: string
): Promise<GLTexture | null> {
  try {
    // Load asset
    const asset = Asset.fromModule(require(`../../assets/styles/${assetPath}`));
    await asset.downloadAsync();

    if (!asset.localUri) {
      throw new Error('Asset download failed');
    }

    // Get image dimensions
    return new Promise((resolve, reject) => {
      Image.getSize(
        asset.localUri!,
        (width, height) => {
          // Create texture from image
          const texture = gl.createTexture();
          if (!texture) {
            reject(new Error('Failed to create texture'));
            return;
          }

          gl.bindTexture(gl.TEXTURE_2D, texture);

          // Set parameters
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

          // Load image into texture
          const image = {
            localUri: asset.localUri!,
            width,
            height,
          } as any;

          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

          gl.bindTexture(gl.TEXTURE_2D, null);

          resolve({ texture, width, height });
        },
        (error) => {
          reject(error);
        }
      );
    });
  } catch (error) {
    console.error('[Textures] Load error:', error);
    return null;
  }
}

/**
 * Create a framebuffer with attached texture (for render-to-texture)
 */
export function createFramebuffer(
  gl: ExpoWebGLRenderingContext,
  width: number,
  height: number
): { framebuffer: WebGLFramebuffer; texture: WebGLTexture } | null {
  const framebuffer = gl.createFramebuffer();
  const texture = createTexture(gl, width, height);

  if (!framebuffer || !texture) return null;

  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    console.error('[Textures] Framebuffer incomplete:', status);
    return null;
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  return { framebuffer, texture };
}

/**
 * Delete a texture
 */
export function deleteTexture(gl: ExpoWebGLRenderingContext, texture: WebGLTexture) {
  gl.deleteTexture(texture);
}
