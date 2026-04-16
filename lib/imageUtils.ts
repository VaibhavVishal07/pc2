import { PNG } from 'pngjs';

export interface ImageData {
  data: Buffer;
  width: number;
  height: number;
}

export interface NormalizedImages {
  design: ImageData;
  screenshot: ImageData;
  width: number;
  height: number;
}

/**
 * Load PNG from buffer
 */
export async function loadPNG(buffer: Buffer): Promise<PNG> {
  return new Promise((resolve, reject) => {
    const png = new PNG();
    png.parse(buffer, (error, data) => {
      if (error) reject(error);
      else resolve(data);
    });
  });
}

/**
 * Convert PNG to buffer
 */
export function pngToBuffer(png: PNG): Buffer {
  return PNG.sync.write(png);
}

/**
 * Normalize two images to the same dimensions
 * Resize to match the larger dimension, maintaining aspect ratio
 * Center align with transparent background
 */
export async function normalizeDimensions(
  designBuffer: Buffer,
  screenshotBuffer: Buffer
): Promise<NormalizedImages> {
  const designPNG = await loadPNG(designBuffer);
  const screenshotPNG = await loadPNG(screenshotBuffer);

  // Calculate target dimensions (use the larger of the two)
  const targetWidth = Math.max(designPNG.width, screenshotPNG.width);
  const targetHeight = Math.max(designPNG.height, screenshotPNG.height);

  // Resize and center both images
  const normalizedDesign = resizeAndCenter(designPNG, targetWidth, targetHeight);
  const normalizedScreenshot = resizeAndCenter(screenshotPNG, targetWidth, targetHeight);

  return {
    design: {
      data: normalizedDesign.data,
      width: targetWidth,
      height: targetHeight,
    },
    screenshot: {
      data: normalizedScreenshot.data,
      width: targetWidth,
      height: targetHeight,
    },
    width: targetWidth,
    height: targetHeight,
  };
}

/**
 * Resize image to target dimensions and center it
 * Maintains aspect ratio and fills background with transparency
 */
function resizeAndCenter(png: PNG, targetWidth: number, targetHeight: number): PNG {
  // Calculate scaling to fit within target dimensions while maintaining aspect ratio
  const scaleX = targetWidth / png.width;
  const scaleY = targetHeight / png.height;
  const scale = Math.min(scaleX, scaleY);

  const scaledWidth = Math.floor(png.width * scale);
  const scaledHeight = Math.floor(png.height * scale);

  // Create new image with target dimensions
  const result = new PNG({ width: targetWidth, height: targetHeight });

  // Fill with transparent background
  result.data.fill(0);

  // Calculate centering offsets
  const offsetX = Math.floor((targetWidth - scaledWidth) / 2);
  const offsetY = Math.floor((targetHeight - scaledHeight) / 2);

  // Resize and copy pixels
  for (let y = 0; y < scaledHeight; y++) {
    for (let x = 0; x < scaledWidth; x++) {
      const srcX = Math.floor(x / scale);
      const srcY = Math.floor(y / scale);

      const srcIdx = (srcY * png.width + srcX) * 4;
      const dstIdx = ((y + offsetY) * targetWidth + (x + offsetX)) * 4;

      result.data[dstIdx] = png.data[srcIdx];         // R
      result.data[dstIdx + 1] = png.data[srcIdx + 1]; // G
      result.data[dstIdx + 2] = png.data[srcIdx + 2]; // B
      result.data[dstIdx + 3] = png.data[srcIdx + 3]; // A
    }
  }

  return result;
}

/**
 * Convert image buffer to base64 data URL
 */
export function bufferToDataURL(buffer: Buffer, mimeType: string = 'image/png'): string {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
}

/**
 * Create overlay blend of two images
 */
export function createOverlay(
  designData: Buffer,
  screenshotData: Buffer,
  width: number,
  height: number,
  alpha: number = 0.5
): Buffer {
  const overlay = new PNG({ width, height });

  for (let i = 0; i < designData.length; i += 4) {
    // Blend RGB channels
    overlay.data[i] = Math.floor(designData[i] * alpha + screenshotData[i] * (1 - alpha));
    overlay.data[i + 1] = Math.floor(designData[i + 1] * alpha + screenshotData[i + 1] * (1 - alpha));
    overlay.data[i + 2] = Math.floor(designData[i + 2] * alpha + screenshotData[i + 2] * (1 - alpha));
    
    // Use maximum alpha
    overlay.data[i + 3] = Math.max(designData[i + 3], screenshotData[i + 3]);
  }

  return PNG.sync.write(overlay);
}
