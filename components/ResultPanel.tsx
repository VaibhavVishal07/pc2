'use client';

interface Issue {
  type: 'spacing' | 'alignment' | 'color' | 'size';
  message: string;
  severity: 'low' | 'medium' | 'high';
}

interface ResultPanelProps {
  issues: Issue[];
}

export default function ResultPanel({ issues }: ResultPanelProps) {
  const getTypeIcon = (type: Issue['type']) => {
    switch (type) {
      case 'spacing':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        );
      case 'alignment':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        );
      case 'color':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
        );
      case 'size':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        );
    }
  };

  const getSeverityBadge = (severity: Issue['severity']) => {
    const colors = {
      low: 'bg-blue-100 text-blue-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-red-100 text-red-600',
    };

    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[severity]}`}>
        {severity}
      </span>
    );
  };

  const getTypeLabel = (type: Issue['type']) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-neutral-200">
        <h3 className="text-xs font-[JetBrains_Mono,monospace] uppercase tracking-wider text-neutral-500">
          Detected Issues ({issues.length})
        </h3>
      </div>

      {issues.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <svg 
            className="w-12 h-12 mx-auto mb-3 text-green-500" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
          </svg>
          <p className="text-sm text-neutral-600">
            No significant issues detected!
          </p>
        </div>
      ) : (
        <div className="divide-y divide-neutral-100">
          {issues.map((issue, index) => (
            <div key={index} className="px-6 py-4 hover:bg-neutral-50 transition-colors">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-0.5 text-neutral-500">
                  {getTypeIcon(issue.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-[JetBrains_Mono,monospace] uppercase tracking-wider text-neutral-500">
                      {getTypeLabel(issue.type)}
                    </span>
                    {getSeverityBadge(issue.severity)}
                  </div>
                  <p className="text-sm text-neutral-900">
                    {issue.message}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
