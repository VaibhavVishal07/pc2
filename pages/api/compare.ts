import { NextApiRequest, NextApiResponse } from 'next';
import { normalizeDimensions, bufferToDataURL, createOverlay } from '../../lib/imageUtils';
import { runPixelDiff } from '../../lib/diffEngine';
import { analyzeDiffRegions } from '../../lib/analysisEngine';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { design, screenshot } = req.body;

    if (!design || !screenshot) {
      return res.status(400).json({ error: 'Both design and screenshot images are required' });
    }

    // Convert base64 to buffers
    const designBuffer = Buffer.from(design.split(',')[1], 'base64');
    const screenshotBuffer = Buffer.from(screenshot.split(',')[1], 'base64');

    // Step 1: Normalize dimensions
    const normalized = await normalizeDimensions(designBuffer, screenshotBuffer);

    // Step 2: Run pixel diff
    const diffResult = runPixelDiff(
      normalized.design.data,
      normalized.screenshot.data,
      normalized.width,
      normalized.height
    );

    // Step 3: Analyze issues
    const issues = analyzeDiffRegions(
      diffResult.diffBuffer,
      normalized.width,
      normalized.height,
      diffResult.mismatchPercentage
    );

    // Step 4: Create overlay
    const overlayBuffer = createOverlay(
      normalized.design.data,
      normalized.screenshot.data,
      normalized.width,
      normalized.height,
      0.5
    );

    // Convert to data URLs for frontend
    const response = {
      accuracy: Number(diffResult.accuracy.toFixed(2)),
      mismatchPercentage: Number(diffResult.mismatchPercentage.toFixed(2)),
      mismatchPixels: diffResult.mismatchPixels,
      totalPixels: diffResult.totalPixels,
      diffImage: bufferToDataURL(diffResult.diffBuffer),
      overlayImage: bufferToDataURL(overlayBuffer),
      issues: issues.slice(0, 10), // Limit to top 10 issues
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Comparison error:', error);
    res.status(500).json({ 
      error: 'Failed to compare images', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}
