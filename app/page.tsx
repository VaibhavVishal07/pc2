'use client';

import { useState } from 'react';
import UploadBox from '../components/UploadBox';
import DiffViewer from '../components/DiffViewer';
import ScoreCard from '../components/ScoreCard';
import ResultPanel from '../components/ResultPanel';

interface ComparisonResult {
  accuracy: number;
  mismatchPercentage: number;
  mismatchPixels: number;
  totalPixels: number;
  diffImage: string;
  overlayImage: string;
  issues: Array<{
    type: 'spacing' | 'alignment' | 'color' | 'size' | 'typography' | 'styling';
    message: string;
    severity: 'low' | 'medium' | 'high';
    location?: string;
  }>;
  aiInsights?: {
    summary: string;
    recommendations: string[];
  } | null;
}

export default function Home() {
  const [designImage, setDesignImage] = useState<string | null>(null);
  const [screenshotImage, setScreenshotImage] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [useAI, setUseAI] = useState(true);

  const handleCompare = async () => {
    if (!designImage || !screenshotImage) {
      setError('Please upload both images');
      return;
    }

    setIsComparing(true);
    setError(null);

    try {
      const response = await fetch('/api/compare-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          design: designImage,
          screenshot: screenshotImage,
          useAI: useAI,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Comparison failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Comparison error:', err);
    } finally {
      setIsComparing(false);
    }
  };

  const handleReset = () => {
    setDesignImage(null);
    setScreenshotImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 mb-1">
                PixelCompare
              </h1>
              <p className="text-sm text-neutral-600">
                Design QA Tool - Pixel-perfect comparison
              </p>
            </div>
            
            {result && (
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 
                         border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors"
              >
                New Comparison
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!result ? (
          <>
            {/* Upload Section */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <UploadBox
                title="Design (Figma Export)"
                onImageUpload={setDesignImage}
                preview={designImage}
              />
              <UploadBox
                title="Screenshot (Developed UI)"
                onImageUpload={setScreenshotImage}
                preview={screenshotImage}
              />
            </div>

            {/* Compare Button */}
            <div className="flex flex-col items-center gap-4">
              {/* AI Toggle */}
              <div className="flex items-center gap-3 bg-white border border-neutral-200 rounded-lg px-4 py-3">
                <input
                  type="checkbox"
                  id="aiToggle"
                  checked={useAI}
                  onChange={(e) => setUseAI(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="aiToggle" className="flex items-center gap-2 text-sm font-medium text-neutral-700 cursor-pointer">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  AI-Enhanced Analysis (Claude Vision)
                </label>
              </div>

              <button
                onClick={handleCompare}
                disabled={!designImage || !screenshotImage || isComparing}
                className="px-8 py-4 bg-neutral-900 text-white rounded-lg font-medium
                         hover:bg-neutral-800 disabled:bg-neutral-300 disabled:cursor-not-allowed
                         transition-all duration-200 shadow-lg hover:shadow-xl
                         disabled:shadow-none"
              >
                {isComparing ? (
                  <span className="flex items-center gap-3">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle 
                        className="opacity-25" 
                        cx="12" 
                        cy="12" 
                        r="10" 
                        stroke="currentColor" 
                        strokeWidth="4"
                        fill="none"
                      />
                      <path 
                        className="opacity-75" 
                        fill="currentColor" 
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Comparing...
                  </span>
                ) : (
                  'Compare Images'
                )}
              </button>

              {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-accent-red">
                  {error}
                </div>
              )}
            </div>

            {/* Feature Info */}
            <div className="mt-16 grid md:grid-cols-3 gap-6">
              <div className="text-center p-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-medium text-neutral-900 mb-2">Pixel-Perfect Analysis</h3>
                <p className="text-sm text-neutral-600">
                  Compares every pixel to identify exact differences
                </p>
              </div>

              <div className="text-center p-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-yellow-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="font-medium text-neutral-900 mb-2">Issue Detection</h3>
                <p className="text-sm text-neutral-600">
                  Automatically identifies spacing, alignment, and color issues
                </p>
              </div>

              <div className="text-center p-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
                <h3 className="font-medium text-neutral-900 mb-2">Visual Diff Modes</h3>
                <p className="text-sm text-neutral-600">
                  View original, highlighted diffs, and blended overlay
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Results Section */}
            <div className="space-y-8 animate-fade-in">
              {/* Score Card */}
              <ScoreCard
                accuracy={result.accuracy}
                mismatchPixels={result.mismatchPixels}
                totalPixels={result.totalPixels}
              />

              {/* Diff Viewer */}
              <DiffViewer
                designImage={designImage!}
                screenshotImage={screenshotImage!}
                diffImage={result.diffImage}
                overlayImage={result.overlayImage}
              />

              {/* Issues Panel */}
              <ResultPanel issues={result.issues} />

              {/* AI Insights */}
              {result.aiInsights && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="text-sm font-mono uppercase tracking-wider text-blue-700">
                      AI Insights (Claude Vision)
                    </h3>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-neutral-700 mb-2">Summary</h4>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {result.aiInsights.summary}
                    </p>
                  </div>

                  {result.aiInsights.recommendations && result.aiInsights.recommendations.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-neutral-700 mb-2">Recommendations</h4>
                      <ul className="space-y-2">
                        {result.aiInsights.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-neutral-600">
                            <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Export Placeholder */}
              <div className="bg-neutral-100 border border-neutral-200 rounded-lg p-6 text-center">
                <p className="text-sm text-neutral-600 mb-3">
                  <span className="font-medium text-neutral-900">Future Feature:</span> Export detailed report as JSON
                </p>
                <button
                  disabled
                  className="px-4 py-2 bg-neutral-300 text-neutral-500 rounded-lg cursor-not-allowed text-sm font-medium"
                >
                  Export Report (Coming Soon)
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-neutral-600">
            <div>
              Built with Next.js, pixelmatch, and Tailwind CSS
            </div>
            <div className="flex gap-4">
              <span className="text-neutral-400">Future integrations:</span>
              <span>Figma Plugin</span>
              <span>•</span>
              <span>URL Screenshots</span>
              <span>•</span>
              <span>AI Analysis</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
