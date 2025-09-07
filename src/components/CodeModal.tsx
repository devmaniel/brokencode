import React, { useEffect, useState } from 'react';
import { X, Copy, Download, Maximize2, Minimize2 } from 'lucide-react';

interface CodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  language: string;
  title: string;
}

const CodeModal: React.FC<CodeModalProps> = ({ isOpen, onClose, code, language, title }) => {
  const [isCopied, setIsCopied] = useState(false);
  
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const handleDownload = () => {
    const extension = getFileExtension(language);
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getFileExtension = (lang: string) => {
    const extensions: { [key: string]: string } = {
      'JavaScript': 'js',
      'TypeScript': 'ts',
      'Python': 'py',
      'Java': 'java',
      'C++': 'cpp',
      'C#': 'cs',
      'PHP': 'php',
      'Ruby': 'rb',
      'Go': 'go',
      'Rust': 'rs',
      'CSS': 'css',
      'HTML': 'html',
      'SQL': 'sql',
    };
    return extensions[lang] || 'txt';
  };

  const addLineNumbers = (code: string) => {
    const lines = code.split('\n');
    return lines.map((line, index) => (
      <div key={index} className="flex">
        <span className="line-numbers pr-4 select-none text-fg-muted">
          {(index + 1).toString().padStart(3, ' ')}
        </span>
        <span className="flex-1 text-success">
          {line}
        </span>
      </div>
    ));
  };

  return (
    <div className="fullscreen-modal bg-canvas-default">
      {/* Header */}
      <div className="code-header bg-canvas-subtle border-b border-default sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-danger"></div>
            <div className="w-3 h-3 rounded-full bg-warning"></div>
            <div className="w-3 h-3 rounded-full bg-success"></div>
          </div>
          <div className="flex items-center space-x-2 overflow-hidden">
            <span className="text-fg-default font-mono text-sm">{language}</span>
            <span className="text-fg-muted">•</span>
            <span className="text-fg-muted text-sm truncate max-w-[300px]">{title}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyCode}
            className="p-2 text-fg-muted hover:text-accent transition-colors rounded"
            title={isCopied ? "Copied!" : "Copy code"}
          >
            <Copy className="w-4 h-4" />
            {isCopied && <span className="sr-only">Copied!</span>}
          </button>
          <button
            onClick={handleDownload}
            className="p-2 text-fg-muted hover:text-accent transition-colors rounded"
            title="Download code"
          >
            <Download className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-border-default mx-2"></div>
          <button
            onClick={onClose}
            className="p-2 text-fg-muted hover:text-danger transition-colors rounded"
            title="Close fullscreen"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div className="code-container bg-canvas-inset">
        <div className="code-content p-6">
          <pre className="font-mono text-sm leading-relaxed text-fg-default">
            <code>
              {addLineNumbers(code)}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
};

export default CodeModal;