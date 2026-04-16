import { NextApiRequest, NextApiResponse } from 'next';
import Anthropic from '@anthropic-ai/sdk';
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
    const { design, screenshot, useAI = false } = req.body;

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

    // Step 3: Analyze issues (heuristic)
    const heuristicIssues = analyzeDiffRegions(
      diffResult.diffBuffer,
      normalized.width,
      normalized.height,
      diffResult.mismatchPercentage
    );

    // Step 4: AI Analysis (if enabled and API key available)
    let aiInsights = null;
    let combinedIssues = heuristicIssues;

    if (useAI && process.env.ANTHROPIC_API_KEY) {
      try {
        aiInsights = await analyzeWithClaude(design, screenshot, diffResult);
        
        // Combine heuristic and AI insights
        if (aiInsights.issues) {
          combinedIssues = [...heuristicIssues, ...aiInsights.issues];
        }
      } catch (aiError) {
        console.error('AI analysis error:', aiError);
        // Continue without AI insights if it fails
      }
    }

    // Step 5: Create overlay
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
      issues: combinedIssues.slice(0, 10),
      aiInsights: aiInsights ? {
        summary: aiInsights.summary,
        recommendations: aiInsights.recommendations,
      } : null,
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

/**
 * Analyze images using Claude's vision capabilities
 */
async function analyzeWithClaude(
  designBase64: string,
  screenshotBase64: string,
  diffResult: any
) {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `You are a design QA expert comparing a design mockup with its implementation. 

I'll show you two images:
1. Design mockup (intended design)
2. Implementation screenshot (actual result)

Please analyze these images and provide:

1. **Visual Differences**: What visual differences do you notice beyond pixel matching? Consider:
   - Typography (font sizes, weights, spacing)
   - Colors and contrast
   - Spacing and padding inconsistencies
   - Layout shifts or misalignments
   - Missing or extra elements
   - Border styles and shadows
   - Button and component styling

2. **Severity Assessment**: Rate each issue as critical, major, or minor

3. **Recommendations**: Specific actions to fix the issues

Pixel-level analysis shows ${diffResult.mismatchPercentage.toFixed(1)}% difference (${diffResult.mismatchPixels.toLocaleString()} pixels).

Respond in JSON format:
{
  "summary": "Brief overall assessment",
  "issues": [
    {
      "type": "typography|spacing|color|alignment|size|styling",
      "message": "Clear description of the issue",
      "severity": "low|medium|high",
      "location": "Where in the UI this appears"
    }
  ],
  "recommendations": ["Specific action 1", "Specific action 2"]
}`,
          },
          {
            type: 'text',
            text: 'Design mockup:',
          },
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/png',
              data: designBase64.split(',')[1],
            },
          },
          {
            type: 'text',
            text: 'Implementation screenshot:',
          },
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/png',
              data: screenshotBase64.split(',')[1],
            },
          },
        ],
      },
    ],
  });

  // Extract text response
  const textContent = message.content.find((block: any) => block.type === 'text');
  if (!textContent || !textContent.text) {
    throw new Error('No text response from Claude');
  }

  // Parse JSON response
  const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON found in Claude response');
  }

  return JSON.parse(jsonMatch[0]);
}
