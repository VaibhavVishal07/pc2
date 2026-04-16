'use client';

interface ScoreCardProps {
  accuracy: number;
  mismatchPixels: number;
  totalPixels: number;
}

export default function ScoreCard({ accuracy, mismatchPixels, totalPixels }: ScoreCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 85) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 95) return 'Excellent';
    if (score >= 85) return 'Good';
    if (score >= 70) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className="bg-white rounded-lg border border-neutral-200 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xs font-[JetBrains_Mono,monospace] uppercase tracking-wider text-neutral-500 mb-2">
            Pixel Accuracy
          </h3>
          <div className={`text-5xl font-bold ${getScoreColor(accuracy)} mb-2`}>
            {accuracy.toFixed(1)}%
          </div>
          <div className="text-sm text-neutral-600">
            {getScoreLabel(accuracy)} match quality
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs font-[JetBrains_Mono,monospace] text-neutral-500 mb-1">
            MISMATCH
          </div>
          <div className="text-2xl font-bold text-neutral-900">
            {mismatchPixels.toLocaleString()}
          </div>
          <div className="text-xs text-neutral-500">
            of {totalPixels.toLocaleString()} pixels
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-6">
        <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              accuracy >= 95 
                ? 'bg-green-500' 
                : accuracy >= 85 
                ? 'bg-yellow-500' 
                : 'bg-red-500'
            }`}
            style={{ width: `${accuracy}%` }}
          />
        </div>
      </div>
    </div>
  );
}
