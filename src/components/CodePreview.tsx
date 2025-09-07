import React, { useState } from 'react';
import { Code, Copy, Eye, Maximize2 } from 'lucide-react';

interface CodePreviewProps {
  code: string;
  language: string;
  maxLines?: number;
  maxHeight?: string;
  cursed?: boolean;
  onViewDetails?: () => void;
  onFullscreen?: () => void;
  className?: string;
}

const CodePreview: React.FC<CodePreviewProps> = ({
  code,
  language,
  maxLines = 5,
  maxHeight = '100px',
  cursed = false,
  onViewDetails,
  onFullscreen,
  className = ""
}) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  // Truncate code if it's too long
  const lines = code.split('\n');
  const truncated = lines.length > maxLines;
  const displayCode = truncated 
    ? lines.slice(0, maxLines).join('\n') + '\n// ...'
    : code;

  return (
    <div className={`bg-canvas-inset border border-default rounded-lg overflow-hidden ${className}`}>
      <div className="bg-canvas-subtle border-b border-default p-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-3 h-3 rounded-full bg-danger"></div>
            <div className="w-3 h-3 rounded-full bg-warning"></div>
            <div className="w-3 h-3 rounded-full bg-success"></div>
          </div>
          <div className="flex items-center space-x-2">
            <Code className="w-4 h-4 text-success" />
            <span className="text-sm text-fg-default font-mono">{language}</span>
            {cursed && (
              <span className="text-xs bg-danger px-2 py-1 rounded-full text-white font-bold">CURSED</span>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={handleCopy}
            className="p-1 text-fg-muted hover:text-accent transition-colors rounded"
            title={isCopied ? "Copied!" : "Copy code"}
          >
            <Copy className="w-4 h-4" />
          </button>
          {onFullscreen && (
            <button
              onClick={onFullscreen}
              className="p-1 text-fg-muted hover:text-accent transition-colors rounded"
              title="View fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      <div className="code-preview-container" style={{ 
        height: maxHeight, 
        maxHeight: maxHeight,
        overflowY: 'auto',
        overflowX: 'auto'
      }}>
        <pre className="p-4 text-sm font-mono leading-relaxed text-success m-0">
          <code>{displayCode}</code>
        </pre>
      </div>
      
      {truncated && onViewDetails && (
        <div className="p-2 text-center border-t border-default bg-canvas-subtle">
          <button
            onClick={onViewDetails}
            className="text-accent hover:text-accent/80 transition-colors text-sm flex items-center justify-center space-x-1 mx-auto"
          >
            <Eye className="w-4 h-4" />
            <span>View Full Code</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default CodePreview;