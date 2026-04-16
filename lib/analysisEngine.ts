import { DiffRegion, extractDiffRegions } from './diffEngine';

export interface Issue {
  type: 'spacing' | 'alignment' | 'color' | 'size';
  message: string;
  severity: 'low' | 'medium' | 'high';
  region?: DiffRegion;
}

/**
 * Analyze diff regions to detect common UI issues
 */
export function analyzeDiffRegions(
  diffData: Buffer,
  width: number,
  height: number,
  mismatchPercentage: number
): Issue[] {
  const issues: Issue[] = [];
  const regions = extractDiffRegions(diffData, width, height);

  if (regions.length === 0) {
    return issues;
  }

  // Detect spacing issues
  const spacingIssues = detectSpacingIssues(regions, width, height);
  issues.push(...spacingIssues);

  // Detect alignment issues
  const alignmentIssues = detectAlignmentIssues(regions, width, height);
  issues.push(...alignmentIssues);

  // Detect size mismatches
  const sizeIssues = detectSizeIssues(regions);
  issues.push(...sizeIssues);

  // Detect color differences
  if (mismatchPercentage > 5 && mismatchPercentage < 20) {
    issues.push({
      type: 'color',
      message: 'Color variations detected across the design',
      severity: 'medium',
    });
  }

  return issues;
}

/**
 * Detect spacing issues from diff regions
 * Large horizontal/vertical strips indicate padding/margin mismatches
 */
function detectSpacingIssues(regions: DiffRegion[], width: number, height: number): Issue[] {
  const issues: Issue[] = [];

  for (const region of regions) {
    const aspectRatio = region.width / region.height;

    // Horizontal strip (likely vertical spacing issue)
    if (aspectRatio > 5 && region.height < 50) {
      const estimatedGap = Math.round(region.height / 2);
      issues.push({
        type: 'spacing',
        message: `Vertical spacing mismatch detected (~${estimatedGap}px difference)`,
        severity: estimatedGap > 10 ? 'high' : 'medium',
        region,
      });
    }

    // Vertical strip (likely horizontal spacing issue)
    if (aspectRatio < 0.2 && region.width < 50) {
      const estimatedGap = Math.round(region.width / 2);
      issues.push({
        type: 'spacing',
        message: `Horizontal spacing mismatch detected (~${estimatedGap}px difference)`,
        severity: estimatedGap > 10 ? 'high' : 'medium',
        region,
      });
    }

    // Large area (padding/container sizing)
    if (region.pixelCount > (width * height) * 0.1) {
      issues.push({
        type: 'spacing',
        message: 'Major layout spacing difference detected',
        severity: 'high',
        region,
      });
    }
  }

  return issues;
}

/**
 * Detect alignment issues
 * Look for offset patterns that suggest shifted elements
 */
function detectAlignmentIssues(regions: DiffRegion[], width: number, height: number): Issue[] {
  const issues: Issue[] = [];

  // Check for regions along edges (alignment issues)
  for (const region of regions) {
    // Left edge alignment
    if (region.x < width * 0.05) {
      issues.push({
        type: 'alignment',
        message: 'Left alignment mismatch detected',
        severity: 'medium',
        region,
      });
    }

    // Right edge alignment
    if (region.x + region.width > width * 0.95) {
      issues.push({
        type: 'alignment',
        message: 'Right alignment mismatch detected',
        severity: 'medium',
        region,
      });
    }

    // Top edge alignment
    if (region.y < height * 0.05) {
      issues.push({
        type: 'alignment',
        message: 'Top alignment mismatch detected',
        severity: 'medium',
        region,
      });
    }

    // Bottom edge alignment
    if (region.y + region.height > height * 0.95) {
      issues.push({
        type: 'alignment',
        message: 'Bottom alignment mismatch detected',
        severity: 'medium',
        region,
      });
    }
  }

  // Look for duplicate regions (suggesting shifted content)
  for (let i = 0; i < regions.length - 1; i++) {
    for (let j = i + 1; j < regions.length; j++) {
      const r1 = regions[i];
      const r2 = regions[j];

      // Similar size and shape?
      const sizeSimilar = Math.abs(r1.pixelCount - r2.pixelCount) / r1.pixelCount < 0.3;
      const shapeSimilar = Math.abs(
        (r1.width / r1.height) - (r2.width / r2.height)
      ) < 0.3;

      if (sizeSimilar && shapeSimilar) {
        const offsetX = Math.abs(r1.x - r2.x);
        const offsetY = Math.abs(r1.y - r2.y);

        if (offsetX > 5 || offsetY > 5) {
          issues.push({
            type: 'alignment',
            message: `Element appears shifted by ~${Math.max(offsetX, offsetY)}px`,
            severity: Math.max(offsetX, offsetY) > 20 ? 'high' : 'medium',
          });
          break;
        }
      }
    }
  }

  return issues;
}

/**
 * Detect size mismatches
 */
function detectSizeIssues(regions: DiffRegion[]): Issue[] {
  const issues: Issue[] = [];

  // Look for rectangular regions (likely size differences)
  for (const region of regions) {
    const aspectRatio = region.width / region.height;
    const isRectangular = aspectRatio > 0.5 && aspectRatio < 2;
    const isLarge = region.pixelCount > 1000;

    if (isRectangular && isLarge) {
      issues.push({
        type: 'size',
        message: `Element size mismatch (${region.width}x${region.height}px difference)`,
        severity: region.pixelCount > 5000 ? 'high' : 'medium',
        region,
      });
    }
  }

  return issues;
}
