import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export interface DiffResult {
  diffBuffer: Buffer;
  mismatchPixels: number;
  totalPixels: number;
  mismatchPercentage: number;
  accuracy: number;
}

/**
 * Run pixel-level diff comparison using pixelmatch
 */
export function runPixelDiff(
  designData: Buffer,
  screenshotData: Buffer,
  width: number,
  height: number
): DiffResult {
  // Create output PNG for diff visualization
  const diff = new PNG({ width, height });

  // Run pixelmatch
  const mismatchPixels = pixelmatch(
    designData,
    screenshotData,
    diff.data,
    width,
    height,
    {
      threshold: 0.1,           // Sensitivity (0.0 - 1.0)
      includeAA: false,         // Ignore anti-aliasing differences
      diffColor: [255, 59, 48], // Red highlight for differences
      diffMask: false,          // Show full images with highlighted diffs
    }
  );

  const totalPixels = width * height;
  const mismatchPercentage = (mismatchPixels / totalPixels) * 100;
  const accuracy = 100 - mismatchPercentage;

  return {
    diffBuffer: PNG.sync.write(diff),
    mismatchPixels,
    totalPixels,
    mismatchPercentage,
    accuracy,
  };
}

/**
 * Extract diff regions for analysis
 * Groups contiguous diff pixels into regions
 */
export function extractDiffRegions(
  diffData: Buffer,
  width: number,
  height: number
): DiffRegion[] {
  const regions: DiffRegion[] = [];
  const visited = new Set<number>();

  // Scan for diff pixels (red channel = 255 indicates diff)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      
      // Check if this is a diff pixel (red highlight)
      if (diffData[idx] === 255 && diffData[idx + 1] < 100 && !visited.has(idx)) {
        const region = floodFillRegion(diffData, width, height, x, y, visited);
        if (region.pixelCount > 10) { // Ignore noise
          regions.push(region);
        }
      }
    }
  }

  return regions.sort((a, b) => b.pixelCount - a.pixelCount);
}

export interface DiffRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  pixelCount: number;
}

/**
 * Flood fill algorithm to find connected diff regions
 */
function floodFillRegion(
  diffData: Buffer,
  width: number,
  height: number,
  startX: number,
  startY: number,
  visited: Set<number>
): DiffRegion {
  let minX = startX, maxX = startX;
  let minY = startY, maxY = startY;
  let pixelCount = 0;

  const queue: [number, number][] = [[startX, startY]];

  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    const idx = (y * width + x) * 4;

    if (
      x < 0 || x >= width ||
      y < 0 || y >= height ||
      visited.has(idx) ||
      diffData[idx] !== 255 || // Not a diff pixel
      diffData[idx + 1] >= 100   // Not red enough
    ) {
      continue;
    }

    visited.add(idx);
    pixelCount++;

    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);

    // Check 4-connected neighbors
    queue.push([x + 1, y]);
    queue.push([x - 1, y]);
    queue.push([x, y + 1]);
    queue.push([x, y - 1]);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    pixelCount,
  };
}
