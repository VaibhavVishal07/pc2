'use client';

import { useState } from 'react';

interface DiffViewerProps {
  designImage: string;
  screenshotImage: string;
  diffImage: string;
  overlayImage: string;
}

type ViewMode = 'original' | 'diff' | 'overlay';

export default function DiffViewer({ 
  designImage, 
  screenshotImage, 
  diffImage, 
  overlayImage 
}: DiffViewerProps) {
  const [mode, setMode] = useState<ViewMode>('diff');

  const getCurrentImage = () => {
    switch (mode) {
      case 'original':
        return designImage;
      case 'diff':
        return diffImage;
      case 'overlay':
        return overlayImage;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Mode Toggle */}
      <div className="flex items-center gap-2 p-1 bg-neutral-100 rounded-lg w-fit">
        <button
          onClick={() => setMode('original')}
          className={`
            px-4 py-2 text-sm font-medium rounded-md transition-all
            ${mode === 'original'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
            }
          `}
        >
          Original
        </button>
        <button
          onClick={() => setMode('diff')}
          className={`
            px-4 py-2 text-sm font-medium rounded-md transition-all
            ${mode === 'diff'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
            }
          `}
        >
          Diff Highlights
        </button>
        <button
          onClick={() => setMode('overlay')}
          className={`
            px-4 py-2 text-sm font-medium rounded-md transition-all
            ${mode === 'overlay'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
            }
          `}
        >
          Overlay
        </button>
      </div>

      {/* Image Display */}
      <div className="relative bg-neutral-50 rounded-lg border border-neutral-200 overflow-hidden">
        <div className="p-8">
          <img
            src={getCurrentImage()}
            alt={`${mode} view`}
            className="max-w-full h-auto mx-auto shadow-lg"
            style={{ imageRendering: 'crisp-edges' }}
          />
        </div>

        {/* Mode indicator */}
        <div className="absolute top-4 right-4 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-md shadow-sm">
          <span className="text-xs font-[JetBrains_Mono,monospace] uppercase tracking-wider text-neutral-600">
            {mode.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Legend for diff mode */}
      {mode === 'diff' && (
        <div className="flex items-center gap-4 text-xs text-neutral-600">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Differences highlighted</span>
          </div>
        </div>
      )}
    </div>
  );
}
